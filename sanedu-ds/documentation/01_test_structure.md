# Test Structure and Scoring Mechanism

## 1. Overview

Dokumen ini merangkum struktur instrumen Tes Minat Bakat (TMB) Sanedu dan aturan scoring sebagai dasar pengembangan sistem auto-scoring.

Sumber pemeriksaan:
- `TES MINAT BAKAT.docx`
- `TMB Full Koreksi.xlsx`

## 2. Ringkasan Instrumen

| Komponen | Tes Bakat | Tes Minat |
|---|---:|---:|
| Jumlah soal | 27 | 210 |
| Nomor soal | 1–27 | 28–237 |
| Jumlah kategori | 9 | 6 |
| Bentuk jawaban | Skala 1–5 | S / TS |
| Metode scoring | Penjumlahan | Penjumlahan |

## 3. Tes Bakat

### 3.1. Struktur dan Skala Jawaban

Tes Bakat terdiri dari 27 pernyataan. Setiap kategori memiliki tiga pertanyaan yang tersebar pada tiga kelompok soal.

| Nilai | Keterangan |
|---:|---|
| 1 | Sangat Tidak Setuju |
| 2 | Tidak Setuju |
| 3 | Kurang Setuju |
| 4 | Setuju |
| 5 | Sangat Setuju |

### 3.2. Kategori dan Pemetaan Soal

| Kategori | Nomor Soal |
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

### 3.3. Aturan Scoring

Skor setiap kategori merupakan jumlah jawaban dari tiga pertanyaan terkait.

```python
category_score = sum(question_scores)
```

Rentang skor setiap kategori adalah **3–15**.

Kategori dominan adalah seluruh kategori yang memperoleh skor tertinggi. Jika terdapat skor seri, seluruh kategori dengan skor maksimum ditampilkan kepada siswa untuk menjadi bahan pembahasan dan pemilihan rekomendasi bersama konsultan.

## 4. Tes Minat

### 4.1. Struktur dan Skala Jawaban

Tes Minat terdiri dari 210 pernyataan dalam tiga bagian.

| Bagian | Nomor Soal | Jumlah Soal |
|---|---|---:|
| I | 28–91 | 64 |
| II | 92–155 | 64 |
| III | 156–237 | 82 |
| **Total** | **28–237** | **210** |

Representasi jawaban:

| Jawaban | Skor |
|---|---:|
| S (Suka) | 1 |
| TS (Tidak suka atau netral) | 0 |

### 4.2. Kategori dan Pemetaan Soal

| Kode | Kategori | Bagian I | Bagian II | Bagian III | Total Soal |
|---|---|---|---|---|---:|
| R | Realistic | 28–37 | 92–101 | 156–168 | 33 |
| I | Investigative | 38–47 | 102–112 | 169–182 | 35 |
| A | Artistic | 48–58 | 113–122 | 183–196 | 35 |
| S | Social | 59–69 | 123–133 | 197–209 | 35 |
| E | Enterprising | 70–80 | 134–144 | 210–223 | 36 |
| C | Conventional | 81–91 | 145–155 | 224–237 | 36 |
| | **Total** | **64** | **64** | **82** | **210** |

### 4.3. Aturan Scoring

Skor setiap kategori merupakan jumlah skor jawaban pada seluruh pertanyaan kategori tersebut.

```python
category_score = sum(question_scores)
```

Penentuan kategori dominan menggunakan **skor mentah tanpa normalisasi**, meskipun jumlah pertanyaan antarkategori berbeda. Skor minimum teoritis setiap kategori adalah 0, sedangkan skor maksimum mengikuti jumlah pertanyaannya (33–36).

Jika terdapat beberapa kategori dengan skor tertinggi yang sama, seluruh kategori tersebut ditampilkan kepada siswa. Pemilihan rekomendasi jurusan dibahas secara manual bersama siswa/konsultan berdasarkan hasil yang ditampilkan dan minat siswa.

## 5. Penanganan Jawaban Kosong dan Tidak Valid

Untuk implementasi auto-scoring, jawaban kosong atau tidak valid diperlakukan sebagai **skor 0**. Website tes direncanakan menggunakan validasi agar peserta mengisi seluruh pertanyaan dengan pilihan yang tersedia sehingga kondisi tersebut seharusnya dapat dicegah.

Nilai `C` dan `#` yang ditemukan pada workbook dinyatakan oleh Sanedu sebagai kesalahan input, bukan pilihan jawaban yang valid. Karena itu, keduanya termasuk jawaban tidak valid dan mengikuti aturan skor 0 dalam implementasi scoring.

## 6. Aturan Tambahan

- Highlight kuning pada sel workbook tidak memiliki makna khusus dan diabaikan.
- Formula Excel dapat mengembalikan satu kategori pertama saat terjadi skor seri. Namun, aturan konseling Sanedu adalah menampilkan seluruh kategori yang memiliki skor tertinggi.
- Penentuan rekomendasi jurusan pada kondisi skor seri dilakukan melalui pembahasan manual, bukan diputuskan hanya dari urutan kategori pada formula Excel.

## 7. Kesimpulan Tahap 1

Struktur instrumen, pemetaan soal, skala jawaban, dan aturan dasar scoring Tes Bakat serta Tes Minat telah didokumentasikan. Aturan ini menjadi acuan untuk tahap berikutnya, yaitu inventarisasi data dan penilaian kualitas data sebelum implementasi auto-scoring.

Keputusan scoring yang digunakan:
1. Skor kategori dihitung dengan penjumlahan jawaban sesuai pemetaan soal.
2. Tes Bakat menggunakan skala 1–5; setiap kategori memiliki rentang skor 3–15.
3. Tes Minat menggunakan S = 1 dan TS = 0.
4. Skor Tes Minat menggunakan skor mentah tanpa normalisasi.
5. Jawaban kosong atau tidak valid diberi skor 0.
6. Semua kategori dengan skor tertinggi yang sama ditampilkan sebagai kategori dominan.
7. Rekomendasi jurusan untuk hasil seri dibahas secara manual bersama siswa/konsultan.
