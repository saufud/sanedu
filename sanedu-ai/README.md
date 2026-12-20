# Sanedu AI

FastAPI untuk membuat draf resume hasil Tes Minat Bakat dengan LLM (Groq, fallback Gemini) untuk ditinjau konsultan Sanedu.

## Latar Belakang dan Masalah

Sebelumnya konsultan Sanedu menyusun interpretasi hasil Tes Minat Bakat secara semi-manual: skor dihitung, lalu teks interpretasi dan alasan jurusan ditulis dengan bantuan prompt GPT satu per satu. Cara ini lambat, gaya tulisannya tidak seragam, dan rawan mengarang jurusan yang tidak ada di Ensiklopedia Sanedu.

Layanan ini membuat **draf** resume secara otomatis dari 15 skor tes (9 bakat + 6 minat RIASEC):

- **Kode** (deterministik) menentukan minat dan bakat teratas, menangani skor seri, dan memilih jurusan dari Ensiklopedia Sanedu. LLM tidak pernah memilih, menambah, atau mengurutkan jurusan.
- **LLM** hanya menulis ringkasan profil, catatan per dimensi dominan, dan alasan tiap jurusan dalam format JSON yang divalidasi terhadap kontrak API.
- Hasil selalu berstatus `draft` dan wajib ditinjau konsultan sebelum diberikan ke siswa.

## Alur dan Data

```
15 skor tes -> minat & bakat teratas (seri ditangani) -> mapping_id {MINAT}_{BAKAT}
 -> daftar jurusan + kutipan Ensiklopedia (retriever) -> LLM menulis teks -> validasi JSON -> respons draft
```

- Data jurusan berasal dari output tim Data Science (`sanedu-ds/outputs/major_recommendation_mapping.json`): 54 kombinasi minat x bakat dari Ensiklopedia Sanedu. Path diatur lewat `MAJOR_MAPPING_PATH`.
- Retriever kutipan punya dua backend (`RETRIEVER_BACKEND=json|pinecone`). Default dan yang direkomendasikan adalah `json` (lookup berbasis `mapping_id`).
- Bakat Musical belum punya bab di Ensiklopedia; untuk sementara dipetakan ke bab Linguistik (mengikuti mapping DS) sampai ada konfirmasi Sanedu.
- Hanya skor anonim yang dikirim ke LLM (tanpa nama, email, atau `assessment_id`).

## Model AI yang Dipakai

| Peran | Penyedia | Model | Env |
|---|---|---|---|
| Utama | GroqCloud (free plan) | `openai/gpt-oss-120b` | `GROQ_API_KEY`, `GROQ_MODEL` |
| Fallback | Google AI Studio / Gemini API (free tier) | `gemini-3.5-flash-lite` | `GEMINI_API_KEY`, `GEMINI_RAG_MODEL` |

`LLM_PRIMARY=groq|gemini` menentukan urutan. Bila penyedia utama mengembalikan 429 (kuota), error 5xx, atau timeout, layanan otomatis memakai penyedia cadangan. Kedua penyedia dipanggil lewat API proprietary; tidak ada model yang dilatih ulang.

## Perbandingan Model (F-09)

Dua konfigurasi diuji pada 15 kasus skor sintetis (`synthetic_payloads.py`) dengan prompt dan pipeline yang sama.

| Metrik | Gemini `gemini-3.5-flash-lite` | Groq `openai/gpt-oss-120b` |
|---|---|---|
| Lolos validasi JSON kontrak | 15/15 | 15/15 |
| Latensi median | 3,6 s | 1,7 s |
| Rerata token output | 555 | 504 |
| Harga berbayar per 1M token (in/out) | $0,30 / $2,50 | $0,33 / $0,71 |
| Skor matriks berbobot | 8,30 | **8,85** |

Groq dipilih sebagai model utama karena lebih cepat dan lebih murah dengan kepatuhan format yang sama; Gemini menjadi fallback. Detail metrik dan justifikasi: [`eval/F09_HASIL.md`](eval/F09_HASIL.md).

Menjalankan ulang evaluasi (butuh `GEMINI_API_KEY` dan `GROQ_API_KEY` di `.env`):

```bash
python eval/f09_eval.py --dry-run   # cek alur tanpa memanggil API
python eval/f09_eval.py             # ±8 menit, hasil di eval/results/
```

## Batasan

- Draf AI bukan keputusan akhir; konsultan meninjau dan dapat mengubahnya.
- Model free tier punya batas kuota (mis. Groq 8K token/menit) dan daftar modelnya bisa berubah; nama model diatur lewat env.
- Label rumpun (`field`: Saintek/Soshum/Campuran) masih ditulis LLM dan bisa berbeda antar model.
- Profil dengan semua skor sama tetap menghasilkan rekomendasi berdasarkan urutan kategori, sehingga perlu perhatian konsultan.

## Sumber

| Item | Jenis | Dipakai untuk | Sumber |
|---|---|---|---|
| Buku Ensiklopedia Sanedu (Bab III, Analisis Minat dan Bakat) | Data primer UMKM, tidak dipublikasikan | Acuan jurusan per kombinasi minat x bakat | Diberikan oleh Sanedu |
| `major_recommendation_mapping.json` | Output tim Data Science | 54 kombinasi minat x bakat beserta daftar jurusan | [sanedu-ds/outputs](https://github.com/saneedu-capstone/sanedu-ds/tree/main/outputs) |
| `tmb_scoring_results.json` | Output tim Data Science (anonim) | Uji layanan dengan skor 15 peserta historis | [sanedu-ds/outputs](https://github.com/saneedu-capstone/sanedu-ds/tree/main/outputs) |
| 15 kasus skor sintetis | Data sintetis buatan tim | Unit test dan evaluasi F-09 | [`synthetic_payloads.py`](synthetic_payloads.py) |
| GroqCloud API, `openai/gpt-oss-120b` | API model (free plan) | LLM utama | [console.groq.com/docs](https://console.groq.com/docs) |
| Google AI Studio / Gemini API, `gemini-3.5-flash-lite` | API model (free tier) | LLM fallback | [ai.google.dev](https://ai.google.dev/gemini-api/docs) |
| Pinecone | Vector DB (opsional) | Backend retriever alternatif | [docs.pinecone.io](https://docs.pinecone.io) |
| FastAPI, Uvicorn, google-genai, pinecone, pandas, python-dotenv, pytest | Library Python | API, klien LLM, data, pengujian | [`requirements.txt`](requirements.txt) |

## Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
```

Isi [.env](.env):

```dotenv
LLM_PRIMARY=groq
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b
GEMINI_API_KEY=
GEMINI_RAG_MODEL=gemini-3.5-flash-lite
MAJOR_MAPPING_PATH=
INTERNAL_AI_API_KEY=generate-a-long-random-secret
```

## Jalankan

```bash
python -m uvicorn api.api:app --host 0.0.0.0 --port 8000 --reload
```

- Swagger: `http://localhost:8000/docs`
- Health: `http://localhost:8000/health`

## Endpoint

```http
POST /v1/recommendations
```

Contoh:

```bash
curl -X POST http://localhost:8000/v1/recommendations \
  -H "Content-Type: application/json" \
  -H "X-Request-ID: resume-test" \
  -H "X-API-Key: your-internal-api-key" \
  -d '{
    "assessment_id": "00000000-0000-4000-8000-000000000001",
    "test": {"code": "MINAT_BAKAT_V1", "version": "1.0"},
    "scores": [],
    "context": {"education_level": "SMA", "school_track": "IPA"},
    "options": {"max_recommendations": 3}
  }'
```

`scores` harus berisi 15 dimensi Tes Minat Bakat.

Payload sintetis dapat dibuat dengan:

```bash
python - <<'PY'
from synthetic_payloads import make_payload

print(make_payload(
    "01",
    {"LOG": 22},
    {"I": 6},
    context={"education_level": "SMA", "school_track": "IPA"},
))
PY
```

## Testing

Unit test:

```bash
python -m pytest -v tests/test_api.py
```

Smoke test manual (API server harus sudah berjalan):

```bash
python scripts/smoke_api.py
```
