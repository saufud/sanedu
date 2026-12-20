# F-09: Evaluasi Gemini vs Groq

Skrip: `eval/f09_eval.py`. Menjalankan pipeline `resume_service.generate_resume` yang sama dengan endpoint
pada 15 kasus `synthetic_payloads.py`, sekali dengan Gemini (Google AI Studio) dan sekali dengan Groq.
Jurusan tetap dipilih kode dari lookup Ensiklopedia; yang dibandingkan hanya teks yang ditulis LLM.

## Konfigurasi yang dibandingkan
| | Konfigurasi A | Konfigurasi B |
|---|---|---|
| Penyedia | Google AI Studio (Gemini API), free tier | GroqCloud, free plan |
| Model default | `gemini-3.5-flash-lite` (ganti via `GEMINI_MODEL`; 2.5-flash ditolak 404 untuk key baru) | `openai/gpt-oss-120b`, reasoning_effort low (ganti via `GROQ_MODEL`) |
| Mode keluaran | JSON (`responseMimeType: application/json`) | JSON object (`response_format`) |
| Prompt | `SYSTEM_PROMPT` + skema, temperature 0.3 | sama |

Catatan: per Des 2026 `llama-3.3-70b-versatile` tidak lagi tercantum di tabel free plan Groq
(yang tercantum: gpt-oss-120b/20b, qwen3.8-27b; 10 RPM, 100 RPD, 8K TPM). Karena itu jeda default Groq 25 detik.

## Cara menjalankan (PowerShell, dari root repo sanedu-ai)
```powershell
$env:GEMINI_API_KEY="..."   # jangan di-commit
$env:GROQ_API_KEY="..."
python eval/f09_eval.py --dry-run                      # cek alur tanpa kunci
python eval/f09_eval.py --mapping ..\sanedu-ds\outputs\major_recommendation_mapping.json
```
Opsi: `--only gemini|groq`, `--cases 01,02,11`, `--sleep 10`. Hasil di `eval/results/f09_<waktu>.json/.csv/.md`.
Total sekitar 8 menit (Gemini ~2 menit, Groq ~6 menit karena batas token per menit).

## Metrik
1. Validitas format: respons lolos `validate_response` (kontrak v0.1); kasus 11 benar bila NO_MAPPING 422.
2. Relevansi jurusan: reason menyebut dimensi terkait, catatan dimensi menyebut skor, tanpa kata "pasti/wajib",
   plus kolom `nilai_manual(1-3)` di CSV untuk dibaca dan dinilai manusia.
3. Latensi: `meta.latency_ms` (rata-rata, p50, p95), target SLA < 2.500 ms.
4. Error/kuota: jumlah per kode error (LLM_QUOTA_EXCEEDED = 429 / kuota habis, LLM_TIMEOUT, LLM_OUTPUT_INVALID).

## Temuan retriever (PR #5)
Retriever untuk kutipan Ensiklopedia punya dua backend (`RETRIEVER_BACKEND=json|pinecone`).
Lookup JSON memakai `mapping_id` {MINAT}_{BAKAT} hasil DS, jadi selalu mengambil bab yang tepat.
Pinecone tanpa filter metadata meleset pada kueri profil minat-bakat (skor kemiripan sekitar 0,4,
dan bab yang terambil bisa bukan kombinasi siswa). Untuk MVP dipakai lookup JSON; Pinecone baru layak
bila kueri difilter metadata (`mapping_id`/`score_type`) dan dipakai untuk penjelasan tambahan, bukan untuk memilih jurusan.

## Draf kesimpulan (isi setelah eval jalan)
Pada 15 kasus sintetis, Konfigurasi [A/B] ([model]) unggul dengan skor berbobot [x] vs [y].
Kepatuhan JSON [a]% vs [b]%, rerata latensi [p] ms vs [q] ms (SLA < 2.500 ms), error/kuota [..].
Model terpilih: [..]. Fallback: [konfigurasi lain] bila penyedia utama mengembalikan 429/timeout.
Retriever: lookup JSON (lihat temuan di atas).
