"""Tes resume_service terhadap Kontrak API v0.1. LLM dipalsukan, jadi tidak butuh API key."""

import json

import pytest

from major_mapping import MajorIndex, recommend_from_scores
from resume_service import (
    DISCLAIMER,
    LLM_OUTPUT_SCHEMA,
    SYSTEM_PROMPT,
    LLMQuotaExceeded,
    LLMTimeout,
    LLMUpstreamError,
    ServiceError,
    build_user_prompt,
    dominant_dimensions,
    generate_resume,
    parse_llm_output,
    parse_request,
    prepare_llm_input,
    select_candidates,
    validate_response,
)
from synthetic_payloads import all_payloads, make_payload
from test_major_mapping import _ds_outputs, _fake_mapping


@pytest.fixture
def index():
    return MajorIndex.from_mapping(_fake_mapping(per_combo=3))


def _prompt_data(user: str) -> dict:
    """Ambil kembali blok JSON dari prompt user."""
    return json.loads(user.split("(anonim):\n", 1)[1].rsplit("\n\nTulis", 1)[0])


class FakeLLM:
    """Mode "ok" membalas JSON valid berdasarkan isi prompt. Mode lain mensimulasikan kegagalan."""
    config_id, model = "cfg-test", "fake/fake-1"

    def __init__(self, mode="ok"):
        self.mode, self.calls, self.prompts = mode, 0, []

    def _ok(self, user):
        d = _prompt_data(user)
        return {
            "summary": "Ringkasan profil.",
            "dimension_notes": [{"dimension_code": c, "note": f"Catatan {c}."} for c in d["dimensi_dominan"]],
            "recommendations": [{"rank": j["rank"], "field": "Saintek", "reason": f"Alasan {j['rank']}."}
                                for j in d["jurusan"]],
        }

    def generate(self, system, user, schema, timeout_s):
        self.calls += 1
        self.prompts.append((system, user))
        m = self.mode
        if m == "ok" or (m == "fix_on_retry" and self.calls == 2):
            return "```json\n" + json.dumps(self._ok(user)) + "\n```"
        if m in ("fix_on_retry", "garbage"):
            return "Maaf, saya tidak bisa."
        if m == "extra_rank":
            body = self._ok(user)
            body["recommendations"].append({"rank": 99, "field": "Saintek", "reason": "x"})
            return json.dumps(body)
        if m == "bad_field":
            body = self._ok(user)
            body["recommendations"][0]["field"] = "Kedokteran"
            return json.dumps(body)
        if m == "too_long":
            body = self._ok(user)
            body["recommendations"][0]["reason"] = "x" * 501
            return json.dumps(body)
        if m == "timeout":
            raise LLMTimeout()
        if m == "upstream":
            raise LLMUpstreamError()
        if m == "quota":
            raise LLMQuotaExceeded()
        if m == "crash":
            raise RuntimeError("bug")
        raise AssertionError(m)


def _p(**kw):
    return make_payload("01", {"LOG": 22}, {"I": 6}, **kw)


def test_parse_request_ok():
    r = parse_request(_p(context={"education_level": "SMA", "school_track": "IPA"}))
    assert len(r.scores) == 15 and r.max_n == 3 and r.context["school_track"] == "IPA"


def test_max_default_3():
    p = _p()
    p.pop("options")
    assert parse_request(p).max_n == 3


@pytest.mark.parametrize("mutate,field", [
    (lambda p: p.pop("assessment_id"), "assessment_id"),
    (lambda p: p.update(assessment_id="x" * 65), "assessment_id"),
    (lambda p: p.update(nama="Budi"), "nama"),                                  # PII ditolak
    (lambda p: p["test"].pop("version"), "test.version"),
    (lambda p: p["scores"][0].update(email="a@b.c"), "scores[0].email"),
    (lambda p: p["scores"][0].pop("max_score"), "scores[0].max_score"),
    (lambda p: p["scores"][0].update(score=26), "scores[0].score"),            # > max_score
    (lambda p: p["scores"][0].update(score=-1), "scores[0].score"),
    (lambda p: p["scores"][1].update(dimension_code="KIN"), "scores[1].dimension_code"),  # ganda
    (lambda p: p["scores"][0].update(dimension_code="XYZ"), "scores[0].dimension_code"),
    (lambda p: p["scores"].pop(), "scores"),                                    # kurang dari 15
    (lambda p: p.update(context={"education_level": "SD"}), "context.education_level"),
    (lambda p: p.update(context={"sekolah": "SMAN 1"}), "context.sekolah"),
    (lambda p: p["options"].update(max_recommendations=6), "options.max_recommendations"),
])
def test_invalid_input(mutate, field):
    p = _p()
    mutate(p)
    with pytest.raises(ServiceError) as e:
        parse_request(p)
    assert e.value.code == "INVALID_INPUT" and e.value.http_status == 422 and not e.value.retryable
    assert field in [d["field"] for d in e.value.details]


def test_dominant_dimensions():
    r = parse_request(make_payload("x", {"LOG": 21, "SPA": 21}, {"I": 5}))
    assert dominant_dimensions(r) == ["LOG", "SPA", "I"]  # 21/25 = 0.84 > 5/6 = 0.83


def test_kandidat_seri_round_robin(index):
    r = parse_request(make_payload("x", {"LOG": 21, "SPA": 21}, {"I": 5}))
    c = select_candidates(recommend_from_scores(r.scores, index), 3)
    assert [x["mapping_id"] for x in c] == [
        "INVESTIGATIVE_MATEMATIKA_LOGIC", "INVESTIGATIVE_SPASIAL", "INVESTIGATIVE_MATEMATIKA_LOGIC"]
    assert c[0]["related_dimensions"] == ["I", "LOG"] and c[1]["related_dimensions"] == ["I", "SPA"]


def test_prompt_tanpa_assessment_id(index):
    p = _p()
    r = parse_request(p)
    lookup = recommend_from_scores(r.scores, index)
    dominant = dominant_dimensions(r)
    candidates = select_candidates(lookup, 3)
    user = prepare_llm_input(r, lookup, dominant, candidates)
    assert p["assessment_id"] not in user
    assert user == build_user_prompt(r, lookup, dominant, candidates)
    assert "Jangan menambah" in SYSTEM_PROMPT
    assert set(LLM_OUTPUT_SCHEMA["required"]) == {"summary", "dimension_notes", "recommendations"}


def _llm_ok(**over):
    """Keluaran LLM valid untuk rank [1] dan dimensi dominan ["I"], bisa ditimpa per kunci."""
    d = {"summary": "s", "dimension_notes": [{"dimension_code": "I", "note": "n"}],
         "recommendations": [{"rank": 1, "field": "Soshum", "reason": "r"}]}
    d.update(over)
    return json.dumps(d)


def test_parse_llm_ok():
    assert parse_llm_output(_llm_ok(), [1], ["I"])["recommendations"][1]["field"] == "Soshum"


@pytest.mark.parametrize("text", [
    _llm_ok(extra="x"),
    _llm_ok(dimension_notes=[{"dimension_code": "R", "note": "n"}]),        # bukan dominan
    _llm_ok(dimension_notes=[]),                                              # kurang
    _llm_ok(recommendations=[{"rank": 1, "field": "Soshum", "reason": "r", "major": "Hukum"}]),
    _llm_ok(summary="x" * 1001),
    "bukan json",
])
def test_parse_llm_tolak(text):
    with pytest.raises(ValueError):
        parse_llm_output(text, [1], ["I"])


def test_pipeline_ok(index):
    llm = FakeLLM()
    status, body = generate_resume(_p(), index, llm, request_id="rid")
    assert status == 200
    validate_response(body)
    assert body["status"] == "draft" and body["disclaimer"] == DISCLAIMER
    assert body["assessment_id"] == _p()["assessment_id"]
    assert [r["rank"] for r in body["recommendations"]] == [1, 2, 3]
    assert body["interpretation"]["dominant_dimensions"] == ["I", "LOG"]
    assert body["meta"]["config_id"] == "cfg-test" and body["meta"]["contract_version"] == "0.1"
    assert llm.calls == 1
    assert _p()["assessment_id"] not in llm.prompts[0][1]


def test_jurusan_hanya_dari_lookup(index):
    _, body = generate_resume(_p(), index, FakeLLM())
    semua = {r["major_name_raw"] for recs in index.by_pair.values() for r in recs}
    assert all(r["major"] in semua for r in body["recommendations"])


@pytest.mark.parametrize("mode,code,http,retryable,calls", [
    ("garbage", "LLM_OUTPUT_INVALID", 502, True, 2),
    ("extra_rank", "LLM_OUTPUT_INVALID", 502, True, 2),
    ("bad_field", "LLM_OUTPUT_INVALID", 502, True, 2),
    ("too_long", "LLM_OUTPUT_INVALID", 502, True, 2),
    ("timeout", "LLM_TIMEOUT", 504, True, 2),
    ("upstream", "LLM_UPSTREAM_ERROR", 502, True, 2),
    ("quota", "LLM_QUOTA_EXCEEDED", 503, False, 1),
    ("crash", "INTERNAL_ERROR", 500, True, 1),
])
def test_error_llm(index, mode, code, http, retryable, calls):
    llm = FakeLLM(mode)
    status, body = generate_resume(_p(), index, llm, request_id="rid")
    assert status == http and llm.calls == calls
    assert body == {"error": {"code": code, "message": body["error"]["message"], "retryable": retryable,
                              "request_id": "rid", "details": None}}


def test_benar_di_percobaan_ulang(index):
    llm = FakeLLM("fix_on_retry")
    status, _ = generate_resume(_p(), index, llm)
    assert status == 200 and llm.calls == 2


def test_anggaran_25_detik(index):
    # Jam palsu: pembacaan pertama t=0, setelahnya sudah lewat 25 detik.
    t = iter([0, 26, 26, 26])
    llm = FakeLLM()
    status, body = generate_resume(_p(), index, llm, clock=lambda: next(t))
    assert status == 504 and body["error"]["code"] == "LLM_TIMEOUT" and llm.calls == 0


def test_llm_tidak_dikonfigurasi(index):
    status, body = generate_resume(_p(), index, None)
    assert status == 503 and body["error"]["code"] == "LLM_NOT_CONFIGURED"


def test_invalid_input_lewat_pipeline(index):
    status, body = generate_resume({"scores": []}, index, FakeLLM(), request_id="r")
    assert status == 422 and body["error"]["code"] == "INVALID_INPUT" and body["error"]["details"]


def test_musical_saja_pakai_linguistik(index):
    # sementara Musical -> bab Linguistik (mapping DS), menunggu konfirmasi Sanedu
    llm = FakeLLM()
    status, body = generate_resume(make_payload("m", {"MUS": 24}, {"A": 6}), index, llm)
    assert status == 200 and llm.calls == 1
    validate_response(body)
    assert all("MUS" in r["related_dimensions"] for r in body["recommendations"])

def test_15_payload_sintetis(index):
    for cid, desc, payload, expected in all_payloads():
        status, body = generate_resume(payload, index, FakeLLM())
        if expected == "no_mapping":
            assert body["error"]["code"] == "NO_MAPPING", cid
            continue
        assert status == 200, (cid, desc, body)
        validate_response(body)
        n = payload["options"]["max_recommendations"]
        assert len(body["recommendations"]) == n, (cid, desc)
        assert len({r["major"] for r in body["recommendations"]}) == n, cid
        codes = {s["dimension_code"] for s in payload["scores"]}
        assert all(set(r["related_dimensions"]) <= codes for r in body["recommendations"])


@pytest.mark.skipif(_ds_outputs() is None, reason="output sanedu-ds tidak ditemukan")
def test_15_payload_data_asli():
    index = MajorIndex.from_file(_ds_outputs()[1])
    for cid, desc, payload, expected in all_payloads():
        status, body = generate_resume(payload, index, FakeLLM())
        if expected == "no_mapping":
            assert body["error"]["code"] == "NO_MAPPING", cid
        else:
            assert status == 200, (cid, desc, body)
            assert len(body["recommendations"]) == payload["options"]["max_recommendations"], (cid, desc)
