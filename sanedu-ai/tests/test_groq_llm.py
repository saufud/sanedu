"""Tes adaptor Groq + fallback tanpa jaringan (urlopen dipalsukan)."""

import io
import json
import urllib.error

import pytest

import groq_llm
from groq_llm import FallbackLLM, GroqResumeLLM, build_llm
from resume_service import LLMQuotaExceeded, LLMTimeout, LLMUpstreamError


class _Resp(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False


def _ok(content="{}", seen=None):
    def f(req, timeout):
        if seen is not None:
            seen.append(req)
        return _Resp(json.dumps({"choices": [{"message": {"content": content}}]}).encode())
    return f


def _http(code, body=b"x"):
    def f(req, timeout):
        raise urllib.error.HTTPError(req.full_url, code, "err", {}, io.BytesIO(body))
    return f


def test_groq_kirim_header_dan_json_mode(monkeypatch):
    seen = []
    monkeypatch.setattr(groq_llm.urllib.request, "urlopen", _ok('{"a":1}', seen))
    out = GroqResumeLLM("k").generate("sys", "user", {"type": "object"}, 5)
    assert out == '{"a":1}'
    req = seen[0]
    assert req.get_header("User-agent") == "sanedu-ai/1.0"
    assert req.get_header("Authorization") == "Bearer k"
    body = json.loads(req.data)
    assert body["response_format"] == {"type": "json_object"}
    assert body["model"] == "openai/gpt-oss-120b" and body["reasoning_effort"] == "low"


@pytest.mark.parametrize("code,exc", [(429, LLMQuotaExceeded), (403, LLMUpstreamError), (500, LLMUpstreamError)])
def test_groq_error_dipetakan(monkeypatch, code, exc):
    monkeypatch.setattr(groq_llm.urllib.request, "urlopen", _http(code))
    with pytest.raises(exc):
        GroqResumeLLM("k").generate("s", "u", {}, 5)


def test_groq_timeout(monkeypatch):
    def f(req, timeout):
        raise TimeoutError("timed out")
    monkeypatch.setattr(groq_llm.urllib.request, "urlopen", f)
    with pytest.raises(LLMTimeout):
        GroqResumeLLM("k").generate("s", "u", {}, 5)


def test_groq_tanpa_key():
    with pytest.raises(ValueError):
        GroqResumeLLM("")


class _Fake:
    def __init__(self, name, exc=None):
        self.config_id, self.model, self.exc, self.calls = f"cfg-{name}", f"m/{name}", exc, 0

    def generate(self, system, user, schema, timeout_s):
        self.calls += 1
        if self.exc:
            raise self.exc
        return f'{{"dari":"{self.model}"}}'


def test_fallback_tidak_dipakai_bila_utama_ok():
    a, b = _Fake("groq"), _Fake("gemini")
    llm = FallbackLLM(a, b)
    assert "groq" in llm.generate("s", "u", {}, 5)
    assert b.calls == 0 and llm.config_id == "cfg-groq"


@pytest.mark.parametrize("exc", [LLMQuotaExceeded("429"), LLMUpstreamError("503"), LLMTimeout("t")])
def test_fallback_ke_gemini(exc):
    a, b = _Fake("groq", exc), _Fake("gemini")
    llm = FallbackLLM(a, b)
    assert "gemini" in llm.generate("s", "u", {}, 5)
    assert llm.config_id == "cfg-gemini" and llm.model == "m/gemini" and llm.last_fallback_error


def test_fallback_keduanya_gagal_naikkan_error_kedua():
    llm = FallbackLLM(_Fake("groq", LLMQuotaExceeded("a")), _Fake("gemini", LLMUpstreamError("b")))
    with pytest.raises(LLMUpstreamError):
        llm.generate("s", "u", {}, 5)


def test_build_llm_urutan(monkeypatch):
    g, m = _Fake("groq"), _Fake("gemini")
    monkeypatch.delenv("LLM_PRIMARY", raising=False)
    assert build_llm(g, m).primary is g
    monkeypatch.setenv("LLM_PRIMARY", "gemini")
    assert build_llm(g, m).primary is m
    assert build_llm(None, m) is m
    assert build_llm(None, None) is None
