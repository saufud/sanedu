"""Logika inti POST /v1/recommendations (Kontrak API Layanan AI v0.1).

Alur: validasi request -> lookup jurusan -> LLM -> validasi keluaran -> respons.

Kode menentukan jurusan, rank, related_dimensions, dominant_dimensions, disclaimer,
dan meta. LLM hanya menulis summary, dimension_notes, serta field dan reason per
jurusan, jadi nama jurusan tidak pernah berasal dari LLM.

Klien LLM cukup memenuhi protokol LLMClient. Adaptor penyedia wajib menerjemahkan
error-nya ke LLMTimeout, LLMQuotaExceeded, atau LLMUpstreamError.

Belum tercantum di kontrak v0.1:
    K1. NO_MAPPING (422, retryable=false) saat jurusan yang tersedia kurang dari
        max_recommendations, mis. bakat teratas hanya Musical.
    K2. Layanan ini mewajibkan 15 dimensi TMB lengkap, kontrak umum menerima 1-20 dimensi.

Asumsi:
    S1. dominant_dimensions = kode minat dan bakat teratas (termasuk seri),
        urut score/max_score menurun, maks 3.
    S2. Saat seri, jurusan dipilih round-robin antar kombinasi minat x bakat.
"""

from __future__ import annotations

import json
import re
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Callable, Optional, Protocol

from category_mapping import BAKAT_CODES, MINAT_CODES, get_bab_name, split_scores
from major_mapping import (
    STATUS_BELUM_ADA_BAB,
    MajorIndex,
    normalize_bakat,
    recommend_from_scores,
    top_with_ties,
)

CONTRACT_VERSION = "0.1"
PROMPT_VERSION = "p1"
ALL_CODES = set(BAKAT_CODES) | set(MINAT_CODES)
DEFAULT_MAX, MAX_LIMIT = 3, 5
SUMMARY_MAX, NOTE_MAX, REASON_MAX = 1000, 300, 500
FIELD_VALUES = ("Saintek", "Soshum", "Campuran")
LLM_CALL_TIMEOUT_S = 20
TOTAL_BUDGET_S = 25
DISCLAIMER = ("Draf ini disusun dengan bantuan AI berdasarkan skor tes dan wajib ditinjau "
              "konsultan Sanedu sebelum digunakan.")

EDUCATION_LEVELS = ("SMP", "SMA", "SMK", "MA")
SCHOOL_TRACKS = ("IPA", "IPS", "BAHASA", "KEJURUAN", "LAINNYA")

RESPONSE_KEYS = ("assessment_id", "status", "interpretation", "recommendations", "disclaimer", "meta")
INTERPRETATION_KEYS = ("summary", "dominant_dimensions", "dimension_notes")
RECOMMENDATION_KEYS = ("rank", "major", "field", "reason", "related_dimensions")
META_KEYS = ("contract_version", "config_id", "model", "prompt_version", "generated_at", "latency_ms")


class ServiceError(Exception):
    def __init__(self, code: str, message: str, http_status: int, retryable: bool, details=None):
        super().__init__(message)
        self.code, self.message, self.http_status = code, message, http_status
        self.retryable, self.details = retryable, details

    def to_response(self, request_id: Optional[str]) -> dict:
        return {"error": {"code": self.code, "message": self.message, "retryable": self.retryable,
                          "request_id": request_id, "details": self.details}}


def invalid_input(problems: list[dict]) -> ServiceError:
    return ServiceError("INVALID_INPUT", "Request tidak sesuai skema.", 422, False, problems)


class LLMTimeout(Exception): ...
class LLMQuotaExceeded(Exception): ...
class LLMUpstreamError(Exception): ...


@dataclass
class ParsedRequest:
    assessment_id: str
    test: dict
    scores: dict[str, float]
    max_scores: dict[str, float]
    names: dict[str, str]
    context: dict
    max_n: int


def _check_keys(obj, allowed: set, required: set, path: str, problems: list) -> bool:
    """Catat field asing dan field wajib yang hilang. False bila obj bukan dict."""
    if not isinstance(obj, dict):
        problems.append({"field": path.rstrip(".") or "body", "issue": "harus objek"})
        return False
    for k in obj:
        if k not in allowed:
            problems.append({"field": f"{path}{k}", "issue": "field di luar skema"})
    for k in sorted(required):
        if k not in obj:
            problems.append({"field": f"{path}{k}", "issue": "wajib diisi"})
    return True


def _is_num(v) -> bool:
    return isinstance(v, (int, float)) and not isinstance(v, bool)


def parse_request(payload) -> ParsedRequest:
    """Validasi request. Semua masalah dikumpulkan lalu dilempar sekaligus sebagai INVALID_INPUT."""
    p: list[dict] = []
    if not _check_keys(payload, {"assessment_id", "test", "scores", "context", "options"},
                       {"assessment_id", "test", "scores"}, "", p):
        raise invalid_input(p)

    aid = payload.get("assessment_id")
    if "assessment_id" in payload and (not isinstance(aid, str) or not aid or len(aid) > 64):
        p.append({"field": "assessment_id", "issue": "string 1-64 karakter"})

    test = payload.get("test")
    if "test" in payload and _check_keys(test, {"code", "version"}, {"code", "version"}, "test.", p):
        for k in ("code", "version"):
            if k in test and not isinstance(test[k], str):
                p.append({"field": f"test.{k}", "issue": "harus string"})

    scores, maxes, names = {}, {}, {}
    raw = payload.get("scores")
    if "scores" in payload:
        if not isinstance(raw, list) or not 1 <= len(raw) <= 20:
            p.append({"field": "scores", "issue": "array 1-20 item"})
            raw = []
        keys = {"dimension_code", "dimension_name", "score", "max_score"}
        for i, it in enumerate(raw):
            path = f"scores[{i}]."
            n_before = len(p)
            if not _check_keys(it, keys, keys, path, p) or len(p) > n_before:
                continue
            code = it["dimension_code"]
            if not isinstance(code, str) or code.strip().upper() not in ALL_CODES:
                p.append({"field": f"{path}dimension_code", "issue": f"kode tidak dikenal: {code!r}"})
                continue
            code = code.strip().upper()
            if code in scores:
                p.append({"field": f"{path}dimension_code", "issue": f"kode ganda: {code}"})
                continue
            s, m = it["score"], it["max_score"]
            if not _is_num(s) or s < 0:
                p.append({"field": f"{path}score", "issue": "angka >= 0"})
                continue
            if not _is_num(m) or m <= 0:
                p.append({"field": f"{path}max_score", "issue": "angka > 0"})
                continue
            if s > m:
                p.append({"field": f"{path}score", "issue": "melebihi max_score"})
                continue
            if not isinstance(it["dimension_name"], str):
                p.append({"field": f"{path}dimension_name", "issue": "harus string"})
                continue
            scores[code], maxes[code], names[code] = s, m, it["dimension_name"]
        # Cek kelengkapan hanya jika tiap item valid, supaya pesannya tidak menumpuk.
        missing = sorted(ALL_CODES - set(scores))
        if missing and not p:
            p.append({"field": "scores", "issue": f"15 dimensi TMB wajib lengkap, kurang: {missing}"})

    ctx = payload.get("context")
    if "context" in payload and _check_keys(ctx, {"education_level", "school_track"}, set(), "context.", p):
        if "education_level" in ctx and ctx["education_level"] not in EDUCATION_LEVELS:
            p.append({"field": "context.education_level", "issue": f"salah satu {EDUCATION_LEVELS}"})
        if "school_track" in ctx and ctx["school_track"] not in SCHOOL_TRACKS:
            p.append({"field": "context.school_track", "issue": f"salah satu {SCHOOL_TRACKS}"})

    opts = payload.get("options")
    n = DEFAULT_MAX
    if "options" in payload and _check_keys(opts, {"max_recommendations"}, set(), "options.", p):
        n = opts.get("max_recommendations", DEFAULT_MAX)
        if not isinstance(n, int) or isinstance(n, bool) or not 1 <= n <= MAX_LIMIT:
            p.append({"field": "options.max_recommendations", "issue": f"integer 1-{MAX_LIMIT}"})

    if p:
        raise invalid_input(p)
    return ParsedRequest(aid, test, scores, maxes, names, ctx if isinstance(ctx, dict) else {}, n)


def dominant_dimensions(req: ParsedRequest) -> list[str]:
    """Lihat asumsi S1."""
    split = split_scores(req.scores)
    top = top_with_ties(split["minat"]) + top_with_ties(split["bakat"])
    order = {c: i for i, c in enumerate(top)}
    top.sort(key=lambda c: (-req.scores[c] / req.max_scores[c], order[c]))
    return top[:3]


def _code_for_bakat(name: str) -> str:
    bab = normalize_bakat(name)
    return next((c for c in BAKAT_CODES if get_bab_name(c) == bab), name)


def select_candidates(lookup: dict, max_n: int) -> list[dict]:
    """Ambil maks max_n jurusan unik (case-insensitive), round-robin antar kombinasi (S2)."""
    queues = [(c, list(c["majors"])) for c in lookup["combinations"] if c["majors"]]
    picked, seen = [], set()
    while len(picked) < max_n and any(q for _, q in queues):
        for combo, q in queues:
            while q:
                mj = q.pop(0)
                name = (mj["major_name"] or "").strip()
                if name and name.lower() not in seen:
                    seen.add(name.lower())
                    picked.append({
                        "rank": len(picked) + 1,
                        "major": name,
                        "combination": f"{combo['minat']} x {combo['bakat']}",
                        "mapping_id": combo["mapping_id"],
                        "related_dimensions": [combo["minat"][0].upper(), _code_for_bakat(combo["bakat"])],
                        "source_reason": (mj.get("reason") or "").strip(),
                    })
                    break
            if len(picked) >= max_n:
                break
    return picked


SYSTEM_PROMPT = """Kamu membantu konsultan pendidikan Sanedu menyusun draf interpretasi hasil Tes Minat Bakat dan alasan rekomendasi jurusan untuk siswa.

Aturan:
1. Jurusan SUDAH dipilih sistem dari Ensiklopedia Sanedu. Jangan menambah, mengganti, menghapus, atau mengurutkan ulang jurusan. Tulis tepat satu entri untuk setiap rank yang diberikan.
2. Dasarkan tulisan HANYA pada data yang diberikan: skor dimensi, kategori minat dan bakat, konteks sekolah, dan kutipan Ensiklopedia. Jangan mengarang fakta tentang kampus, prospek kerja, gaji, atau statistik.
3. summary: ringkasan profil minat-bakat, maksimal 1000 karakter.
4. dimension_notes: tepat satu catatan untuk setiap kode di dimensi_dominan, maksimal 300 karakter, sebutkan skornya.
5. reason: 1-3 kalimat, maksimal 500 karakter, merujuk ke dimensi/skor yang relevan.
6. field: rumpun ilmu jurusan, pilih salah satu: Saintek, Soshum, atau Campuran.
7. Ini draf untuk ditinjau konsultan. Gunakan Bahasa Indonesia yang ramah. Hindari kata "pasti" atau "wajib".
8. Balas HANYA dengan JSON sesuai skema, tanpa teks lain."""

LLM_OUTPUT_SCHEMA = {
    "type": "object",
    "properties": {
        "summary": {"type": "string", "maxLength": SUMMARY_MAX},
        "dimension_notes": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {"dimension_code": {"type": "string"},
                               "note": {"type": "string", "maxLength": NOTE_MAX}},
                "required": ["dimension_code", "note"],
                "additionalProperties": False,
            },
        },
        "recommendations": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {"rank": {"type": "integer"},
                               "field": {"type": "string", "enum": list(FIELD_VALUES)},
                               "reason": {"type": "string", "maxLength": REASON_MAX}},
                "required": ["rank", "field", "reason"],
                "additionalProperties": False,
            },
        },
    },
    "required": ["summary", "dimension_notes", "recommendations"],
    "additionalProperties": False,
}


def prepare_llm_input(
    req: ParsedRequest,
    lookup: dict,
    dominant: list[str],
    candidates: list[dict],
) -> str:
    """assessment_id sengaja tidak dikirim ke LLM (kontrak, bagian Privasi)."""
    data = {
        "tes": req.test.get("code"),
        "skor": [
            {"kode": c, "nama": req.names[c], "skor": req.scores[c], "skor_maks": req.max_scores[c]}
            for c in list(BAKAT_CODES) + list(MINAT_CODES)
        ],
        "konteks_sekolah": req.context,
        "minat_teratas": lookup["minat_top"],
        "bakat_teratas": [normalize_bakat(b) or b for b in lookup["bakat_top"]],
        "skor_seri": lookup["is_tie"],
        "dimensi_dominan": dominant,
        "jurusan": [
            {"rank": c["rank"], "jurusan": c["major"], "kombinasi": c["combination"],
             "dimensi_terkait": c["related_dimensions"], "kutipan_ensiklopedia": c["source_reason"]}
            for c in candidates
        ],
    }
    return ("Data hasil tes (anonim):\n" + json.dumps(data, ensure_ascii=False, indent=2)
            + f"\n\nTulis summary, dimension_notes untuk {', '.join(dominant)}, "
            + f"dan field+reason untuk rank {', '.join(str(c['rank']) for c in candidates)}.")


def build_user_prompt(
    req: ParsedRequest,
    lookup: dict,
    dominant: list[str],
    candidates: list[dict],
) -> str:
    """Compatibility wrapper for callers using the original helper name."""
    return prepare_llm_input(req, lookup, dominant, candidates)


class LLMClient(Protocol):
    config_id: str
    model: str

    def generate(self, system: str, user: str, schema: dict, timeout_s: float) -> str: ...


def _extract_json(text: str):
    """Terima JSON polos atau yang dibungkus blok ```json."""
    t = (text or "").strip()
    m = re.search(r"```(?:json)?\s*(.*?)```", t, re.S)
    return json.loads(m.group(1).strip() if m else t)


def _str(v, maxlen: int, what: str) -> str:
    if not isinstance(v, str) or not v.strip():
        raise ValueError(f"{what} kosong")
    if len(v.strip()) > maxlen:
        raise ValueError(f"{what} lebih dari {maxlen} karakter")
    return v.strip()


def parse_llm_output(text: str, ranks: list[int], dominant: list[str]) -> dict:
    """Validasi keluaran LLM. ValueError bila skema, rank, atau dimensi tidak cocok.

    Teks yang melebihi batas ditolak, bukan dipotong.
    """
    try:
        d = _extract_json(text)
    except (json.JSONDecodeError, TypeError) as e:
        raise ValueError(f"bukan JSON: {e}") from None
    if not isinstance(d, dict) or set(d) != {"summary", "dimension_notes", "recommendations"}:
        raise ValueError("kunci tingkat atas tidak sesuai skema")
    summary = _str(d["summary"], SUMMARY_MAX, "summary")

    if not isinstance(d["dimension_notes"], list):
        raise ValueError("dimension_notes harus array")
    notes = []
    for n in d["dimension_notes"]:
        if not isinstance(n, dict) or set(n) != {"dimension_code", "note"}:
            raise ValueError("dimension_notes item tidak sesuai skema")
        if n["dimension_code"] not in dominant:
            raise ValueError(f"dimension_code {n['dimension_code']!r} bukan dimensi dominan")
        notes.append({"dimension_code": n["dimension_code"], "note": _str(n["note"], NOTE_MAX, "note")})
    if sorted(n["dimension_code"] for n in notes) != sorted(dominant):
        raise ValueError("dimension_notes harus tepat satu per dimensi dominan")

    if not isinstance(d["recommendations"], list):
        raise ValueError("recommendations harus array")
    recs = {}
    for r in d["recommendations"]:
        if not isinstance(r, dict) or set(r) != {"rank", "field", "reason"}:
            raise ValueError("recommendations item tidak sesuai skema")
        if r["field"] not in FIELD_VALUES:
            raise ValueError(f"field {r['field']!r} tidak valid")
        if not isinstance(r["rank"], int) or isinstance(r["rank"], bool) or r["rank"] in recs:
            raise ValueError("rank tidak valid atau ganda")
        recs[r["rank"]] = {"field": r["field"], "reason": _str(r["reason"], REASON_MAX, "reason")}
    if sorted(recs) != sorted(ranks):
        raise ValueError(f"rank keluaran {sorted(recs)} != rank kandidat {sorted(ranks)}")
    return {"summary": summary, "dimension_notes": notes, "recommendations": recs}


def validate_response(resp: dict) -> None:
    """AssertionError bila ada field yang kurang atau di luar kontrak."""
    if set(resp) != set(RESPONSE_KEYS):
        raise AssertionError(f"field respons {sorted(resp)}")
    if resp["status"] != "draft":
        raise AssertionError("status harus draft")
    if set(resp["interpretation"]) != set(INTERPRETATION_KEYS):
        raise AssertionError("field interpretation")
    if not 1 <= len(resp["interpretation"]["dominant_dimensions"]) <= 3:
        raise AssertionError("dominant_dimensions 1-3")
    for r in resp["recommendations"]:
        if set(r) != set(RECOMMENDATION_KEYS):
            raise AssertionError(f"field rekomendasi {sorted(r)}")
    if set(resp["meta"]) != set(META_KEYS):
        raise AssertionError("field meta")


def generate_resume(
    payload: dict,
    index: MajorIndex,
    llm: Optional[LLMClient],
    request_id: Optional[str] = None,
    clock: Callable[[], float] = time.monotonic,
) -> tuple[int, dict]:
    """Jalankan seluruh pipeline dan kembalikan (http_status, body).

    LLM dipanggil maks 2 kali (1 percobaan ulang) dalam batas TOTAL_BUDGET_S.
    Kuota habis langsung gagal tanpa percobaan ulang. `clock` bisa diganti saat tes.
    """
    t0 = clock()
    try:
        req = parse_request(payload)
        if llm is None:
            raise ServiceError("LLM_NOT_CONFIGURED", "API key LLM tidak diatur di layanan AI.", 503, False)

        lookup = recommend_from_scores(req.scores, index, None)
        candidates = select_candidates(lookup, req.max_n)
        if len(candidates) < req.max_n:
            raise ServiceError(
                "NO_MAPPING", "Kombinasi minat-bakat teratas belum punya data jurusan di Ensiklopedia.",
                422, False,
                {"open_issues": lookup["open_issues"],
                 "reason": "belum_ada_bab" if lookup["status"] == STATUS_BELUM_ADA_BAB else lookup["status"],
                 "available": len(candidates)},
            )
        dominant = dominant_dimensions(req)
        ranks = [c["rank"] for c in candidates]
        user = prepare_llm_input(req, lookup, dominant, candidates)

        out, last_err = None, None
        for _ in range(2):
            remaining = TOTAL_BUDGET_S - (clock() - t0)
            if remaining <= 0:
                last_err = ServiceError("LLM_TIMEOUT", "Layanan AI tidak merespons dalam batas waktu.", 504, True)
                break
            try:
                text = llm.generate(SYSTEM_PROMPT, user, LLM_OUTPUT_SCHEMA, min(LLM_CALL_TIMEOUT_S, remaining))
                out = parse_llm_output(text, ranks, dominant)
                break
            except LLMQuotaExceeded:
                raise ServiceError("LLM_QUOTA_EXCEEDED", "Kuota atau saldo API penyedia habis.", 503, False)
            except (LLMTimeout, TimeoutError):
                last_err = ServiceError("LLM_TIMEOUT", "Layanan AI tidak merespons dalam batas waktu.", 504, True)
            except LLMUpstreamError:
                last_err = ServiceError("LLM_UPSTREAM_ERROR", "Penyedia LLM mengembalikan error.", 502, True)
            except ValueError:
                last_err = ServiceError("LLM_OUTPUT_INVALID", "Keluaran LLM tidak sesuai skema.", 502, True)
        if out is None:
            raise last_err

        body = {
            "assessment_id": req.assessment_id,
            "status": "draft",
            "interpretation": {"summary": out["summary"], "dominant_dimensions": dominant,
                               "dimension_notes": out["dimension_notes"]},
            "recommendations": [
                {"rank": c["rank"], "major": c["major"],
                 "field": out["recommendations"][c["rank"]]["field"],
                 "reason": out["recommendations"][c["rank"]]["reason"],
                 "related_dimensions": c["related_dimensions"]}
                for c in candidates
            ],
            "disclaimer": DISCLAIMER,
            "meta": {
                "contract_version": CONTRACT_VERSION, "config_id": llm.config_id, "model": llm.model,
                "prompt_version": PROMPT_VERSION,
                "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                "latency_ms": int((clock() - t0) * 1000),
            },
        }
        validate_response(body)
        return 200, body
    except ServiceError as e:
        return e.http_status, e.to_response(request_id)
    except Exception:
        return 500, ServiceError("INTERNAL_ERROR", "Error tak terduga di layanan AI.", 500, True).to_response(request_id)
