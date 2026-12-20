# Data Quality Report

## 1. Overview

Dokumen ini mencatat hasil pemeriksaan kualitas dataset Tes Minat dan Bakat (TMB) Sanedu pada Stage 2 — Data Inventory and Quality Assessment.

Pemeriksaan dilakukan terhadap dataset anonim hasil restrukturisasi dengan 15 peserta dan 255 kolom.

Tujuan pemeriksaan adalah mengidentifikasi masalah kualitas data sebelum proses data cleaning dan preprocessing dilakukan.

**Status:** Selesai untuk dataset yang tersedia  
**Jumlah peserta:** 15  
**Jumlah kolom:** 255

## 2. Data Quality Assessment

Hasil pemeriksaan kualitas dataset:

| No. | Aspek Pemeriksaan | Temuan | Status |
|---:|---|---|---|
| 1 | Dataset structure | 15 peserta dan 255 kolom | Sesuai |
| 2 | Duplicate columns | 0 kolom duplikat | Sesuai |
| 3 | Missing values | 0 nilai kosong | Sesuai |
| 4 | Duplicate participants | 0 `participant_id` duplikat | Sesuai |
| 5 | Duplicate records | 0 baris duplikat | Sesuai |
| 6 | Invalid aptitude answers | 0 jawaban di luar rentang 1–5 | Sesuai |
| 7 | Invalid interest answers | 2 jawaban tidak valid (`C` dan `#`) | Perlu penanganan |
| 8 | Aptitude score consistency | 0 perbedaan pada 9 kategori | Sesuai |
| 9 | RIASEC score consistency | 0 perbedaan pada data yang dapat diperiksa | Sebagian tervalidasi |

## 3. Detailed Findings

### 3.1 Dataset Structure

Dataset hasil restrukturisasi memiliki 15 baris peserta dan 255 kolom.

Pemeriksaan menunjukkan tidak ditemukan kolom dengan nama duplikat.

**Kesimpulan:** Struktur dataset sesuai dengan susunan kolom yang telah ditetapkan.

### 3.2 Missing Values

Pemeriksaan nilai kosong menunjukkan tidak terdapat missing values pada kolom dataset.

**Kesimpulan:** Tidak ditemukan nilai kosong pada dataset yang diperiksa.

### 3.3 Duplicate Data

Pemeriksaan dilakukan terhadap:

- Duplikasi `participant_id`.
- Duplikasi seluruh baris data.

Hasil pemeriksaan menunjukkan tidak ditemukan participant ID maupun baris yang duplikat.

**Kesimpulan:** Tidak ditemukan duplikasi pada dataset yang diperiksa.

### 3.4 Tes Bakat Answer Validation

Jawaban Tes Bakat diperiksa berdasarkan rentang nilai yang valid, yaitu 1–5.

Hasil pemeriksaan menunjukkan tidak terdapat jawaban di luar rentang tersebut.

**Kesimpulan:** Seluruh jawaban Tes Bakat memenuhi rentang nilai yang diperiksa.

### 3.5 Tes Minat Answer Validation

Jawaban Tes Minat diperiksa berdasarkan pemetaan:

- S = 1
- TS = 0

Ditemukan dua jawaban tidak valid:

| Participant ID | Kolom | Nilai |
|---:|---|---|
| 1 | `minat_q161` | `#` |
| 2 | `minat_q154` | `C` |

Berdasarkan konfirmasi Sanedu, kedua nilai tersebut merupakan kesalahan input dan bukan pilihan jawaban yang valid.

**Kesimpulan:** Terdapat dua jawaban tidak valid yang perlu ditangani pada Stage 3 — Data Cleaning and Preprocessing. Pada Stage 2, nilai tersebut tetap dipertahankan dan tidak diubah.

### 3.6 Tes Bakat Score Consistency

Pemeriksaan dilakukan dengan membandingkan subtotal setiap kategori Tes Bakat pada workbook dengan hasil penjumlahan tiga jawaban pertanyaan yang termasuk dalam kategori tersebut.

Pemeriksaan mencakup seluruh 9 kategori dan 15 peserta.

Hasil pemeriksaan menunjukkan tidak ditemukan perbedaan antara subtotal workbook dan hasil perhitungan ulang.

**Jumlah perbedaan subtotal: 0.**

**Kesimpulan:** Subtotal Tes Bakat konsisten dengan jawaban peserta pada dataset yang diperiksa.

### 3.7 RIASEC Score Consistency

Pemeriksaan dilakukan dengan menghitung ulang skor masing-masing kategori RIASEC berdasarkan pemetaan pertanyaan dan membandingkannya dengan skor yang tercatat pada workbook.

Perbandingan hanya dilakukan pada peserta yang seluruh jawabannya dalam kategori terkait valid dan dapat dihitung.

Hasil pemeriksaan:

| Kategori | Jumlah Pertanyaan | Peserta dengan Jawaban Tidak Valid | Perbedaan Skor pada Data yang Dapat Diperiksa |
|---|---:|---|---:|
| Realistic (R) | 33 | Peserta 1 | 0 |
| Investigative (I) | 35 | - | 0 |
| Artistic (A) | 35 | - | 0 |
| Social (S) | 35 | - | 0 |
| Enterprising (E) | 36 | - | 0 |
| Conventional (C) | 36 | Peserta 2 | 0 |

Tidak ditemukan perbedaan skor pada baris yang dapat diperiksa sepenuhnya.

Namun, skor kategori Realistic untuk peserta 1 dan Conventional untuk peserta 2 belum dapat dinyatakan tervalidasi sepenuhnya karena masing-masing memiliki jawaban tidak valid.

**Kesimpulan:** Konsistensi skor RIASEC sebagian tervalidasi. Validasi penuh untuk kedua kategori tersebut perlu dilakukan kembali setelah penanganan jawaban tidak valid.

## 4. Summary of Issues

Temuan yang perlu ditindaklanjuti:

| No. | Temuan | Lokasi | Tindak Lanjut |
|---:|---|---|---|
| 1 | Jawaban tidak valid `#` | `participant_id 1`, `minat_q161` | Ditangani pada Stage 3 |
| 2 | Jawaban tidak valid `C` | `participant_id 2`, `minat_q154` | Ditangani pada Stage 3 |
| 3 | Validasi skor RIASEC belum penuh | R peserta 1 dan C peserta 2 | Validasi ulang setelah data dibersihkan |

Tidak ditemukan missing values, duplikasi data, jawaban Tes Bakat di luar rentang, maupun perbedaan subtotal Tes Bakat pada dataset yang diperiksa.

## 5. Scope and Limitations

Pemeriksaan ini menggunakan dataset anonim sebanyak 15 peserta. Oleh karena itu, hasilnya belum dapat digunakan untuk menyimpulkan kualitas keseluruhan data historis Sanedu.

Pemeriksaan konsistensi skor RIASEC juga belum dapat dinyatakan sepenuhnya valid untuk kategori yang memiliki jawaban tidak valid.

Hasil pemeriksaan ini merupakan gambaran kualitas dataset yang tersedia saat Stage 2 dilakukan. Jika dataset historis dengan jumlah peserta lebih besar tersedia, pemeriksaan kualitas perlu diulang dan dokumentasi diperbarui.

## 6. Stage 2 Conclusion

Stage 2 — Data Inventory and Quality Assessment telah selesai untuk dataset anonim sebanyak 15 peserta yang tersedia.

Dataset telah direstrukturisasi dan diperiksa dari aspek struktur, missing values, duplikasi, validitas jawaban, serta konsistensi skor.

Hasil pemeriksaan menunjukkan:

- Tidak ditemukan kolom duplikat, missing values, participant ID duplikat, maupun baris duplikat.
- Tidak ditemukan jawaban Tes Bakat di luar rentang 1–5.
- Ditemukan dua jawaban Tes Minat yang tidak valid.
- Tidak ditemukan perbedaan subtotal Tes Bakat.
- Tidak ditemukan perbedaan skor RIASEC pada data yang dapat diperiksa sepenuhnya.

Dua jawaban Tes Minat yang tidak valid telah dicatat untuk ditangani pada tahap berikutnya. Belum dilakukan perubahan atau penghapusan nilai pada Stage 2.

**Tahap berikutnya: Stage 3 — Data Cleaning and Preprocessing.**