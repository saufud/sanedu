# Workbook Audit and Scoring Analysis

## 1. Overview

Dokumen ini merangkum hasil audit struktur workbook dan rekonstruksi mekanisme scoring TMB Sanedu sebagai dasar pengembangan auto-scoring.

**File:** `TMB Full Koreksi.xlsx`  
**Sheet:** `Sheet1`

## 2. Struktur Workbook

Workbook memiliki satu sheet utama dengan bagian berikut:

| Bagian | Isi |
|---|---|
| Identitas | Nomor dan nama peserta |
| Tes Bakat | Jawaban soal 1–27 |
| Skor Bakat | Rekap skor sembilan kategori |
| Hasil Bakat | Kategori bakat dominan |
| Tes Minat | Jawaban soal 28–237 |
| Skor Minat | Rekap enam kategori RIASEC |
| Hasil Minat | Kategori minat dominan |

Workbook yang diperiksa memuat lima baris data peserta contoh. Data peserta bersifat privat dan tidak boleh disalin ke repository. Pengujian dan demonstrasi di repository harus menggunakan data anonim atau sintetis.

## 3. Audit Scoring Tes Bakat

Setiap kategori dihitung dari tiga pertanyaan dengan skala jawaban 1–5. Skor kategori berada pada rentang 3–15.

| Kategori | Nomor Soal | Rumus Konseptual |
|---|---|---|
| Kinestetik | 1, 10, 19 | Q1 + Q10 + Q19 |
| Eksistensial | 2, 11, 20 | Q2 + Q11 + Q20 |
| Interpersonal | 3, 12, 21 | Q3 + Q12 + Q21 |
| Intrapersonal | 4, 13, 22 | Q4 + Q13 + Q22 |
| Logic Match | 5, 14, 23 | Q5 + Q14 + Q23 |
| Musical | 6, 15, 24 | Q6 + Q15 + Q24 |
| Naturalistik | 7, 16, 25 | Q7 + Q16 + Q25 |
| Verbal | 8, 17, 26 | Q8 + Q17 + Q26 |
| Spasial | 9, 18, 27 | Q9 + Q18 + Q27 |

Workbook menggunakan formula Excel untuk mencari skor maksimum dan menentukan kategori hasil. Formula `AN9` merupakan salah satu sel hasil kategori bakat yang diperiksa.

## 4. Audit Scoring Tes Minat

Jawaban direpresentasikan sebagai S = 1 dan TS = 0. Skor kategori RIASEC merupakan penjumlahan seluruh jawaban pada kategori terkait.

| Kategori | Nomor Soal | Jumlah Soal / Skor Maksimum |
|---|---|---:|
| Realistic | 28–37, 92–101, 156–168 | 33 |
| Investigative | 38–47, 102–112, 169–182 | 35 |
| Artistic | 48–58, 113–122, 183–196 | 35 |
| Social | 59–69, 123–133, 197–209 | 35 |
| Enterprising | 70–80, 134–144, 210–223 | 36 |
| Conventional | 81–91, 145–155, 224–237 | 36 |

Skor mentah digunakan tanpa normalisasi. Formula `IW9` merupakan salah satu sel hasil kategori minat yang diperiksa.

## 5. Rekonstruksi Logika Formula dan Aturan Hasil

### 5.1. Perilaku Formula Excel

Formula kategori dominan menggunakan pencarian skor maksimum dan kondisi bertingkat. Jika beberapa kategori memiliki skor maksimum yang sama, formula mengembalikan kategori pertama yang memenuhi kondisi sesuai urutan evaluasi.

Urutan kategori pada formula Tes Bakat:
1. Kinestetik
2. Eksistensial
3. Interpersonal
4. Intrapersonal
5. Logic Match
6. Musical
7. Naturalistik
8. Verbal
9. Spasial

Urutan kategori pada formula Tes Minat:
1. Realistic
2. Investigative
3. Artistic
4. Social
5. Enterprising
6. Conventional

### 5.2. Aturan Hasil untuk Sistem

Aturan bisnis yang disampaikan Sanedu berbeda dari keluaran tunggal formula Excel pada kondisi seri: seluruh kategori dengan skor tertinggi yang sama harus ditampilkan kepada siswa. Untuk hasil seri, rekomendasi jurusan ditelusuri dan dibahas secara manual bersama siswa/konsultan berdasarkan minat siswa.

Karena itu, sistem auto-scoring perlu mengembalikan seluruh kategori dengan skor maksimum, bukan hanya kategori pertama berdasarkan urutan formula.

## 6. Temuan Kualitas Data

Pemeriksaan lima baris peserta contoh menemukan dua nilai nonnumerik pada jawaban Tes Minat.

| Sel | Nomor Soal | Kategori | Nilai |
|---|---:|---|---|
| FK9 | 154 | Conventional | C |
| FR8 | 161 | Realistic | # |

Sanedu mengonfirmasi bahwa `C` dan `#` merupakan kesalahan input. Keduanya bukan pilihan jawaban yang valid. Untuk aturan scoring implementasi, jawaban tidak valid dan jawaban kosong diberi skor 0.

Sanedu juga mengonfirmasi bahwa highlight kuning pada beberapa sel tidak memiliki arti khusus; formatting tersebut diabaikan.

## 7. Pemeriksaan Awal Hasil Scoring

Pemeriksaan awal terhadap satu sampel peserta menunjukkan bahwa sembilan skor kategori Tes Bakat dan enam skor kategori Tes Minat sesuai dengan hasil pada workbook. Pada sampel tersebut, kategori bakat tertinggi adalah Intrapersonal dan kategori minat tertinggi adalah Artistic.

Pemeriksaan satu sampel ini merupakan validasi awal, bukan validasi menyeluruh terhadap seluruh peserta atau seluruh kemungkinan kondisi scoring.

## 8. Keputusan dan Asumsi Implementasi

| Aspek | Ketentuan |
|---|---|
| Skor Tes Bakat | Jumlah tiga jawaban per kategori |
| Skor Tes Minat | Jumlah jawaban S (= 1) dan TS (= 0) per kategori |
| Normalisasi RIASEC | Tidak dilakukan; gunakan skor mentah |
| Skor seri | Tampilkan seluruh kategori dengan skor maksimum |
| Rekomendasi saat seri | Dibahas manual bersama siswa/konsultan |
| Jawaban kosong/tidak valid | Diberi skor 0 |
| Nilai `C` dan `#` | Kesalahan input; diperlakukan sebagai tidak valid |
| Highlight kuning | Diabaikan |

Perlakuan skor 0 untuk jawaban kosong/tidak valid merupakan keputusan implementasi tim. Website tes perlu menerapkan validasi wajib isi dan pembatasan pilihan jawaban agar kondisi kosong atau tidak valid dapat dicegah sejak pengisian.

## 9. Batasan Audit

- Audit workbook dilakukan pada satu sheet dan lima baris peserta contoh.
- Pemeriksaan kecocokan skor yang terdokumentasi baru mencakup satu sampel peserta.
- Hasil audit tidak membuktikan bahwa seluruh data historis bebas dari kesalahan.
- Data identitas peserta tidak dicantumkan dalam dokumentasi.

## 10. Kesimpulan Tahap 1

Struktur workbook, pemetaan skor, formula penentuan kategori, temuan anomali, dan aturan bisnis scoring telah dirangkum. Perbedaan antara perilaku formula Excel saat seri dan aturan konseling Sanedu juga telah dicatat.

Dokumen ini menjadi acuan untuk **Tahap 2: Data Inventory and Quality Assessment**. Tahap 2 dapat dimulai dengan tetap mempertahankan batasan audit dan keputusan implementasi yang tercantum di atas.
