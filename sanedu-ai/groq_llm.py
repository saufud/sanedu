"""Adaptor Groq + pembungkus fallback untuk resume_service (hasil F-09: Groq utama, Gemini fallback).

Env:
  GROQ_API_KEY            wajib untuk Groq
  GROQ_MODEL              default openai/gpt-oss-120b
  LLM_PRIMARY             groq (default) | gemini   -> urutan dipakai di build_llm()

Pemakaian di API (contoh):
    from groq_llm import GroqResumeLLM, FallbackLLM
    llm = FallbackLLM(GroqResumeLLM.from_env(), GeminiResumeLLM(...))   # Gemini = adaptor yang sudah ada
    status, body = generate_resume(payload, index, llm)

Catatan penting:
  - Groq (Cloudflare) menolak User-Agent bawaan Python (403, error code 1010), jadi header User-Agent wajib diisi.
  - Free plan Groq gpt-oss-120b: 10 RPM, 100 RPD, 8K token/menit (cek console.groq.com/settings/limits).
    Satu permintaan resume ~1,7K token input + ~0,5K output, jadi 429 cepat muncul bila ramai -> fallback ke Gemini.
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.request

from resume_service import LLMQuotaExceeded, LLMTimeout, LLMUpstreamError

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b"


class GroqResumeLLM:
    """LLMClient untuk GroqCloud (API kompatibel OpenAI), keluaran JSON object."""

    def __init__(self, api_key: str, model: str = DEFAULT_GROQ_MODEL, temperature: float = 0.3):
        if not api_key:
            raise ValueError("GROQ_API_KEY kosong")
        self.api_key, self.model, self.temperature = api_key, model, temperature
        self.config_id = f"groq-{model}"

    @classmethod
    def from_env(cls) -> "GroqResumeLLM":
        return cls(os.environ.get("GROQ_API_KEY", ""), os.environ.get("GROQ_MODEL", DEFAULT_GROQ_MODEL))

    def _body(self, system: str, user: str, schema: dict) -> dict:
        body = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": system + "\n\nSkema JSON:\n" + json.dumps(schema, ensure_ascii=False)},
                {"role": "user", "content": user},
            ],
            "response_format": {"type": "json_object"},
            "temperature": self.temperature,
        }
        if self.model.startswith("openai/gpt-oss"):
            body["reasoning_effort"] = "low"
        return body

    def generate(self, system: str, user: str, schema: dict, timeout_s: float) -> str:
        req = urllib.request.Request(
            GROQ_URL, method="POST", data=json.dumps(self._body(system, user, schema)).encode(),
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {self.api_key}",
                     "User-Agent": "sanedu-ai/1.0"},
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout_s) as r:
                d = json.loads(r.read().decode())
        except urllib.error.HTTPError as e:
            detail = e.read().decode(errors="replace")[:300]
            if e.code == 429:
                raise LLMQuotaExceeded(f"429: {detail}") from e
            raise LLMUpstreamError(f"{e.code}: {detail}") from e
        except TimeoutError as e:
            raise LLMTimeout(str(e)) from e
        except urllib.error.URLError as e:
            if "timed out" in str(e.reason):
                raise LLMTimeout(str(e)) from e
            raise LLMUpstreamError(str(e)) from e
        try:
            return d["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError) as e:
            raise LLMUpstreamError(f"respons Groq tanpa teks: {str(d)[:200]}") from e


class FallbackLLM:
    """Coba `primary`; bila kuota habis/429, error penyedia, atau timeout -> coba `secondary`.

    config_id & model diperbarui ke LLM yang benar-benar menjawab, jadi meta respons akurat.
    Keluaran JSON invalid TIDAK memicu fallback (itu ditangani retry di generate_resume).
    """

    FALLBACK_ON = (LLMQuotaExceeded, LLMUpstreamError, LLMTimeout, TimeoutError)

    def __init__(self, primary, secondary):
        self.primary, self.secondary = primary, secondary
        self.config_id, self.model = primary.config_id, primary.model
        self.last_fallback_error: str | None = None

    def generate(self, system: str, user: str, schema: dict, timeout_s: float) -> str:
        try:
            out = self.primary.generate(system, user, schema, timeout_s)
            self.config_id, self.model, self.last_fallback_error = self.primary.config_id, self.primary.model, None
            return out
        except self.FALLBACK_ON as e:
            self.last_fallback_error = f"{type(e).__name__}: {e}"
        out = self.secondary.generate(system, user, schema, timeout_s)
        self.config_id, self.model = self.secondary.config_id, self.secondary.model
        return out


def build_llm(groq=None, gemini=None):
    """Susun LLM sesuai env LLM_PRIMARY (default groq). Kalau salah satu None, pakai yang ada saja."""
    order = [groq, gemini] if os.environ.get("LLM_PRIMARY", "groq").lower() == "groq" else [gemini, groq]
    order = [x for x in order if x is not None]
    if not order:
        return None
    return order[0] if len(order) == 1 else FallbackLLM(order[0], order[1])
