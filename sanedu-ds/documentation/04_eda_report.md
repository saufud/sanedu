# 04. Exploratory Data Analysis (EDA)

## 1. Pendahuluan

Exploratory Data Analysis (EDA) dilakukan untuk memahami karakteristik hasil Tes Minat dan Bakat Sanedu berdasarkan dataset historis yang telah melalui tahap Data Cleaning.

Analisis berfokus pada distribusi skor, kategori dominan, kesamaan skor tertinggi (*tie*), serta kombinasi kategori bakat dan minat.

EDA ini merupakan bagian dari pengembangan **Sanedu TMB Auto-Scoring**. Hasil analisis digunakan untuk memahami struktur dan pola data serta mengidentifikasi hal-hal yang perlu diperhatikan dalam pengembangan sistem.

Analisis ini tidak dimaksudkan untuk menetapkan atau mengubah aturan *scoring* maupun interpretasi resmi Sanedu.

## 2. Tujuan dan Pertanyaan Analisis

Analisis dilakukan untuk menjawab lima pertanyaan berikut:

1. Bagaimana distribusi skor peserta pada sembilan kategori Tes Bakat?
2. Bagaimana distribusi minat peserta pada enam kategori RIASEC?
3. Kategori bakat dan minat apa yang paling sering menjadi kategori dominan peserta?
4. Seberapa sering peserta memiliki skor tertinggi yang sama pada kategori bakat maupun minat?
5. Kombinasi kategori bakat dan minat apa saja yang dapat diamati pada peserta?

## 3. Dataset dan Ruang Lingkup

### 3.1 Sumber Data

Dataset yang digunakan adalah `data/processed/tmb_cleaned.xlsx`, tepatnya sheet `cleaned_data`.

Sheet `cleaning_log` tidak digunakan sebagai data analisis karena berisi catatan perubahan pada tahap Data Cleaning.

### 3.2 Gambaran Dataset

Dataset historis yang digunakan memiliki karakteristik sebagai berikut:

| Informasi | Jumlah |
|---|---:|
| Peserta | 15 |
| Baris | 15 |
| Kolom | 255 |
| Identitas peserta | 1 kolom |
| Jawaban Tes Bakat | 27 kolom |
| Skor kategori Bakat | 9 kolom |
| Jawaban Tes Minat | 210 kolom |
| Skor kategori RIASEC | 6 kolom |
| Hasil kategori | 2 kolom |

Kolom skor Tes Bakat yang dianalisis:

- `bakat_kinestetik`
- `bakat_eksistensial`
- `bakat_interpersonal`
- `bakat_intrapersonal`
- `bakat_logic_match`
- `bakat_musical`
- `bakat_naturalistik`
- `bakat_verbal`
- `bakat_spasial`

Kolom skor Tes Minat yang dianalisis:

- `riasec_r`
- `riasec_i`
- `riasec_a`
- `riasec_s`
- `riasec_e`
- `riasec_c`

Kolom hasil kategori yang digunakan untuk analisis kategori dominan dan kombinasi adalah `bakat_result` dan `minat_result`.

### 3.3 Ruang Lingkup Analisis

Analisis dalam laporan ini menggunakan 15 peserta pada dataset historis. Oleh karena itu, hasilnya menggambarkan dataset yang dianalisis dan tidak dapat langsung digeneralisasikan ke seluruh peserta Sanedu.

Data sintetis tidak digabungkan dengan dataset historis dalam hasil yang dilaporkan di sini.

Analisis juga bersifat deskriptif dan tidak digunakan untuk membuktikan hubungan sebab-akibat antara kategori Bakat dan Minat.

## 4. Metode Analisis

Analisis dilakukan melalui tahapan berikut:

1. Memuat sheet `cleaned_data` dari workbook hasil cleaning.
2. Mengidentifikasi kolom jawaban, skor kategori, dan hasil kategori.
3. Menghitung statistik deskriptif skor, meliputi jumlah data, rata-rata, standar deviasi, nilai minimum, kuartil, median, dan maksimum.
4. Memvisualisasikan distribusi skor menggunakan *boxplot* dan titik observasi peserta.
5. Menghitung frekuensi dan persentase kategori dominan berdasarkan kolom hasil kategori.
6. Mengidentifikasi *tie* dengan memeriksa apakah seorang peserta memiliki lebih dari satu kategori yang memperoleh skor maksimum yang sama.
7. Menghitung frekuensi kombinasi `bakat_result` dan `minat_result` serta menyajikannya dalam matriks kombinasi.

Untuk tabel distribusi kategori dominan dan matriks kombinasi, seluruh kategori instrumen ditampilkan, termasuk kategori yang tidak muncul sebagai hasil dominan. Frekuensi kategori tersebut ditampilkan sebagai 0.

Nilai 0 tersebut merupakan frekuensi kemunculan hasil kategori, bukan skor numerik yang ditambahkan ke data peserta.

## 5. Hasil Analisis

### 5.1 Distribusi Skor Tes Bakat

Statistik deskriptif skor sembilan kategori Tes Bakat ditampilkan pada tabel berikut.

| Kategori Bakat | Mean | Std | Min | Q1 (25%) | Median (50%) | Q3 (75%) | Maks |
|---|---:|---:|---:|---:|---:|---:|---:|
| Kinestetik | 10,93 | 2,69 | 5,00 | 10,00 | 11,00 | 12,50 | 15,00 |
| Eksistensial | 10,47 | 2,47 | 5,00 | 10,00 | 11,00 | 12,00 | 14,00 |
| Interpersonal | 10,93 | 3,35 | 3,00 | 9,00 | 11,00 | 14,00 | 15,00 |
| Intrapersonal | 12,47 | 2,67 | 5,00 | 11,50 | 13,00 | 14,00 | 15,00 |
| Logic Match | 12,33 | 2,55 | 4,00 | 12,00 | 13,00 | 14,00 | 14,00 |
| Musical | 9,67 | 3,33 | 3,00 | 7,50 | 11,00 | 12,00 | 15,00 |
| Naturalistik | 9,07 | 2,63 | 3,00 | 7,50 | 9,00 | 10,50 | 13,00 |
| Verbal | 10,87 | 2,47 | 5,00 | 10,00 | 11,00 | 12,50 | 14,00 |
| Spasial | 10,80 | 3,21 | 6,00 | 8,50 | 12,00 | 13,50 | 15,00 |

**Temuan:**

- Intrapersonal memiliki rata-rata tertinggi, yaitu 12,47, diikuti Logic Match sebesar 12,33.
- Naturalistik memiliki rata-rata terendah, yaitu 9,07.
- Median tertinggi terdapat pada Intrapersonal dan Logic Match, masing-masing sebesar 13.
- Interpersonal memiliki standar deviasi terbesar, yaitu 3,35, sehingga variasi skor pada kategori ini paling besar di antara sembilan kategori dalam dataset.
- Eksistensial dan Verbal memiliki standar deviasi terkecil, masing-masing 2,47.

Hasil ini menggambarkan persebaran skor pada 15 peserta. Rata-rata atau median yang lebih tinggi tidak dengan sendirinya menetapkan kategori dominan menurut aturan interpretasi resmi Sanedu.

### 5.2 Distribusi Skor Tes Minat (RIASEC)

Statistik deskriptif enam kategori RIASEC ditampilkan berikut.

| Kategori RIASEC | Mean | Std | Min | Q1 (25%) | Median (50%) | Q3 (75%) | Maks |
|---|---:|---:|---:|---:|---:|---:|---:|
| Realistic (R) | 3,60 | 5,96 | 0,00 | 0,00 | 0,00 | 5,50 | 21,00 |
| Investigative (I) | 14,80 | 9,24 | 2,00 | 8,00 | 12,00 | 23,50 | 31,00 |
| Artistic (A) | 10,53 | 9,19 | 0,00 | 3,50 | 6,00 | 19,50 | 26,00 |
| Social (S) | 14,60 | 7,00 | 2,00 | 10,50 | 13,00 | 18,50 | 30,00 |
| Enterprising (E) | 11,00 | 7,42 | 1,00 | 6,50 | 9,00 | 13,50 | 28,00 |
| Conventional (C) | 7,67 | 6,23 | 0,00 | 3,00 | 6,00 | 11,00 | 24,00 |

**Temuan:**

- Investigative memiliki rata-rata tertinggi, yaitu 14,80, diikuti Social sebesar 14,60.
- Realistic memiliki rata-rata terendah, yaitu 3,60.
- Social memiliki median tertinggi, yaitu 13, sedangkan median Investigative sebesar 12.
- Investigative memiliki standar deviasi terbesar, yaitu 9,24, diikuti Artistic sebesar 9,19.
- Realistic memiliki standar deviasi terkecil, yaitu 5,96.

Rata-rata Investigative dan Social hanya berbeda 0,20. Perbedaan rata-rata tersebut tidak cukup untuk menyatakan salah satunya sebagai minat dominan setiap peserta.

Penentuan kategori dominan per peserta dianalisis secara terpisah berdasarkan hasil kategori yang tersedia dan skor maksimum masing-masing peserta.

### 5.3 Distribusi Kategori Dominan

Frekuensi kategori dominan Tes Bakat:

| Kategori Bakat | Jumlah Peserta | Persentase |
|---|---:|---:|
| Kinestetik | 3 | 20,00% |
| Eksistensial | 0 | 0,00% |
| Interpersonal | 2 | 13,33% |
| Intrapersonal | 5 | 33,33% |
| Logic Match | 1 | 6,67% |
| Musical | 1 | 6,67% |
| Naturalistik | 0 | 0,00% |
| Verbal | 2 | 13,33% |
| Spasial | 1 | 6,67% |
| **Total** | **15** | **100,00%** |

Frekuensi kategori dominan Tes Minat (RIASEC):

| Kategori RIASEC | Jumlah Peserta | Persentase |
|---|---:|---:|
| Realistic | 0 | 0,00% |
| Investigative | 6 | 40,00% |
| Artistic | 1 | 6,67% |
| Social | 7 | 46,67% |
| Enterprising | 1 | 6,67% |
| Conventional | 0 | 0,00% |
| **Total** | **15** | **100,00%** |

**Temuan:**

- Intrapersonal merupakan kategori dominan Tes Bakat yang paling sering tercatat, yaitu pada 5 peserta (33,33%).
- Social merupakan kategori dominan Tes Minat yang paling sering tercatat, yaitu pada 7 peserta (46,67%), diikuti Investigative pada 6 peserta (40,00%).
- Eksistensial dan Naturalistik tidak muncul sebagai hasil kategori dominan Bakat.
- Realistic dan Conventional tidak muncul sebagai hasil kategori dominan Minat.

Frekuensi 0 berarti kategori tersebut tidak tercatat sebagai hasil dominan pada peserta dalam dataset. Hal itu tidak berarti peserta tidak memiliki skor pada kategori tersebut.

### 5.4 Analisis Tie pada Skor Tertinggi

Analisis *tie* memeriksa apakah seorang peserta memiliki lebih dari satu kategori dengan skor maksimum yang sama.

| Tes | Status | Jumlah Peserta | Persentase |
|---|---|---:|---:|
| Bakat | Tie | 5 | 33,33% |
| Bakat | Tidak Tie | 10 | 66,67% |
| Minat (RIASEC) | Tie | 0 | 0,00% |
| Minat (RIASEC) | Tidak Tie | 15 | 100,00% |

**Temuan:**

- Pada Tes Bakat, 5 dari 15 peserta (33,33%) memiliki lebih dari satu kategori dengan skor tertinggi yang sama. Sebanyak 10 peserta (66,67%) memiliki satu kategori dengan skor tertinggi.
- Pada Tes Minat, seluruh 15 peserta (100,00%) memiliki satu kategori dengan skor tertinggi yang unik.
- Hasil ini menunjukkan bahwa kondisi *tie* ditemukan pada Tes Bakat dalam dataset yang dianalisis, sedangkan *tie* tidak ditemukan pada Tes Minat.

Kolom hasil kategori tetap mencatat satu kategori untuk setiap peserta. Akan tetapi, aturan yang digunakan untuk memilih atau menyajikan satu kategori ketika terjadi *tie* belum divalidasi.

Mekanisme tersebut perlu dikonfirmasi kepada Sanedu sebelum diterapkan sebagai aturan *auto-scoring*.

### 5.5 Kombinasi Kategori Bakat dan Minat

Dari 15 peserta ditemukan 12 kombinasi `bakat_result` dan `minat_result` yang berbeda.

| Kategori Bakat | Kategori Minat | Jumlah Peserta | Persentase |
|---|---|---:|---:|
| Intrapersonal | Social | 3 | 20,00% |
| Verbal | Investigative | 2 | 13,33% |
| Interpersonal | Investigative | 1 | 6,67% |
| Interpersonal | Social | 1 | 6,67% |
| Intrapersonal | Artistic | 1 | 6,67% |
| Intrapersonal | Investigative | 1 | 6,67% |
| Kinestetik | Enterprising | 1 | 6,67% |
| Kinestetik | Investigative | 1 | 6,67% |
| Kinestetik | Social | 1 | 6,67% |
| Logic Match | Social | 1 | 6,67% |
| Musical | Social | 1 | 6,67% |
| Spasial | Investigative | 1 | 6,67% |
| **Total** | | **15** | **100,00%** |

**Temuan:**

- Kombinasi Intrapersonal–Social paling sering ditemukan, yaitu pada 3 peserta (20,00%).
- Kombinasi Verbal–Investigative ditemukan pada 2 peserta (13,33%).
- Sepuluh kombinasi lainnya masing-masing ditemukan pada satu peserta.
- Tidak ditemukan kombinasi dengan hasil dominan Eksistensial, Naturalistik, Realistic, atau Conventional karena kategori-kategori tersebut tidak muncul sebagai hasil dominan dalam dataset.

Matriks kombinasi menunjukkan frekuensi pasangan kategori yang tercatat. Hasil ini bersifat deskriptif dan tidak membuktikan adanya korelasi atau hubungan sebab-akibat antara kategori Bakat dan Minat.

## 6. Business Insights dan Implikasi Pengembangan Sistem

Berdasarkan hasil EDA, beberapa hal berikut relevan untuk dipertimbangkan dalam pengembangan Sanedu TMB Auto-Scoring.

### 6.1 Penanganan Skor Tertinggi yang Sama

Sebanyak 5 peserta (33,33%) mengalami *tie* pada skor tertinggi Tes Bakat.

Sistem perlu dapat mendeteksi kondisi ketika lebih dari satu kategori memiliki skor maksimum yang sama. Aturan pemilihan atau penyajian hasil untuk kondisi tersebut perlu dikonfirmasi kepada Sanedu.

### 6.2 Dukungan untuk Seluruh Kategori Instrumen

Seluruh kategori Bakat dan RIASEC perlu tetap didukung oleh sistem, termasuk kategori yang tidak muncul sebagai hasil dominan dalam dataset historis.

Kategori dengan frekuensi hasil dominan 0 tetap merupakan bagian dari instrumen dan tidak boleh dihilangkan hanya berdasarkan distribusi dataset ini.

### 6.3 Pemisahan Skor dan Hasil Kategori

Sistem perlu membedakan skor numerik setiap kategori dengan hasil kategori dominan yang ditampilkan.

Skor kategori merupakan nilai hasil perhitungan, sedangkan hasil kategori merupakan keluaran interpretasi atau pemilihan kategori. Keduanya tidak boleh dianggap sebagai informasi yang sama.

### 6.4 Penyajian Hasil Bakat dan Minat

Hasil Bakat dan Minat dapat disajikan berdampingan sebagai informasi pendukung bagi konsultan.

Kombinasi yang ditemukan dalam EDA dapat menjadi gambaran pola pada dataset, tetapi tidak boleh digunakan sebagai aturan rekomendasi otomatis tanpa validasi lebih lanjut.

### 6.5 Validasi Aturan Scoring

EDA belum cukup untuk menetapkan aturan *scoring* resmi.

Rumus perhitungan, penentuan kategori dominan, dan penanganan *tie* tetap perlu dikonfirmasi kepada Sanedu sebelum diimplementasikan ke sistem.

## 7. Keterbatasan Analisis

Analisis ini memiliki keterbatasan sebagai berikut:

1. Dataset historis yang dianalisis hanya mencakup 15 peserta sehingga hasilnya belum dapat digeneralisasikan ke seluruh populasi peserta Sanedu.
2. Analisis bersifat deskriptif dan tidak bertujuan membuktikan hubungan sebab-akibat antara kategori Bakat dan Minat.
3. Kolom `bakat_result` dan `minat_result` digunakan sebagaimana tercatat dalam dataset dan belum divalidasi ulang terhadap aturan *scoring* resmi Sanedu.
4. Analisis *tie* mengidentifikasi kesamaan skor maksimum, tetapi tidak menetapkan aturan penyelesaian *tie*.
5. Dataset tidak menyediakan variabel durasi atau aktivitas pemrosesan. Oleh karena itu, EDA ini tidak dapat mengukur pengurangan waktu pemrosesan atau peningkatan efisiensi operasional.
6. Hasil analisis bukan dasar tunggal untuk menetapkan rekomendasi pendidikan atau karier peserta.

## 8. Kesimpulan

EDA terhadap 15 peserta pada dataset historis memberikan gambaran mengenai distribusi skor Tes Bakat dan Tes Minat, frekuensi kategori dominan, kondisi *tie*, serta kombinasi hasil kedua tes.

Pada Tes Bakat, Intrapersonal memiliki rata-rata skor tertinggi dan paling sering tercatat sebagai kategori dominan.

Pada Tes Minat, Investigative memiliki rata-rata tertinggi, sedangkan Social paling sering tercatat sebagai kategori dominan.

Analisis *tie* menemukan 5 peserta dengan skor tertinggi yang sama pada Tes Bakat dan tidak menemukan *tie* pada Tes Minat. Selain itu, terdapat 12 kombinasi hasil Bakat dan Minat yang berbeda.

Temuan ini memberikan masukan untuk pengembangan sistem, khususnya terkait deteksi *tie*, dukungan seluruh kategori instrumen, pemisahan skor dengan hasil kategori, dan penyajian hasil kepada konsultan.

Sebelum aturan *auto-scoring* diterapkan, mekanisme perhitungan dan interpretasi tetap perlu divalidasi bersama Sanedu.