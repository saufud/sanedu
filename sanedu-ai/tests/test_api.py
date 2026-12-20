import api.api as api_module
from fastapi.testclient import TestClient

from api.api import app, _gemini_schema
from resume_service import LLM_OUTPUT_SCHEMA
from synthetic_payloads import make_payload


client = TestClient(app)
TEST_API_KEY = "test-internal-api-key"


def _headers(request_id: str = "api-test") -> dict[str, str]:
    return {
        "X-API-Key": TEST_API_KEY,
        "X-Request-ID": request_id,
    }


def _valid_payload() -> dict:
    return make_payload(
        "01",
        {"LOG": 22},
        {"I": 6},
        context={"education_level": "SMA", "school_track": "IPA"},
    )


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": "sanedu-ai-resume",
    }


def test_missing_or_invalid_api_key_returns_contract_401(monkeypatch):
    monkeypatch.setenv("INTERNAL_AI_API_KEY", TEST_API_KEY)

    for headers in (
        {"X-Request-ID": "missing-key"},
        {"X-API-Key": "wrong-key", "X-Request-ID": "wrong-key"},
    ):
        response = client.post(
            "/v1/recommendations",
            json=_valid_payload(),
            headers=headers,
        )
        assert response.status_code == 401
        body = response.json()
        assert set(body) == {"error"}
        assert body["error"] == {
            "code": "UNAUTHORIZED",
            "message": "X-API-Key tidak ada atau tidak valid.",
            "retryable": False,
            "request_id": headers["X-Request-ID"],
            "details": None,
        }


def test_missing_server_api_key_returns_503(monkeypatch):
    monkeypatch.delenv("INTERNAL_AI_API_KEY", raising=False)
    response = client.post(
        "/v1/recommendations",
        json=_valid_payload(),
        headers={"X-API-Key": TEST_API_KEY, "X-Request-ID": "no-server-key"},
    )
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "API_KEY_NOT_CONFIGURED"


def test_invalid_payload_keeps_contract_without_debug_fields(monkeypatch):
    monkeypatch.setenv("INTERNAL_AI_API_KEY", TEST_API_KEY)
    response = client.post(
        "/v1/recommendations?debug=true",
        json={"scores": []},
        headers=_headers("invalid-payload"),
    )

    assert response.status_code == 422
    body = response.json()
    assert set(body) == {"error"}
    assert body["error"]["code"] == "INVALID_INPUT"
    assert body["error"]["request_id"] == "invalid-payload"


def test_mapping_is_loaded_lazily_and_missing_mapping_returns_503(
    monkeypatch,
    tmp_path,
):
    monkeypatch.setenv("INTERNAL_AI_API_KEY", TEST_API_KEY)
    missing_path = tmp_path / "does-not-exist.json"
    monkeypatch.setenv("MAJOR_MAPPING_PATH", str(missing_path))
    monkeypatch.setattr(api_module, "_major_index", None)

    response = client.post(
        "/v1/recommendations",
        json=_valid_payload(),
        headers=_headers("missing-mapping"),
    )

    assert response.status_code == 503
    body = response.json()
    assert body["error"]["code"] == "MAPPING_NOT_CONFIGURED"
    assert str(missing_path) not in response.text


def test_gemini_schema_is_compatible_without_mutating_contract_schema():
    compatible = _gemini_schema(LLM_OUTPUT_SCHEMA)

    def find_keys(value):
        if isinstance(value, dict):
            assert "additionalProperties" not in value
            for nested in value.values():
                find_keys(nested)
        elif isinstance(value, list):
            for nested in value:
                find_keys(nested)

    find_keys(compatible)
    assert "additionalProperties" in LLM_OUTPUT_SCHEMA
