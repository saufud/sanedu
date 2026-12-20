# F-09: Hasil evaluasi Gemini vs Groq (run 18 Des 2026, 14.45 UTC+8)

Run: `eval/results/f09_20261218-144501.json`, 15 kasus sintetis, prompt p1, kontrak v0.1.
- Konfigurasi A = Google AI Studio, `gemini-3.5-flash-lite` (free tier)
- Konfigurasi B = GroqCloud, `openai/gpt-oss-120b`, reasoning_effort low (free plan)

Header tab: **Model Terpilih: Konfigurasi B (Groq gpt-oss-120b), fallback Konfigurasi A (Gemini)**

## Tabel 1. Matriks evaluasi berbobot (isi kolom Nilai A dan Nilai B)

| No | Kriteria | Bobot | Nilai A | Nilai B | Justifikasi |
|---|---|---|---|---|---|
| 1 | Keakuratan Relevansi & Ketepatan Scoring | 25% | 9 | 8 | Jurusan & rank dipilih kode, jadi sama di A dan B. Proksi otomatis 100% di keduanya (reason menyebut dimensi terkait, catatan menyebut skor). A lebih tepat di kasus 13 (skor rata): menyebut profil "merata"; B menyebut skor 12/25 sebagai "dominan/kuat". |
| 2 | Kepatuhan Format Structured JSON Output | 20% | 10 | 10 | 15/15 lolos validasi kontrak di keduanya, tanpa keluaran JSON invalid. Satu retry di masing-masing bukan soal format (A: 503 server Gemini sibuk; B: DNS lokal gagal). |
| 3 | Latensi Respons & Waktu Inferensi | 15% | 8 | 10 | A rata-rata 3.450 ms (p50 3.598, p95 4.504), hanya 3/14 di bawah 2.500 ms. B rata-rata 2.545 ms, tapi p50 1.723 ms dan 13/14 di bawah 2.500 ms; rata-rata terdongkrak 1 kasus 13 s akibat DNS lokal (tanpa kasus itu 1.742 ms). |
| 4 | Efisiensi Biaya per 1.000 Token | 15% | 5 | 10 | Free tier keduanya $0. Harga berbayar per permintaan (±1,7K token in, ±0,5K out): A ≈ $0,0019, B ≈ $0,0009 (B ±2x lebih murah; output A $2,50/1M vs B $0,71/1M). |
| 5 | Kualitas Bahasa & Nuansa Rekomendasi Konsultan | 15% | 8 | 7 | A ramah, menyapa siswa ("kamu"), menyebut skor di setiap alasan; 1 kata Inggris bocor ("and"), lebih panjang. B ringkas, orang ketiga ("siswa"), cocok untuk draf konsultan, tapi 5 kasus memakai karakter tanda hubung non-standar, 1 salah istilah ("Filosofi" untuk Filsafat). |
| 6 | Kemudahan Integrasi REST API & Dokumentasi SDK | 10% | 9 | 8 | A: adaptor GeminiResumeLLM sudah ada di repo, tapi model lama (2.5-flash) ditolak 404 untuk key baru, jadi konfigurasi model perlu diperbarui. B: API kompatibel OpenAI, mudah, tapi Cloudflare menolak User-Agent bawaan Python (403/1010) dan daftar model free plan berubah (llama-3.3-70b hilang). |
| | **Total skor berbobot** | 100% | **8,30** | **8,85** | Konfigurasi B unggul 0,55 |

## Tabel 2. Metrik kuantitatif (isi kolom Konfigurasi A dan B)

| Parameter | Konfigurasi A | Konfigurasi B | Catatan |
|---|---|---|---|
| Rerata Latensi Inferensi (ms) | 3450 | 2545 | B tanpa kasus 13 (DNS lokal) = 1742 ms; p50 A 3598, B 1723 |
| Kepatuhan Skema JSON Output (%) | 100% | 100% | 15/15 keduanya |
| Biaya Input Token (per 1M, USD) | 0.30 | 0.33 | harga tier berbayar; di free tier $0 |
| Biaya Output Token (per 1M, USD) | 2.50 | 0.71 | A di atas ambang < $2,00 |
| Rerata Panjang Token Output | 555 | 504 | keduanya dalam rentang 400-800 |
| Keberhasilan Validasi Pydantic | 15 / 15 | 15 / 15 | kasus 11 (hanya Musical) = NO_MAPPING 422 sesuai harapan |

Error/kuota selama run: A 1x HTTP 503 "high demand" (berhasil di retry), 0 kuota habis. B 1x gagal DNS lokal (berhasil di retry), 0 kuota habis / 429.

## 3. Kesimpulan & rekomendasi

Pada 15 kasus sintetis, Konfigurasi B (Groq `openai/gpt-oss-120b`) unggul dengan skor berbobot 8,85 vs 8,30. Kedua konfigurasi sama-sama 100% patuh skema JSON (15/15 lolos validasi), jadi pembedanya latensi dan biaya: median latensi B 1,7 detik dan memenuhi target < 2,5 detik di 13 dari 14 kasus, sedangkan A rata-rata 3,4 detik. Biaya berbayar B juga sekitar setengah A. Keunggulan A ada di gaya bahasa yang lebih hangat dan penanganan profil skor rata yang lebih tepat.

Rekomendasi MVP: Groq `openai/gpt-oss-120b` sebagai model utama, Gemini `gemini-3.5-flash-lite` sebagai fallback saat Groq mengembalikan 429/5xx/timeout. Karena layanan saat ini baru memakai adaptor Gemini, langkah integrasinya adalah menambah adaptor Groq (OpenAI-compatible, header User-Agent eksplisit) dan memperbarui model Gemini dari 2.5-flash ke 3.5-flash-lite.

## Temuan tambahan

1. **Retriever (PR #5):** lookup JSON berbasis `mapping_id` {MINAT}_{BAKAT} selalu mengambil bab Ensiklopedia yang tepat. Pinecone tanpa filter metadata meleset untuk kueri profil minat-bakat (skor kemiripan ±0,4, bab terambil bisa bukan kombinasi siswa). MVP memakai lookup JSON; Pinecone baru layak bila kueri difilter `mapping_id`/`score_type`.
2. **Field rumpun ilmu tidak konsisten:** A dan B berbeda label `field` (Saintek/Soshum/Campuran) pada 10 rekomendasi (mis. Arsitektur, Administrasi Bisnis, Teknik Sipil). Saran: `field` diambil dari tabel tetap per jurusan, bukan ditulis LLM.
3. **Kasus skor rata (13):** saat semua skor sama, kode memilih kombinasi Realistic secara urutan, bukan karena profil siswa. Perlu aturan khusus (mis. minta tes ulang atau tandai untuk konsultan).
4. **Ketersediaan model free tier berubah cepat:** `gemini-2.5-flash` ditolak untuk key baru dan `llama-3.3-70b-versatile` tidak lagi di free plan Groq per Des 2026. Nama model sebaiknya lewat env, bukan hardcode.
