# Stage 6 — Major Recommendation Mapping

## Tujuan
Membangun dataset pemetaan kombinasi kategori minat dan bakat ke rekomendasi jurusan berdasarkan Bab III buku sumber, agar dapat dipakai sebagai referensi terstruktur untuk penyusunan draft interpretasi/rekomendasi Gen AI.

## Sumber
- Buku: Ensiklopedia Minat Bakat - SANEDU 2026
- File sumber: `BUKU ENSIKLOPEDIA E 1.pdf`
- Bagian: Bab III — Analisis Minat dan Bakat
- Cakupan kombinasi: halaman buku 15–132 (rujukan halaman PDF juga disimpan di setiap baris).

## Hasil ekstraksi
- Kombinasi ditemukan: **54**
- Baris rekomendasi jurusan: **691**
- Kombinasi tanpa rekomendasi terdeteksi: **0**
- Baris tanpa alasan terdeteksi: **0**

## Struktur dataset
Satu baris pada `major_recommendation_mapping.csv` mewakili satu rekomendasi jurusan untuk satu kombinasi minat–bakat.

Kolom penting:
- `mapping_id`: ID kombinasi minat–bakat.
- `interest_category`, `talent_category`: kategori yang menjadi kunci mapping.
- `major_name_raw`: nama jurusan sebagaimana diekstrak dari buku; belum dinormalisasi.
- `recommendation_reason_raw`: alasan rekomendasi sebagaimana diekstrak; pertahankan teks mentah.
- `combination_description`: uraian umum kombinasi dari buku.
- `source_book_page_start/end`: halaman cetak buku.
- `source_pdf_page_start/end`: halaman fisik PDF.
- `source_reference`: referensi yang dapat ditelusuri.
- `review_status`: status verifikasi manusia.

## Urutan penggunaan
1. Jalankan `python run_stage6.py --pdf "BUKU ENSIKLOPEDIA E 1.pdf" --output .`
2. Buka `data/major_recommendation_mapping.xlsx`.
3. Periksa setiap baris terhadap halaman sumber yang tercantum.
4. Koreksi salah baca OCR/ekstraksi pada kolom `major_name_raw` dan `recommendation_reason_raw`; jangan menghapus teks mentah tanpa jejak.
5. Ubah `review_status` menjadi `verified` hanya setelah pemeriksaan.
6. Gunakan hanya baris `verified` untuk konsumsi downstream.

## Batasan referensi
- Dataset hanya memetakan kategori minat–bakat yang dibahas dalam Bab III.
- Rekomendasi adalah isi buku, bukan jaminan bahwa jurusan pasti cocok atau menjamin keberhasilan akademik/karier.
- Nama jurusan dalam buku dapat berupa gabungan beberapa program studi, rumpun/fakultas, atau istilah umum. Jangan otomatis menganggap setiap nama setara dengan satu program studi resmi.
- Buku tidak menyediakan bobot numerik kecocokan jurusan. Urutan rekomendasi dipertahankan sebagai urutan sumber, bukan skor probabilitas.
- Mapping ini tidak otomatis menentukan universitas, daya tampung, prospek kerja, atau kelayakan SNBP/SNBT.
- Semua hasil ekstraksi berstatus `pending` sampai diverifikasi manual.

## Quality checks awal
- 54 kombinasi diharapkan (6 kategori minat × 9 kategori bakat).
- Pemeriksaan jumlah rekomendasi per kombinasi tersedia pada sheet `combinations`.
- Periksa alasan kosong, judul yang terpotong, nomor yang hilang, dan rentang halaman.
