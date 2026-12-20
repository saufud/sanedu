# Data Inventory

## 1. Overview

Tahap Data Inventory dilakukan untuk memahami struktur dataset Tes Minat dan Bakat (TMB) Sanedu sebelum proses data cleaning dan preprocessing.

Pemeriksaan pada tahap ini menggunakan dataset anonim yang terdiri dari 15 peserta. Dataset berasal dari workbook hasil pengisian Tes Minat dan Bakat dan telah direstrukturisasi ke dalam format tabular agar lebih mudah digunakan dalam proses analisis dan pengembangan sistem auto-scoring.

**Status:** Selesai untuk dataset yang tersedia  
**Cakupan:** Dataset anonim, 15 peserta

## 2. Dataset Structure

Dataset hasil restrukturisasi memiliki dimensi sebagai berikut:

| Komponen | Jumlah |
|---|---:|
| Peserta | 15 |
| Kolom | 255 |
| Participant ID | 1 |
| Kolom jawaban Tes Bakat | 27 |
| Kolom subtotal Tes Bakat | 9 |
| Hasil Tes Bakat | 1 |
| Kolom jawaban Tes Minat | 210 |
| Kolom skor RIASEC | 6 |
| Hasil Tes Minat | 1 |
| **Total** | **255** |

Dataset menggunakan satu baris untuk setiap peserta dan satu kolom untuk setiap variabel.

## 3. Column Organization

Kolom dataset dikelompokkan menjadi beberapa bagian:

### 3.1 Participant Identifier

- `participant_id`: identitas numerik pengganti identitas peserta.

### 3.2 Tes Bakat

- `bakat_q1` hingga kolom jawaban lainnya: 27 jawaban pertanyaan Tes Bakat.
- `bakat_[kategori]`: subtotal jawaban untuk masing-masing dari 9 kategori.
- `bakat_result`: hasil kategori Tes Bakat.

Sembilan kategori Tes Bakat:

1. Kinestetik
2. Eksistensial
3. Interpersonal
4. Intrapersonal
5. Logic Match
6. Musical
7. Naturalistik
8. Verbal
9. Spasial

Setiap kategori memiliki 3 pertanyaan. Jawaban menggunakan skala 1–5.

### 3.3 Tes Minat

- `minat_q28` hingga `minat_q237`: 210 jawaban pertanyaan Tes Minat.
- `riasec_r`
- `riasec_i`
- `riasec_a`
- `riasec_s`
- `riasec_e`
- `riasec_c`
- `minat_result`: hasil kategori Tes Minat.

Enam kategori RIASEC adalah:

- Realistic (R)
- Investigative (I)
- Artistic (A)
- Social (S)
- Enterprising (E)
- Conventional (C)

Jawaban Tes Minat menggunakan pemetaan:

- S = 1
- TS = 0

## 4. Data Restructuring

Dataset direstrukturisasi dari format workbook Excel menjadi DataFrame dengan nama kolom yang lebih konsisten.

Penyesuaian struktur yang dilakukan:

- Mengambil baris peserta dari workbook.
- Menggunakan nomor pertanyaan sebagai bagian dari nama kolom jawaban.
- Memberikan nama kolom berdasarkan kategori Tes Bakat dan RIASEC.
- Menyesuaikan penamaan kategori `Ekesistensial` menjadi `eksistensial`.
- Memisahkan kolom jawaban, subtotal, skor kategori, dan hasil akhir.

Proses ini merupakan penataan struktur data, bukan data cleaning. Nilai jawaban yang tidak valid belum diubah.

## 5. RIASEC Question Mapping

Pemetaan pertanyaan Tes Minat berdasarkan kategori RIASEC:

| Kategori | Rentang pertanyaan | Jumlah |
|---|---|---:|
| Realistic (R) | 28–37, 92–101, 156–168 | 33 |
| Investigative (I) | 38–47, 102–112, 169–182 | 35 |
| Artistic (A) | 48–58, 113–122, 183–196 | 35 |
| Social (S) | 59–69, 123–133, 197–209 | 35 |
| Enterprising (E) | 70–80, 134–144, 210–223 | 36 |
| Conventional (C) | 81–91, 145–155, 224–237 | 36 |
| **Total** | | **210** |

## 6. Scope and Limitations

Inventarisasi ini dilakukan menggunakan dataset anonim sebanyak 15 peserta. Jumlah tersebut lebih besar dibandingkan dataset sampel sebelumnya yang terdiri dari 5 peserta, tetapi tetap belum dapat dianggap mewakili keseluruhan data historis Sanedu.

Hasil inventarisasi menggambarkan struktur dataset yang tersedia saat pemeriksaan dilakukan. Apabila terdapat penambahan atau perubahan dataset, inventarisasi perlu diperbarui kembali.

## 7. Stage Status

Stage 2 — Data Inventory and Quality Assessment telah selesai untuk dataset anonim sebanyak 15 peserta yang tersedia.

Struktur dataset telah diinventarisasi dan pemeriksaan kualitas awal telah dilakukan. Dua jawaban Tes Minat yang tidak valid telah diidentifikasi dan dicatat untuk ditangani pada tahap berikutnya.

Tahap selanjutnya adalah Stage 3 — Data Cleaning and Preprocessing.