# Sanedu Frontend

Antarmuka web untuk **Sanedu**, platform asesmen bakat dan minat (RIASEC) serta rekomendasi jurusan kuliah bagi siswa, lengkap dengan dashboard konsultan/admin untuk peninjauan dan rilis hasil.

## Fitur Utama

- **Landing Page & Autentikasi**: Halaman informasi platform, registrasi, dan login berbasis peran (siswa dan konsultan/admin).
- **Portal Siswa**:
  - Dashboard progres asesmen dan riwayat pengerjaan.
  - Tes Bakat dan Tes Minat (RIASEC) interaktif dengan navigasi soal dan penyimpanan jawaban.
  - Laporan hasil analisis profil RIASEC serta rekomendasi jurusan kuliah.
- **Dashboard Konsultan / Admin**:
  - Ringkasan KPI dan pemantauan seluruh sesi asesmen siswa.
  - Peninjauan (*review*) draf rekomendasi AI, regenerasi AI, dan rilis hasil ke siswa.
  - Manajemen data pengguna.

## Tech Stack

- **Framework**: Next.js 16 (App Router) & React 19
- **Styling & UI**: Tailwind CSS v4, shadcn/ui, Base UI, Lucide Icons, Sonner
- **Form & Validasi**: React Hook Form, Zod
- **HTTP Client**: Axios
- **Linting & Formatting**: ESLint, Prettier

## Prasyarat

- Node.js `>= 20`
- npm (bawaan Node.js)

## Instalasi & Menjalankan Lokal

1. **Install dependensi**

   ```bash
   npm install
   ```

2. **Konfigurasi environment**

   Salin file `.env.example` menjadi `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

   Sesuaikan variabel berikut pada `.env.local`:

   | Variabel | Deskripsi | Nilai Default / Contoh |
   | --- | --- | --- |
   | `NEXT_PUBLIC_API_BASE_URL` | Base URL backend API Sanedu (tanpa *trailing slash*) | `https://sanedu-backend-production.up.railway.app/api/v1` |
   | `NEXT_PUBLIC_API_MODE` | Mode API untuk dashboard konsultan (`live` atau `mock`) | `live` |

3. **Jalankan server development**

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000) di browser.

## Skrip Tersedia

| Perintah | Deskripsi |
| --- | --- |
| `npm run dev` | Menjalankan server development Next.js |
| `npm run build` | Membangun aplikasi untuk produksi |
| `npm run start` | Menjalankan hasil build produksi |
| `npm run lint` | Menjalankan pemeriksaan kode dengan ESLint |

## Struktur Direktori

```text
src/
├── app/                # Routing Next.js App Router (landing, auth, siswa, admin)
├── components/
│   ├── admin/          # Komponen dashboard konsultan/admin (sesi, KPI, pengguna)
│   ├── assessment/     # Komponen pengerjaan tes bakat & minat
│   ├── auth/           # Form login dan registrasi
│   ├── dashboard/      # Komponen dashboard siswa
│   ├── landing/        # Komponen halaman utama
│   ├── loading/        # Skeleton dan loader
│   ├── results/        # Visualisasi hasil RIASEC & laporan analisis
│   └── ui/             # Komponen UI reusable (shadcn/ui)
├── data/               # Data soal statis dan data mock konsultan
└── lib/                # Konfigurasi Axios, klien API Sanedu, dan utilitas
```

## Rute Utama

| Rute | Keterangan |
| --- | --- |
| `/` | Landing page |
| `/login` | Halaman masuk |
| `/register` | Halaman pendaftaran siswa |
| `/siswa/dashboard` | Dashboard utama siswa |
| `/siswa/tes/bakat` | Halaman pengerjaan Tes Bakat |
| `/siswa/tes/minat` | Halaman pengerjaan Tes Minat (RIASEC) |
| `/siswa/hasil` | Laporan hasil asesmen & rekomendasi jurusan |
| `/admin/dashboard` | Dashboard konsultan/admin |
