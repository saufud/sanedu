# Stage 5 — Rule-Based TMB Auto-Scoring System

## 1. Tujuan

Stage 5 bertujuan mengembangkan mekanisme perhitungan skor otomatis berdasarkan aturan scoring Tes Minat Bakat (TMB) yang digunakan dalam dataset dan workbook referensi.

Sistem menghasilkan dua kelompok hasil untuk setiap peserta:

1. **Hasil Bakat:** kategori bakat dengan skor tertinggi, termasuk seluruh kategori apabila terjadi skor seri.
2. **Hasil Minat:** kategori RIASEC dengan skor tertinggi, termasuk seluruh kategori apabila terjadi skor seri.

Tahap ini berfokus pada perhitungan skor dan penentuan kategori tertinggi. Sistem belum menghasilkan rekomendasi jurusan atau rekomendasi pendidikan.

## 2. Data dan Aturan Scoring

Scoring menggunakan dataset hasil data cleaning pada Stage 3, yaitu `data/processed/tmb_cleaned.xlsx`, dengan sheet `cleaned_data`.

Dataset terdiri dari 15 peserta.

### 2.1 Tes Bakat

Tes Bakat memiliki 27 pertanyaan yang dikelompokkan ke dalam sembilan kategori. Setiap kategori terdiri dari tiga pertanyaan.

| Kategori | Nomor Pertanyaan |
|---|---|
| Kinestetik | 1, 10, 19 |
| Eksistensial | 2, 11, 20 |
| Interpersonal | 3, 12, 21 |
| Intrapersonal | 4, 13, 22 |
| Logic Match | 5, 14, 23 |
| Musical | 6, 15, 24 |
| Naturalistik | 7, 16, 25 |
| Verbal | 8, 17, 26 |
| Spasial | 9, 18, 27 |

Skor setiap kategori dihitung dengan menjumlahkan nilai tiga pertanyaan yang termasuk di dalamnya. Berdasarkan skala jawaban 1–5, rentang skor setiap kategori adalah 3–15.

### 2.2 Tes Minat

Tes Minat memiliki 210 pertanyaan, yaitu nomor 28–237, yang dikelompokkan ke dalam enam kategori RIASEC.

| Kategori | Nomor Pertanyaan |
|---|---|
| Realistic (R) | 28–37, 92–101, 156–168 |
| Investigative (I) | 38–47, 102–112, 169–182 |
| Artistic (A) | 48–58, 113–122, 183–196 |
| Social (S) | 59–69, 123–133, 197–209 |
| Enterprising (E) | 70–80, 134–144, 210–223 |
| Conventional (C) | 81–91, 145–155, 224–237 |

Perhitungan skor menggunakan nilai numerik jawaban biner yang telah disiapkan pada tahap preprocessing:

- S (Setuju) = 1
- TS (Tidak Setuju) = 0

Skor setiap kategori dihitung dengan menjumlahkan seluruh nilai jawaban pada pertanyaan yang termasuk dalam kategori tersebut.

## 3. Implementasi Sistem

Implementasi dilakukan menggunakan Python pada notebook Stage 5.

Fungsi utama yang digunakan meliputi:

- `score_bakat()`: menghitung skor sembilan kategori Tes Bakat.
- `score_minat()`: menghitung skor enam kategori RIASEC.
- `score_participant()`: menggabungkan hasil scoring Tes Bakat dan Tes Minat untuk satu peserta.
- `score_dataframe()`: menjalankan proses scoring terhadap seluruh peserta dalam dataset.

### 3.1 Penentuan Kategori Tertinggi

Setelah skor setiap kategori dihitung, sistem mencari nilai maksimum pada masing-masing kelompok tes.

Kategori yang memiliki skor sama dengan nilai maksimum akan dimasukkan seluruhnya ke dalam `top_categories`.

Dengan demikian, sistem tidak hanya mengambil satu kategori pertama ketika terjadi skor seri. Seluruh kategori dengan skor tertinggi tetap dipertahankan dalam hasil.

### 3.2 Struktur Output

Hasil scoring disusun dalam format terstruktur dengan informasi:

- `participant_id`
- `bakat`
  - `highest_score`
  - `top_categories`
- `minat`
  - `highest_score`
  - `top_categories`

Output disimpan dalam dua format:

1. `data/processed/tmb_scoring_results.xlsx`
2. `data/processed/tmb_scoring_results.json`

Format Excel digunakan untuk memudahkan pemeriksaan hasil, sedangkan JSON menyediakan struktur data yang dapat digunakan pada tahap pengembangan berikutnya.

## 4. Validasi Hasil Scoring

Validasi dilakukan dengan membandingkan skor hasil perhitungan Python dengan skor kategori yang telah tersedia pada dataset hasil cleaning.

Hasil validasi:

| Komponen | Hasil |
|---|---:|
| Jumlah peserta | 15 |
| Jumlah kategori Tes Bakat | 9 |
| Jumlah kategori Tes Minat | 6 |
| Total perbandingan skor | 225 |
| Skor yang sesuai | 225 |
| Skor yang tidak sesuai | 0 |

Seluruh 225 perbandingan skor menunjukkan hasil yang sesuai dengan skor kategori pada dataset.

Validasi ini menunjukkan konsistensi implementasi Python terhadap skor yang tersimpan pada dataset. Namun, hasil tersebut belum menjadi verifikasi independen bahwa seluruh aturan scoring telah disahkan secara resmi oleh Sanedu.

## 5. Hasil Eksekusi

Proses scoring berhasil dijalankan terhadap seluruh 15 peserta dan menghasilkan output Tes Bakat serta Tes Minat.

### 5.1 Ringkasan Eksekusi

| Indikator | Hasil |
|---|---:|
| Total peserta berhasil diproses | 15 |
| Peserta dengan seri Tes Bakat | 5 |
| Peserta dengan seri Tes Minat | 0 |

### 5.2 Frekuensi Kategori Tertinggi Tes Bakat

Frekuensi berikut menghitung seluruh kategori yang muncul dalam `top_categories`, termasuk kategori yang muncul bersama kategori lain akibat skor seri.

| Kategori Bakat | Frekuensi |
|---|---:|
| Intrapersonal | 6 |
| Interpersonal | 4 |
| Logic Match | 4 |
| Kinestetik | 3 |
| Spasial | 2 |
| Verbal | 2 |
| Musical | 1 |
| Eksistensial | 0 |
| Naturalistik | 0 |

### 5.3 Frekuensi Kategori Tertinggi Tes Minat

| Kategori RIASEC | Frekuensi |
|---|---:|
| Realistic (R) | 0 |
| Investigative (I) | 6 |
| Artistic (A) | 1 |
| Social (S) | 7 |
| Enterprising (E) | 1 |
| Conventional (C) | 0 |

Frekuensi kategori menunjukkan jumlah kemunculan kategori tertinggi pada hasil scoring. Karena kategori seri dihitung seluruhnya, total frekuensi kategori Bakat dapat melebihi jumlah peserta.

### 5.4 Penanganan Skor Seri

Dari 15 peserta:

- Lima peserta mengalami skor tertinggi seri pada Tes Bakat.
- Tidak ada peserta yang mengalami skor tertinggi seri pada Tes Minat.
- Sistem berhasil menyimpan seluruh kategori yang memiliki skor maksimum pada `top_categories`.

Hasil ini menunjukkan bahwa mekanisme penanganan skor seri telah berjalan sesuai kebutuhan implementasi Stage 5.

## 6. Output Stage 5

Output akhir dari tahap ini adalah:

1. Fungsi scoring Tes Bakat.
2. Fungsi scoring Tes Minat.
3. Mekanisme penentuan kategori tertinggi.
4. Mekanisme penanganan skor seri.
5. Fungsi scoring untuk seluruh peserta.
6. File hasil scoring dalam format Excel.
7. File hasil scoring dalam format JSON.

Setiap peserta memiliki dua kelompok hasil, yaitu hasil Bakat dan hasil Minat.

## 7. Batasan

Beberapa batasan pada tahap ini adalah:

1. Hasil scoring masih mengikuti pemetaan pertanyaan dan perhitungan yang digunakan dalam dataset serta workbook referensi.
2. Kesesuaian 225 skor terhadap dataset menunjukkan konsistensi perhitungan, tetapi belum membuktikan bahwa aturan tersebut merupakan aturan scoring resmi yang telah disahkan Sanedu.
3. Dataset historis yang digunakan hanya terdiri dari 15 peserta sehingga hasil frekuensi kategori tidak dapat digeneralisasi ke seluruh peserta Sanedu.
4. Sistem belum menghasilkan interpretasi hasil tes maupun rekomendasi jurusan.
5. Validasi terhadap kebijakan resmi penanganan skor seri tetap memerlukan konfirmasi dari pihak Sanedu.

## 8. Kesimpulan dan Status Tahap

Stage 5 berhasil mengimplementasikan sistem Rule-Based TMB Auto-Scoring untuk Tes Bakat dan Tes Minat.

Sistem dapat menghitung skor kategori, menentukan kategori dengan skor tertinggi, serta mempertahankan seluruh kategori ketika terjadi skor seri. Proses berhasil dijalankan pada 15 peserta dan menghasilkan output terstruktur dalam format Excel dan JSON.

Validasi menunjukkan bahwa seluruh 225 skor kategori hasil perhitungan Python sesuai dengan skor yang tersimpan pada dataset.