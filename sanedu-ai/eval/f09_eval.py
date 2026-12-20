from __future__ import annotations

import argparse
import csv
import inspect
import json
import os
import re
import statistics
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))



def _load_env(path: Path) -> None:
    """Baca .env di root repo (KEY=nilai). Variabel yang sudah diset di terminal tidak ditimpa."""
    if not path.is_file():
        return
    for line in path.read_text(encoding="utf-8-sig").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k = k.strip().removeprefix("export ").strip()
        os.environ.setdefault(k, v.strip().strip('"').strip("'"))


_load_env(ROOT / ".env")

import resume_service as rs  
from major_mapping import MajorIndex  
from synthetic_payloads import all_payloads

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
PRICES = {
    "gemini-2.5-flash": (0.30, 2.50), "gemini-2.5-flash-lite": (0.10, 0.40), "gemini-3-flash-preview": (0.50, 3.00),
    "gemini-3.5-flash-lite": (0.30, 2.50),  
    "openai/gpt-oss-120b": (0.33, 0.71),
}
FORBIDDEN = re.compile(r"\b(pasti|wajib)\b", re.I)

ALIASES = {
    "KIN": ["kinestetik"], "EKS": ["eksistensial"], "INTER": ["interpersonal"],
    "INTRA": ["intrapersonal"], "LOG": ["logika", "logis", "matematika", "logic"],
    "MUS": ["musik", "musical"], "NAT": ["naturalis"], "VER": ["verbal", "bahasa"],
    "SPA": ["spasial", "ruang"], "R": ["realistic", "realistis"], "I": ["investigative", "investigatif"],
    "A": ["artistic", "artistik"], "S": ["social", "sosial"], "E": ["enterprising", "wirausaha"],
    "C": ["conventional", "konvensional"],
}


def _post(url: str, headers: dict, body: dict, timeout_s: float) -> dict:
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "User-Agent": "sanedu-ai-eval/1.0", **headers})
    try:
        with urllib.request.urlopen(req, timeout=timeout_s) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors="replace")[:300]
        if e.code == 429 or "RESOURCE_EXHAUSTED" in detail or "quota" in detail.lower():
            raise rs.LLMQuotaExceeded(f"{e.code}: {detail}") from e
        raise rs.LLMUpstreamError(f"{e.code}: {detail}") from e
    except (TimeoutError, urllib.error.URLError) as e:
        if isinstance(e, TimeoutError) or "timed out" in str(e):
            raise rs.LLMTimeout(str(e)) from e
        raise rs.LLMUpstreamError(str(e)) from e


def _system_with_schema(system: str, schema: dict) -> str:
    return system + "\n\nSkema JSON:\n" + json.dumps(schema, ensure_ascii=False)


class GeminiLLM:
    """Google AI Studio (Gemini API) lewat REST, mode JSON."""

    def __init__(self, api_key: str, model: str):
        self.api_key, self.model = api_key, model
        self.config_id = f"gemini-{model}"

    def generate(self, system, user, schema, timeout_s):
        body = {
            "systemInstruction": {"parts": [{"text": _system_with_schema(system, schema)}]},
            "contents": [{"role": "user", "parts": [{"text": user}]}],
            "generationConfig": {"responseMimeType": "application/json", "temperature": 0.3},
        }
        d = _post(GEMINI_URL.format(model=self.model), {"x-goog-api-key": self.api_key}, body, timeout_s)
        u = d.get("usageMetadata", {})
        self.last_usage = {"in": u.get("promptTokenCount"),
                           "out": (u.get("candidatesTokenCount") or 0) + (u.get("thoughtsTokenCount") or 0)}
        try:
            return "".join(p.get("text", "") for p in d["candidates"][0]["content"]["parts"])
        except (KeyError, IndexError) as e:
            raise rs.LLMUpstreamError(f"respons Gemini tanpa teks: {str(d)[:200]}") from e


class GroqLLM:
    """GroqCloud (API kompatibel OpenAI), mode JSON object."""

    def __init__(self, api_key: str, model: str):
        self.api_key, self.model = api_key, model
        self.config_id = f"groq-{model}"

    def generate(self, system, user, schema, timeout_s):
        body = {
            "model": self.model,
            "messages": [{"role": "system", "content": _system_with_schema(system, schema)},
                         {"role": "user", "content": user}],
            "response_format": {"type": "json_object"},
            "temperature": 0.3,
        }
        if self.model.startswith("openai/gpt-oss"):
            body["reasoning_effort"] = "low"  # hemat token & latensi; tugas ini bukan penalaran berat
        d = _post(GROQ_URL, {"Authorization": f"Bearer {self.api_key}"}, body, timeout_s)
        u = d.get("usage", {})
        self.last_usage = {"in": u.get("prompt_tokens"), "out": u.get("completion_tokens")}
        try:
            return d["choices"][0]["message"]["content"]
        except (KeyError, IndexError) as e:
            raise rs.LLMUpstreamError(f"respons Groq tanpa teks: {str(d)[:200]}") from e


class DryRunLLM:
    """LLM palsu: baca prompt, balas JSON valid. Untuk cek alur tanpa kunci."""

    def __init__(self, name):
        self.config_id, self.model = f"dry-{name}", f"dry/{name}"

    def generate(self, system, user, schema, timeout_s):
        data = json.loads(user.split("(anonim):\n", 1)[1].rsplit("\n\nTulis", 1)[0])
        skor = {s["kode"]: s["skor"] for s in data["skor"]}
        return json.dumps({
            "summary": "Profil dominan: " + ", ".join(data["dimensi_dominan"]),
            "dimension_notes": [{"dimension_code": c, "note": f"{c} skor {skor[c]}."}
                                for c in data["dimensi_dominan"]],
            "recommendations": [{"rank": j["rank"], "field": "Campuran",
                                 "reason": "Cocok dengan " + ", ".join(j["dimensi_terkait"]) + "."}
                                for j in data["jurusan"]],
        })


class Recorder:
    """Bungkus LLM untuk menghitung panggilan & apakah percobaan pertama sudah valid."""

    def __init__(self, llm):
        self.llm, self.config_id, self.model = llm, llm.config_id, llm.model
        self.calls = []

    def generate(self, system, user, schema, timeout_s):
        t = time.monotonic()
        try:
            self.llm.last_usage = {}
            out = self.llm.generate(system, user, schema, timeout_s)
            self.calls.append({"ok": True, "ms": int((time.monotonic() - t) * 1000), "text": out,
                               "tok_in": self.llm.last_usage.get("in"), "tok_out": self.llm.last_usage.get("out")})
            return out
        except Exception as e:
            self.calls.append({"ok": False, "ms": int((time.monotonic() - t) * 1000),
                               "error": type(e).__name__, "detail": str(e)[:300]})
            raise


def _names(code: str, payload: dict) -> list[str]:
    n = [code.lower()] + ALIASES.get(code, [])
    for s in payload["scores"]:
        if s["dimension_code"] == code:
            n.append(s["dimension_name"].lower())
    return n


def relevance(body: dict, payload: dict) -> dict:
    recs = body["recommendations"]
    hit = 0
    for r in recs:
        text = r["reason"].lower()
        if any(re.search(rf"\b{re.escape(a)}", text) for c in r["related_dimensions"] for a in _names(c, payload)):
            hit += 1
    scores = {s["dimension_code"]: s["score"] for s in payload["scores"]}
    notes = body["interpretation"]["dimension_notes"]
    nscore = sum(1 for n in notes if re.search(rf"\b{scores.get(n['dimension_code'])}\b", n["note"]))
    all_text = body["interpretation"]["summary"] + " " + " ".join(n["note"] for n in notes) + " " + \
        " ".join(r["reason"] for r in recs)
    return {"reason_dim": hit / len(recs) if recs else 0.0,
            "notes_score": nscore / len(notes) if notes else 0.0,
            "kata_terlarang": len(FORBIDDEN.findall(all_text))}


def run_case(llm, index, payload, expected):
    rec = Recorder(llm)
    t = time.monotonic()
    status, body = rs.generate_resume(payload, index, rec)
    wall = int((time.monotonic() - t) * 1000)
    row = {"http": status, "wall_ms": wall, "llm_calls": len(rec.calls),
           "latency_ms": None, "error_code": None, "format_ok": False, "first_try_ok": False,
           "tok_in": None, "tok_out": None, "reason_dim": None, "notes_score": None, "kata_terlarang": None, "body": body,
           "calls": [{k: v for k, v in c.items() if k != "text"} for c in rec.calls]}
    if status == 200:
        row["format_ok"] = True
        row["first_try_ok"] = len(rec.calls) == 1
        row["latency_ms"] = body["meta"]["latency_ms"]
        last = rec.calls[-1]
        row["tok_in"], row["tok_out"] = last.get("tok_in"), last.get("tok_out")
        row |= relevance(body, payload)
    else:
        row["error_code"] = body.get("error", {}).get("code")
        if expected == "no_mapping" and row["error_code"] == "NO_MAPPING":
            row["format_ok"] = row["first_try_ok"] = True
    return row


def _pct(xs, q):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, int(round(q * (len(xs) - 1))))] if xs else None


def summarize(rows):
    ok = [r for r in rows if r["http"] == 200]
    lat = [r["latency_ms"] for r in ok]
    errors = {}
    for r in rows:
        if r["error_code"] and r["error_code"] != "NO_MAPPING":
            errors[r["error_code"]] = errors.get(r["error_code"], 0) + 1
    mean = lambda k: round(statistics.mean(r[k] for r in ok), 2) if ok else None  # noqa: E731
    tout = [r["tok_out"] for r in ok if r["tok_out"]]
    tin = [r["tok_in"] for r in ok if r["tok_in"]]
    return {
        "kasus": len(rows),
        "format_valid": sum(r["format_ok"] for r in rows),
        "valid_percobaan_pertama": sum(r["first_try_ok"] for r in rows),
        "total_panggilan_llm": sum(r["llm_calls"] for r in rows),
        "latensi_rata2_ms": int(statistics.mean(lat)) if lat else None,
        "latensi_p50_ms": _pct(lat, 0.5), "latensi_p95_ms": _pct(lat, 0.95),
        "relevansi_reason_dim": mean("reason_dim"), "relevansi_notes_skor": mean("notes_score"),
        "kata_terlarang": sum(r["kata_terlarang"] or 0 for r in ok),
        "token_input_rata2": int(statistics.mean(tin)) if tin else None,
        "token_output_rata2": int(statistics.mean(tout)) if tout else None,
        "error": errors,
    }


def build_llms(only, dry):
    out = []
    if only in (None, "gemini"):
        key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
        model = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite")
        out.append(DryRunLLM("gemini") if dry else GeminiLLM(key, model) if key else None)
    if only in (None, "groq"):
        key = os.environ.get("GROQ_API_KEY")
        model = os.environ.get("GROQ_MODEL", "openai/gpt-oss-120b")
        out.append(DryRunLLM("groq") if dry else GroqLLM(key, model) if key else None)
    if None in out:
        sys.exit("Kunci API belum diset (GEMINI_API_KEY / GROQ_API_KEY). Pakai --only atau --dry-run.")
    return out


def find_mapping(arg):
    cands = [arg, os.environ.get("SANEDU_MAPPING"),
             os.environ.get("SANEDU_DS_OUTPUTS") and
             str(Path(os.environ["SANEDU_DS_OUTPUTS"]) / "major_recommendation_mapping.json"),
             str(ROOT.parent / "sanedu-ds" / "outputs" / "major_recommendation_mapping.json")]
    cands += [str(p) for p in ROOT.rglob("major_recommendation_mapping.json") if ".venv" not in p.parts]
    for c in cands:
        if c and Path(c).is_file():
            return c
    sys.exit("major_recommendation_mapping.json tidak ditemukan. Pakai --mapping <path>.")


def to_markdown(meta, summaries):
    cfgs = list(summaries)
    lines = [f"Evaluasi F-09, {meta['waktu']}, {meta['kasus']} kasus sintetis, prompt {meta['prompt_version']}.", "",
             "| Metrik | " + " | ".join(cfgs) + " |", "|---|" + "---|" * len(cfgs)]
    rows = [
        ("Model", lambda s, c: meta["model"][c]),
        ("Validitas format (lolos kontrak)", lambda s, c: f"{s['format_valid']}/{s['kasus']}"),
        ("Valid di percobaan pertama", lambda s, c: f"{s['valid_percobaan_pertama']}/{s['kasus']}"),
        ("Relevansi: reason menyebut dimensi terkait", lambda s, c: _p(s["relevansi_reason_dim"])),
        ("Relevansi: catatan dimensi menyebut skor", lambda s, c: _p(s["relevansi_notes_skor"])),
        ("Kata terlarang (pasti/wajib)", lambda s, c: s["kata_terlarang"]),
        ("Latensi rata-rata", lambda s, c: _ms(s["latensi_rata2_ms"])),
        ("Latensi p50 / p95", lambda s, c: f"{_ms(s['latensi_p50_ms'])} / {_ms(s['latensi_p95_ms'])}"),
        ("Rerata token input / output", lambda s, c: f"{s['token_input_rata2']} / {s['token_output_rata2']}"),
        ("Total panggilan LLM", lambda s, c: s["total_panggilan_llm"]),
        ("Error / kuota", lambda s, c: ", ".join(f"{k} {v}" for k, v in s["error"].items()) or "0"),
    ]
    for name, f in rows:
        lines.append(f"| {name} | " + " | ".join(str(f(summaries[c], c)) for c in cfgs) + " |")
    lines += ["", "Kasus 11 (hanya Musical) benar bila NO_MAPPING 422 tanpa panggilan LLM.", "",
              "Isian tab Evaluasi Model AI, tabel 2 (A = " + cfgs[0] + (", B = " + cfgs[1] if len(cfgs) > 1 else "") + "):",
              "", "| Parameter | " + " | ".join(cfgs) + " |", "|---|" + "---|" * len(cfgs)]
    def price(c, i):
        pr = PRICES.get(meta["model"][c])
        return f"{pr[i]:.3f} (free tier: 0)" if pr else "isi manual"
    t2 = [
        ("Rerata Latensi Inferensi (ms)", lambda s, c: s["latensi_rata2_ms"]),
        ("Kepatuhan Skema JSON Output (%)", lambda s, c: _p(s["format_valid"] / s["kasus"])),
        ("Biaya Input Token per 1M (USD)", lambda s, c: price(c, 0)),
        ("Biaya Output Token per 1M (USD)", lambda s, c: price(c, 1)),
        ("Rerata Panjang Token Output", lambda s, c: s["token_output_rata2"]),
        ("Keberhasilan Validasi", lambda s, c: f"{s['format_valid']} / {s['kasus']}"),
    ]
    for name, f in t2:
        lines.append(f"| {name} | " + " | ".join(str(f(summaries[c], c)) for c in cfgs) + " |")
    lines += ["", "Usulan nilai 1-10 untuk tabel 1 (matriks berbobot), dihitung otomatis; baris 5-6 dinilai manual:",
              "", "| No | Kriteria | " + " | ".join(cfgs) + " |", "|---|---|" + "---|" * len(cfgs)]
    for no, name, f in matrix_scores(meta, summaries):
        lines.append(f"| {no} | {name} | " + " | ".join(str(f(c)) for c in cfgs) + " |")
    return "\n".join(lines) + "\n"


def _clamp(x):
    return max(1, min(10, round(x)))


def matrix_scores(meta, summaries):
    """Rubrik: relevansi = 10 x rata-rata dua proksi; format = 10 x porsi valid, -1 bila ada retry;
    latensi = 10 bila <= 2500 ms, -1 per 500 ms di atasnya; biaya = 10 x (biaya/permintaan termurah / milik sendiri)."""
    def cost(c):
        s, pr = summaries[c], PRICES.get(meta["model"][c])
        if not pr or not s["token_input_rata2"]:
            return None
        return (s["token_input_rata2"] * pr[0] + (s["token_output_rata2"] or 0) * pr[1]) / 1e6
    costs = {c: cost(c) for c in summaries}
    known = [v for v in costs.values() if v]
    def rel(c):
        s = summaries[c]
        return "-" if s["relevansi_reason_dim"] is None else \
            _clamp(10 * (s["relevansi_reason_dim"] + s["relevansi_notes_skor"]) / 2)
    def fmt(c):
        s = summaries[c]
        return _clamp(10 * s["format_valid"] / s["kasus"] - (s["valid_percobaan_pertama"] < s["format_valid"]))
    def lat(c):
        m = summaries[c]["latensi_rata2_ms"]
        return "-" if m is None else _clamp(10 - max(0, m - 2500) / 500)
    def biaya(c):
        return "-" if not costs[c] else _clamp(10 * min(known) / costs[c])
    return [(1, "Relevansi & ketepatan (proksi otomatis; sesuaikan dgn nilai_manual)", rel),
            (2, "Kepatuhan format JSON", fmt), (3, "Latensi", lat),
            (4, "Efisiensi biaya (harga berbayar; free tier = 0)", biaya),
            (5, "Kualitas bahasa (manual dari kolom nilai_manual CSV)", lambda c: "manual"),
            (6, "Kemudahan integrasi (manual)", lambda c: "manual")]


def _p(x):
    return "-" if x is None else f"{x * 100:.0f}%"


def _ms(x):
    return "-" if x is None else f"{x / 1000:.2f} s"


def main(argv=None):
    ap = argparse.ArgumentParser(description="F-09: Gemini vs Groq, 15 kasus sintetis")
    ap.add_argument("--mapping", help="path major_recommendation_mapping.json")
    ap.add_argument("--only", choices=["gemini", "groq"])
    ap.add_argument("--sleep", type=float, help="jeda antar kasus (detik). Default: Gemini 7, Groq 25 "
                    "(free plan Groq gpt-oss: 8K token/menit)")
    ap.add_argument("--cases", help="mis. 01,02,11")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--out", default=str(ROOT / "eval" / "results"))
    a = ap.parse_args(argv)

    if "retriever" in inspect.signature(rs.generate_resume).parameters:
        print("Catatan: generate_resume punya parameter retriever; dipakai default (RETRIEVER_BACKEND env).")
    index = MajorIndex.from_file(find_mapping(a.mapping))
    cases = all_payloads()
    if a.cases:
        keep = set(a.cases.split(","))
        cases = [c for c in cases if c[0] in keep]

    llms = build_llms(a.only, a.dry_run)
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    results, summaries = [], {}
    for llm in llms:
        rows = []
        for i, (cid, desc, payload, expected) in enumerate(cases):
            if i and not a.dry_run:
                time.sleep(a.sleep if a.sleep is not None else 25 if isinstance(llm, GroqLLM) else 7)
            r = run_case(llm, index, payload, expected)
            r |= {"config": llm.config_id, "model": llm.model, "case": cid, "deskripsi": desc, "harapan": expected}
            rows.append(r)
            print(f"[{llm.config_id}] {cid} {desc:<34} http={r['http']} "
                  f"lat={r['latency_ms']} calls={r['llm_calls']} err={r['error_code']}")
            bad = [c for c in r["calls"] if not c["ok"]]
            if bad:
                print(f"      -> {bad[-1]['error']}: {bad[-1]['detail'][:200]}")
        summaries[llm.config_id] = summarize(rows)
        results += rows

    meta = {"waktu": stamp, "kasus": len(cases), "prompt_version": rs.PROMPT_VERSION,
            "contract_version": rs.CONTRACT_VERSION,
            "model": {l.config_id: l.model for l in llms}, "sleep_s": a.sleep, "dry_run": a.dry_run}
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    base = out / f"f09_{stamp}"
    base.with_suffix(".json").write_text(json.dumps({"meta": meta, "ringkasan": summaries, "kasus": results},
                                                    ensure_ascii=False, indent=2), encoding="utf-8")
    cols = ["config", "model", "case", "deskripsi", "harapan", "http", "error_code", "format_ok", "first_try_ok",
            "llm_calls", "latency_ms", "tok_in", "tok_out", "reason_dim", "notes_score", "kata_terlarang"]
    with open(base.with_suffix(".csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(cols + ["nilai_manual(1-3)", "catatan"])
        for r in results:
            w.writerow([r[c] for c in cols] + ["", ""])
    md = to_markdown(meta, summaries)
    base.with_suffix(".md").write_text(md, encoding="utf-8")
    print("\n" + md + f"\nTersimpan: {base}.json / .csv / .md")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
