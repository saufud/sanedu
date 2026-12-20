# 03. Data Cleaning

## 1. Overview

Tahap data cleaning dilakukan untuk memastikan data hasil Tes Minat dan Bakat (TMB) memiliki format jawaban yang konsisten dan dapat digunakan pada tahap analisis berikutnya. Proses cleaning dilakukan pada salinan dataset agar data sumber tetap terjaga.

Dataset yang digunakan terdiri dari 15 peserta dengan 255 kolom, yang mencakup identitas anonim, jawaban Tes Bakat, jawaban Tes Minat, dan kolom hasil perhitungan skor.

Proses cleaning difokuskan pada pemeriksaan nilai jawaban yang tidak valid, konsistensi rentang nilai, missing values, data duplikat, serta validasi setelah proses perbaikan.

## 2. Assessment Results

| Pemeriksaan | Hasil | Tindakan |
|---|---:|---|
| Jumlah peserta | 15 | Tidak ada perubahan |
| Jumlah kolom | 255 | Tidak ada perubahan |
| Jawaban Tes Bakat | 27 pertanyaan per peserta | Validasi rentang 1–5 |
| Jawaban Tes Minat | 210 pertanyaan per peserta | Validasi nilai 0 dan 1 |
| Nilai jawaban Tes Minat tidak valid | 2 | Diubah menjadi 0 |
| Nilai jawaban Tes Bakat tidak valid | 0 | Tidak ada perbaikan |
| Missing values | 0 | Tidak ada tindakan |
| Duplikat participant ID | 0 | Tidak ada penghapusan |
| Duplikat seluruh baris | 0 | Tidak ada penghapusan |
| Perubahan nilai setelah cleaning | 2 sel | Dicatat dalam cleaning log |

## 3. Detailed Findings

### 3.1. Handling Invalid Answers

Pemeriksaan dilakukan terhadap seluruh kolom jawaban berdasarkan jenis tes.

- Tes Bakat memiliki 27 pertanyaan dengan nilai jawaban yang valid pada rentang 1–5.
- Tes Minat memiliki 210 pertanyaan dengan nilai jawaban yang valid, yaitu 0 dan 1.

Ditemukan dua nilai jawaban Tes Minat yang tidak sesuai dengan format tersebut:

| Participant ID | Kolom | Nilai awal | Nilai setelah cleaning |
|---:|---|---|---:|
| 1 | minat_q161 | `#` | 0 |
| 2 | minat_q154 | `C` | 0 |

Kedua nilai tersebut diubah menjadi 0 berdasarkan kesepakatan preprocessing tim. Nilai 0 digunakan sebagai representasi jawaban yang tidak menghasilkan poin pada dataset hasil cleaning.

Perlu diperhatikan bahwa keputusan ini merupakan konvensi preprocessing untuk kebutuhan pengolahan data, bukan pernyataan bahwa nilai tersebut merupakan aturan resmi scoring Sanedu.

### 3.2. Missing Values

Pemeriksaan missing values dilakukan pada seluruh kolom dataset.

Hasil pemeriksaan menunjukkan tidak terdapat missing values. Oleh karena itu, tidak diperlukan imputasi atau penghapusan baris maupun kolom.

### 3.3. Duplicate Data

Pemeriksaan duplikasi dilakukan pada dua tingkat:

1. Duplikasi `participant_id` untuk memastikan setiap peserta memiliki identitas anonim yang unik.
2. Duplikasi seluruh baris untuk memastikan tidak terdapat record peserta yang tercatat lebih dari satu kali dengan isi yang sama.

Hasil pemeriksaan menunjukkan tidak terdapat duplikasi pada kedua tingkat tersebut. Dengan demikian, tidak ada baris yang perlu dihapus.

### 3.4. Data Type and Value Range Validation

Setelah proses cleaning, seluruh kolom jawaban diperiksa kembali untuk memastikan nilainya sesuai dengan rentang yang ditentukan:

- Jawaban Tes Bakat hanya memiliki nilai 1–5.
- Jawaban Tes Minat hanya memiliki nilai 0 atau 1.

Hasil validasi menunjukkan tidak ada lagi nilai jawaban yang berada di luar rentang tersebut.

Kolom selain jawaban juga dipastikan tidak mengalami perubahan selama proses cleaning.

### 3.5. Score Consistency Consideration

Dua nilai jawaban Tes Minat yang tidak valid telah diubah dari teks (`C` dan `#`) menjadi angka 0.

Berdasarkan mekanisme penjumlahan Excel yang digunakan pada dataset, nilai teks tersebut sebelumnya tidak ikut dihitung dalam fungsi `SUM`. Setelah diubah menjadi angka 0, nilai tersebut tetap tidak menambah total. Oleh karena itu, perubahan ini tidak mengubah hasil penjumlahan skor yang bersangkutan.

Pada tahap ini tidak dilakukan perhitungan ulang seluruh subtotal Bakat dan skor RIASEC. Pemeriksaan ini hanya menjelaskan dampak dari dua perubahan nilai terhadap mekanisme penjumlahan yang digunakan pada file sumber. Validasi aturan dan implementasi scoring resmi tetap menjadi bagian dari tahap analisis dan penyusunan aturan scoring bersama Sanedu.

### 3.6. Cleaning Log and Data Preservation

Setiap perubahan nilai dicatat dalam `cleaning_log_df` agar proses cleaning dapat ditelusuri kembali.

Total terdapat dua perubahan nilai, yaitu pada `minat_q161` untuk peserta dengan `participant_id` 1 dan `minat_q154` untuk peserta dengan `participant_id` 2.

Proses cleaning dilakukan pada salinan dataset (`df_stage3`) sehingga dataset sumber tidak ditimpa. Jumlah baris dan kolom juga tetap sama, yaitu 15 baris dan 255 kolom.

## 4. Summary of Issues and Actions

| Temuan | Jumlah | Tindakan |
|---|---:|---|
| Nilai Tes Minat tidak valid (`C`, `#`) | 2 | Diubah menjadi 0 |
| Nilai Tes Bakat tidak valid | 0 | Tidak ada tindakan |
| Missing values | 0 | Tidak ada tindakan |
| Duplikasi participant ID | 0 | Tidak ada tindakan |
| Duplikasi seluruh record | 0 | Tidak ada tindakan |
| Perubahan jumlah baris atau kolom | 0 | Struktur dipertahankan |

Secara keseluruhan, proses cleaning menghasilkan dataset dengan format jawaban yang konsisten dan tanpa nilai jawaban di luar rentang yang telah ditentukan.

## 5. Scope and Limitations

Beberapa batasan dalam tahap ini adalah:

1. Dataset yang diperiksa terdiri dari 15 peserta sehingga hasil pemeriksaan hanya menggambarkan kondisi data yang tersedia dan tidak dapat dianggap mewakili seluruh populasi peserta Sanedu.
2. Pengubahan nilai jawaban tidak valid menjadi 0 merupakan kesepakatan preprocessing tim untuk menjaga konsistensi format data.
3. Tahap cleaning tidak menetapkan atau mengubah aturan scoring resmi Tes Minat dan Bakat Sanedu.
4. Validasi kesesuaian seluruh formula scoring dengan pedoman resmi Sanedu tetap perlu dilakukan pada tahap penyusunan dan validasi aturan scoring.
5. Dataset sumber dipertahankan dan proses cleaning dilakukan pada salinannya agar perubahan dapat ditelusuri.

## 6. Stage Conclusion

Tahap data cleaning telah menghasilkan dataset kerja (`df_stage3`) dengan 15 peserta dan 255 kolom. Dua nilai jawaban Tes Minat yang tidak valid telah diperbaiki menjadi 0. Tidak ditemukan missing values, data duplikat, maupun nilai jawaban yang masih berada di luar rentang valid setelah cleaning.

Struktur dataset tetap dipertahankan dan seluruh perubahan dicatat dalam cleaning log. Dataset hasil cleaning selanjutnya dapat digunakan sebagai dasar untuk tahap Exploratory Data Analysis (EDA), dengan tetap memperhatikan keterbatasan jumlah data historis dan pemisahan antara analisis data historis dengan data sintetis.

**Status ekspor:** pastikan dataset dan cleaning log telah disimpan ke `data/processed/tmb_cleaned.xlsx` sebelum tahap ini dinyatakan selesai sepenuhnya.