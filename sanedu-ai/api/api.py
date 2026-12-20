import json
import os
import secrets
import sys
from copy import deepcopy
from pathlib import Path
from typing import Annotated, Any

from dotenv import load_dotenv
from fastapi import FastAPI, Header, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from google import genai
from google.genai import types

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from major_mapping import MajorIndex
from resume_service import (
    LLMQuotaExceeded,
    LLMTimeout,
    LLMUpstreamError,
    ServiceError,
    generate_resume,
    parse_request,
)
from groq_llm import GroqResumeLLM, build_llm

load_dotenv(PROJECT_ROOT / ".env")


def _gemini_schema(schema: dict[str, Any]) -> dict[str, Any]:
    """Create a Gemini-compatible copy without changing the application schema."""
    compatible = deepcopy(schema)

    def remove_unsupported_fields(value: Any) -> None:
        if isinstance(value, dict):
            value.pop("additionalProperties", None)
            for nested in value.values():
                remove_unsupported_fields(nested)
        elif isinstance(value, list):
            for nested in value:
                remove_unsupported_fields(nested)

    remove_unsupported_fields(compatible)
    return compatible


class GeminiResumeLLM:
    config_id = "gemini-resume-v1"

    def __init__(self, api_key: str | None = None, model: str | None = None) -> None:
        resolved_key = api_key or os.getenv("GEMINI_API_KEY")
        if not resolved_key:
            raise ValueError("GEMINI_API_KEY belum diatur.")

        self.model = model or os.getenv("GEMINI_RAG_MODEL", "gemini-3.5-flash-lite")
        self.client = genai.Client(api_key=resolved_key)

    def generate(
        self,
        system: str,
        user: str,
        schema: dict[str, Any],
        timeout_s: float,
    ) -> str:
        timeout_ms = max(1, int(timeout_s * 1000))
        gemini_schema = _gemini_schema(schema)
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=user,
                config=types.GenerateContentConfig(
                    system_instruction=system,
                    response_mime_type="application/json",
                    response_schema=gemini_schema,
                    http_options=types.HttpOptions(timeout=timeout_ms),
                ),
            )
        except TimeoutError as exc:
            raise LLMTimeout() from exc
        except Exception as exc:
            error_text = str(exc).lower()
            if "quota" in error_text or "429" in error_text or "resource_exhausted" in error_text:
                raise LLMQuotaExceeded() from exc
            if "timeout" in error_text or "deadline" in error_text:
                raise LLMTimeout() from exc
            raise LLMUpstreamError() from exc

        text = (response.text or "").strip()
        if not text:
            raise LLMUpstreamError()
        return text


def _mapping_path() -> Path:
    configured = os.getenv("MAJOR_MAPPING_PATH")
    if configured:
        return Path(configured).expanduser().resolve()
    return (
        PROJECT_ROOT.parent
        / "sanedu-ds"
        / "outputs"
        / "major_recommendation_mapping.json"
    )


def _build_llm():
    """Groq utama + Gemini fallback (hasil F-09). Urutan diatur LLM_PRIMARY."""
    try:
        gemini = GeminiResumeLLM()
    except ValueError:
        gemini = None
    groq = GroqResumeLLM.from_env() if os.getenv("GROQ_API_KEY") else None
    return build_llm(groq=groq, gemini=gemini)


app = FastAPI(
    title="Sanedu AI Resume API",
    version="0.1",
)

_major_index: MajorIndex | None = None


def _get_major_index() -> MajorIndex:
    global _major_index
    if _major_index is None:
        try:
            loaded_index = MajorIndex.from_file(_mapping_path())
        except (OSError, ValueError) as exc:
            raise ServiceError(
                "MAPPING_NOT_CONFIGURED",
                "Data mapping jurusan belum tersedia atau tidak dapat dibaca.",
                503,
                False,
                {"configuration": "Atur MAJOR_MAPPING_PATH atau sediakan file mapping default."},
            ) from exc
        if not loaded_index.by_pair:
            raise ServiceError(
                "MAPPING_NOT_CONFIGURED",
                "Data mapping jurusan tidak berisi rekomendasi yang dapat digunakan.",
                503,
                False,
                {"configuration": "Periksa isi file mapping jurusan."},
            )
        _major_index = loaded_index
    return _major_index


def _error_response(error: ServiceError, request_id: str | None) -> JSONResponse:
    return JSONResponse(
        status_code=error.http_status,
        content=error.to_response(request_id),
    )


@app.exception_handler(RequestValidationError)
async def request_validation_handler(
    request: Request,
    exc: RequestValidationError,
) -> JSONResponse:
    details = [
        {
            "field": ".".join(str(part) for part in error["loc"][1:]) or "body",
            "issue": error["msg"],
        }
        for error in exc.errors()
    ]
    body = {
        "error": {
            "code": "INVALID_INPUT",
            "message": "Payload tidak sesuai format JSON atau skema API.",
            "retryable": False,
            "request_id": request.headers.get("X-Request-ID"),
            "details": details,
        }
    }
    return JSONResponse(status_code=422, content=body)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "sanedu-ai-resume"}


@app.post("/v1/recommendations", response_model=None)
def generate_resume_endpoint(
    payload: dict[str, Any],
    x_request_id: Annotated[str | None, Header()] = None,
    x_api_key: Annotated[str | None, Header(alias="X-API-Key")] = None,
) -> Any:
    configured_api_key = os.getenv("INTERNAL_AI_API_KEY")
    if not configured_api_key:
        return _error_response(
            ServiceError(
                "API_KEY_NOT_CONFIGURED",
                "Autentikasi API belum dikonfigurasi pada server.",
                503,
                False,
            ),
            x_request_id,
        )
    if not x_api_key or not secrets.compare_digest(
        x_api_key.encode("utf-8"),
        configured_api_key.encode("utf-8"),
    ):
        return _error_response(
            ServiceError(
                "UNAUTHORIZED",
                "X-API-Key tidak ada atau tidak valid.",
                401,
                False,
            ),
            x_request_id,
        )

    try:
        parse_request(payload)
        index = _get_major_index()
    except ServiceError as exc:
        return _error_response(exc, x_request_id)

    llm = _build_llm()

    status, body = generate_resume(
        payload,
        index,
        llm,
        request_id=x_request_id,
    )
    if status >= 400:
        return JSONResponse(status_code=status, content=body)
    return body
