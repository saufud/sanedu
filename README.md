<p align="center">
  <img src="./docs/assets/saneedu.png" width="136" alt="Logo Sanedu">
</p>

<h1 align="center"><a name="sanedu"></a>Sanedu</h1>

<p align="center">
  <strong>Kenali Potensi Aslimu, Pilih Jurusan Tanpa Ragu.</strong><br>
  Platform asesmen minat dan bakat untuk membantu siswa dan konsultan membahas pilihan jurusan.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Asah-2026-0055CC?style=flat-square" alt="Asah 2026">
  <img src="https://img.shields.io/badge/Team-A26--CS078-0055CC?style=flat-square" alt="Team A26-CS078">
  <a href="https://sanedu-rust.vercel.app/"><img src="https://img.shields.io/badge/Live_Demo-0055CC?style=flat-square&amp;logo=vercel&amp;logoColor=white" alt="Live Demo"></a>
  <a href="https://github.com/saneedu-capstone"><img src="https://img.shields.io/badge/GitHub-Organization-181717?style=flat-square&amp;logo=github&amp;logoColor=white" alt="GitHub Organization"></a>
</p>

<p align="center">
  <a href="#about-the-project">About</a> ·
  <a href="#key-features">Features</a> ·
  <a href="#technology-stack">Tech Stack</a> ·
  <a href="#getting-started">Getting Started</a> ·
  <a href="#development-team">Team</a>
</p>

## About the Project

Di Sanedu, konsultan pendidikan membantu siswa mengenali potensi diri sebelum memilih jurusan. Sebelumnya, staf memindai lembar jawaban, merekap skor di lembar kerja, lalu menyiapkan interpretasi untuk setiap siswa secara manual.

Dalam Capstone Project Asah 2026, tim **A26-CS078** mengembangkan aplikasi web dan API yang menyatukan pengerjaan tes, penilaian, dan peninjauan hasil. Tim Data Science memeriksa perhitungan skor dan pemetaan jurusan. Layanan Generative AI menggunakan hasil pemetaan untuk menyusun draf yang dapat disunting konsultan.

## Key Features

| Feature | Description |
| --- | --- |
| **Student Dashboard** | Siswa dapat mendaftar, masuk, memantau progres, dan melihat riwayat asesmen. |
| **Talent & Interest Tests** | Satu sesi mencakup 27 soal bakat dan 210 soal minat RIASEC. Siswa dapat melanjutkan dari jawaban yang tersimpan. |
| **Automated Scoring** | API menjumlahkan skor per kategori dan menandai skor tertinggi, termasuk nilai seri, pada 9 kategori bakat dan 6 dimensi minat. |
| **AI Interpretation** | Sistem mencocokkan minat dan bakat dominan dengan hingga tiga jurusan. Model bahasa menulis ringkasan profil dan alasan untuk setiap pilihan. |
| **Consultant Dashboard** | Konsultan dapat mencari dan menyaring sesi, mengelola akun, serta menyetujui, menyunting, atau menolak draf. |
| **Result Release** | Konsultan menentukan kapan hasil dirilis. Siswa dapat menjelajahi grafik radar RIASEC, membandingkan skor, dan membaca ulasan jika tersedia. |

<!--
## Application Preview

Tambahkan tangkapan layar dengan data simulasi untuk Landing Page, Student Dashboard,
Assessment Page, Assessment Result, dan Consultant Dashboard.
-->

## Technology Stack

| Component | Technologies |
| --- | --- |
| [**Frontend**](./sanedu-frontend/) | <img src="https://skillicons.dev/icons?i=nextjs,react,js,tailwind" height="32" alt="Next.js, React, JavaScript, Tailwind CSS"><br>Next.js · React · JavaScript · Tailwind CSS |
| [**Backend**](./sanedu-backend/) | <img src="https://skillicons.dev/icons?i=nodejs,express,ts" height="32" alt="Node.js, Express, TypeScript"><br>Node.js · Express · TypeScript · JWT · Zod |
| [**Generative AI**](./sanedu-ai/) | <img src="https://skillicons.dev/icons?i=python,fastapi" height="32" alt="Python, FastAPI"> <img src="https://cdn.simpleicons.org/googlegemini/4285F4" height="32" alt="Google Gemini"><br>Python · FastAPI · GPT-OSS 120B via Groq · Gemini via Google Gen AI SDK |
| [**Data Science**](./sanedu-ds/) | <img src="https://skillicons.dev/icons?i=python" height="32" alt="Python"> <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/jupyter/jupyter-original.svg" height="32" alt="Jupyter"> <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/pandas/pandas-original.svg" height="32" alt="pandas"> <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/numpy/numpy-original.svg" height="32" alt="NumPy"> <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/matplotlib/matplotlib-original.svg" height="32" alt="Matplotlib"><br>Python · Jupyter · pandas · NumPy · Matplotlib · Seaborn |
| **Database & Infrastructure** | <img src="https://skillicons.dev/icons?i=postgres,docker,vercel" height="32" alt="PostgreSQL, Docker, Vercel"> <img src="https://cdn.simpleicons.org/railway/2563EB" height="32" alt="Railway"><br>PostgreSQL · node-postgres (`pg`) · Docker · Vercel · Railway |

## Repository Structure

```text
sanedu/
├── docs/assets/       # Logo Sanedu dan program Asah
├── sanedu-ai/         # Pemilihan jurusan dan penyusunan draf interpretasi
├── sanedu-backend/    # API, autentikasi, penilaian, dan rilis hasil
├── sanedu-ds/         # Analisis data, validasi skor, dan pemetaan jurusan
├── sanedu-frontend/   # Antarmuka siswa dan konsultan
└── README.md
```

## Getting Started

### Prerequisites

Siapkan Git, Node.js 22 dengan npm, PostgreSQL, dan Python 3.12 dengan `venv`. Contoh berikut menggunakan Bash atau Zsh.

### Clone Repository

Salin URL HTTPS monorepo dari menu **Code** di GitHub dan ganti penanda di bawah. Mulai setiap bagian dari root monorepo di terminal terpisah.

```bash
git clone "<URL_MONOREPO>" sanedu
cd sanedu
```

<details>
<summary><strong>Backend Setup</strong> · PostgreSQL &amp; API</summary>

Buat database PostgreSQL kosong khusus pengembangan. Siapkan berkas konfigurasi lokal.

```bash
cd sanedu-backend
npm ci
cp -n .env.example .env
```

Lengkapi [konfigurasi backend](#environment-configuration) dan periksa tujuan koneksi sebelum membuat tabel, mengisi bank soal, dan membuat akun konsultan.

```bash
npm run migrate
npm run seed:questions
npm run seed:consultant
npm run dev
```

</details>

<details>
<summary><strong>AI Setup</strong> · FastAPI</summary>

```bash
cd sanedu-ai
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp -n .env.example .env
```

Isi kunci internal dan kunci penyedia model di `.env`. Layanan membaca [pemetaan jurusan](./sanedu-ds/outputs/major_recommendation_mapping.json) langsung dari monorepo.

```bash
python -m uvicorn api.api:app --port 8000 --reload
```

Untuk simulasi tanpa penyedia model, gunakan `npm run mock:ai` dari folder backend sebagai pengganti FastAPI di port 8000.

</details>

<details>
<summary><strong>Frontend Setup</strong> · Next.js</summary>

```bash
cd sanedu-frontend
npm ci
```

Buat atau lengkapi `.env.local` dengan alamat API lokal dan mode `live` sebelum menjalankan `npm run dev`. Buka [localhost:3000](http://localhost:3000) setelah API dan layanan AI siap.

</details>

<details>
<summary><strong>Data Science Setup</strong> · Optional</summary>

Analisis berjalan secara terpisah. Aplikasi dapat menggunakan hasil pemetaan yang tersedia tanpa menjalankan notebook.

```bash
cd sanedu-ds
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
jupyter notebook
```

Lihat [notebook analisis](./sanedu-ds/notebooks/) dan [dokumentasi data](./sanedu-ds/documentation/) untuk memeriksa kebutuhan data masukan tiap tahap.

</details>

## Environment Configuration

Gunakan `.env.local` untuk frontend dan `.env` untuk backend serta layanan AI. Simpan kredensial di konfigurasi lokal dan gunakan data simulasi saat mencoba aplikasi.

| Variable | Description |
| --- | --- |
| [Frontend](./sanedu-frontend/README.md) · `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_API_MODE` | Gunakan `http://localhost:5000` dan `live`. Klien menambahkan `/api/v1` dan dapat mengakses API jarak jauh jika alamat kosong. |
| [Backend](./sanedu-backend/.env.example) · `DATABASE_URL`, `JWT_SECRET` | Koneksi PostgreSQL pengembangan dan rahasia penandatanganan JWT. |
| `PORT`, `CORS_ORIGIN` | Port API lokal 5000 dan asal aplikasi web `http://localhost:3000`. |
| `CONSULTANT_EMAIL`, `CONSULTANT_PASSWORD` | Kredensial awal untuk `seed:consultant`. |
| `AI_SERVICE_URL`, `AI_SERVICE_API_KEY` | Arahkan backend ke `http://localhost:8000`. Samakan kunci dengan `INTERNAL_AI_API_KEY` di layanan AI. |
| [AI](./sanedu-ai/.env.example) · `GROQ_API_KEY`, `GEMINI_API_KEY`, `LLM_PRIMARY` | Isi setidaknya satu kunci model. Jika keduanya tersedia, pilih penyedia utama dengan `groq` atau `gemini`. |

## Deployment

| Service | Platform | Public URL |
| --- | --- | --- |
| Frontend | Vercel | [sanedu-rust.vercel.app](https://sanedu-rust.vercel.app/) |
| Backend API | Railway | — |
| Generative AI | Railway | — |

## Development Team

**A26-CS078** · [GitHub Organization](https://github.com/saneedu-capstone)

<table>
  <tr><th colspan="2">AI Full-Stack Developer</th></tr>
  <tr>
    <td width="50%" align="center"><strong>Saufud Alehan</strong><br>Universitas Pamulang</td>
    <td width="50%" align="center"><strong>Arqan Purusa Eryan</strong><br>Universitas Lampung</td>
  </tr>
  <tr><th colspan="2">Gen AI Engineer</th></tr>
  <tr>
    <td align="center"><strong>Raditya Mulya Akbar</strong><br>Politeknik Negeri Ujung Pandang</td>
    <td align="center"><strong>Mh. Kholil</strong><br>Politeknik Negeri Jember</td>
  </tr>
  <tr><th colspan="2">Data Science Specialist</th></tr>
  <tr>
    <td align="center"><strong>Evelin Alim Natadjaja</strong><br>Universitas Ciputra Surabaya</td>
    <td align="center"><strong>Donna Sabela</strong><br>Universitas Indonesia</td>
  </tr>
</table>

## Project Goals

Sanedu bertujuan mengurangi pekerjaan rekap manual dengan mendigitalisasi asesmen dan menghitung skor secara konsisten. Pemetaan jurusan dan draf interpretasi AI diharapkan memberi konsultan lebih banyak waktu untuk membahas pilihan studi bersama siswa.

## Acknowledgements

<p align="center">
  <img src="./docs/assets/logo-asah.png" height="32" alt="Asah">
  &nbsp;&nbsp;
  <img src="./docs/assets/logo-dicoding.png" height="29" alt="Dicoding">
  &nbsp;&nbsp;
  <img src="./docs/assets/logo-goto.png" height="32" alt="GoTo">
</p>

<p align="center">
  <strong>Developed as part of Asah 2026 led by Dicoding supported by GoTo.</strong><br>
  Terima kasih kepada Sanedu, mitra UMKM yang berbagi pengalaman mendampingi siswa dalam memilih jurusan.
</p>

---

<p align="center">
  <strong>Sanedu · Team A26-CS078</strong><br>
  Capstone Project Asah 2026<br>
  <a href="https://github.com/saneedu-capstone">GitHub Organization</a> ·
  <a href="#sanedu">Back to Top ↑</a>
</p>
