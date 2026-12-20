import json
import os
import sys
from pathlib import Path

import requests
from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from synthetic_payloads import make_payload

load_dotenv(PROJECT_ROOT / ".env")

BASE_URL = os.getenv("API_BASE_URL", "http://127.0.0.1:8000")
API_KEY = os.getenv("INTERNAL_AI_API_KEY", "")

VALID_PAYLOAD = make_payload(
    "01",
    {"LOG": 22},
    {"I": 6},
    max_recommendations=3,
    context={"education_level": "SMA", "school_track": "IPA"},
)


def check_result(name: str, expected_status: int, response: requests.Response) -> None:
    if response.status_code != expected_status:
        raise SystemExit(
            f"[GAGAL] {name}: HTTP {response.status_code}, "
            f"harapan {expected_status}. Respons: {response.text[:500]}"
        )
    print(f"[LULUS] {name} -> HTTP {response.status_code}")


def main() -> None:
    if not API_KEY:
        raise SystemExit("INTERNAL_AI_API_KEY belum diatur di file .env.")

    endpoint = f"{BASE_URL}/v1/recommendations"
    try:
        health = requests.get(f"{BASE_URL}/health", timeout=10)
        check_result("GET /health", 200, health)

        unauthorized = requests.post(
            endpoint,
            json=VALID_PAYLOAD,
            headers={"X-API-Key": "kunci-salah", "X-Request-ID": "test-401"},
            timeout=10,
        )
        check_result("POST dengan API key salah", 401, unauthorized)

        invalid = requests.post(
            endpoint,
            json={"scores": []},
            headers={"X-API-Key": API_KEY, "X-Request-ID": "test-422"},
            timeout=10,
        )
        check_result("POST dengan payload tidak valid", 422, invalid)

        result = requests.post(
            endpoint,
            json=VALID_PAYLOAD,
            headers={"X-API-Key": API_KEY, "X-Request-ID": "resume-test"},
            timeout=60,
        )
        check_result("POST generate resume", 200, result)
        print("\nHasil JSON resume:")
        print(json.dumps(result.json(), ensure_ascii=False, indent=2))
    except requests.exceptions.ConnectionError:
        raise SystemExit(f"Gagal terhubung ke {BASE_URL}. Pastikan server API sudah menyala.")
    except requests.exceptions.Timeout:
        raise SystemExit("Waktu tunggu habis saat memanggil layanan AI.")


if __name__ == "__main__":
    main()
