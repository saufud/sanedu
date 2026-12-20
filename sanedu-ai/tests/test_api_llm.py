"""Pemilihan LLM di API: Groq utama + Gemini fallback, diatur lewat env."""

import api.api as api_module
from groq_llm import FallbackLLM, GroqResumeLLM


def _env(monkeypatch, groq=None, gemini=None, primary=None):
    for k, v in (("GROQ_API_KEY", groq), ("GEMINI_API_KEY", gemini), ("LLM_PRIMARY", primary)):
        if v is None:
            monkeypatch.delenv(k, raising=False)
        else:
            monkeypatch.setenv(k, v)


def test_groq_utama_gemini_fallback(monkeypatch):
    _env(monkeypatch, groq="g", gemini="m")
    llm = api_module._build_llm()
    assert isinstance(llm, FallbackLLM)
    assert isinstance(llm.primary, GroqResumeLLM)
    assert isinstance(llm.secondary, api_module.GeminiResumeLLM)


def test_llm_primary_gemini(monkeypatch):
    _env(monkeypatch, groq="g", gemini="m", primary="gemini")
    llm = api_module._build_llm()
    assert isinstance(llm.primary, api_module.GeminiResumeLLM)


def test_hanya_gemini(monkeypatch):
    _env(monkeypatch, gemini="m")
    assert isinstance(api_module._build_llm(), api_module.GeminiResumeLLM)


def test_hanya_groq(monkeypatch):
    _env(monkeypatch, groq="g")
    assert isinstance(api_module._build_llm(), GroqResumeLLM)


def test_tanpa_key(monkeypatch):
    _env(monkeypatch)
    assert api_module._build_llm() is None
