# Kak Semar

**Kak Semar** adalah aplikasi portal resmi **Saka Kalpataru** — website publik + panel anggota Pramuka Saka Kalpataru. Dibangun dengan **Astro 7**, **Tailwind CSS v4**, **Supabase**, dan **Vercel**.

## Fitur

- **Landing page publik** — hero, tentang, berita terbaru, agenda kegiatan.
- **Berita publik** — daftar & detail berita.
- **Jadwal kegiatan publik** — agenda mendatang dan arsip.
- **Login anggota/admin** — Supabase Auth dengan proteksi middleware.
- **Dashboard** — ringkasan statistik (admin) atau ringkasan pribadi (anggota).
- **Manajemen** — Anggota, Jadwal, Keaktifan, Poin, Penghargaan, Berita, Laporan (export CSV), Konfigurasi.
- **Tema** — dominan putih, dengan navbar/sidebar emerald `#1D2E28` dan aksen gold `#D4AF37`.

## Prasyarat

- **Node.js >= 22.23.4** (lihat `.nvmrc`)
- Akun [Supabase](https://supabase.com)
- Akun [Vercel](https://vercel.com) (untuk deploy)

## Setup

1. Install dependency:

   ```sh
   npm install
   ```

2. Buat project Supabase lalu jalankan SQL di `supabase/migrations/0001_init.sql`.
   Panduan lengkap: **[docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md)**.

3. Salin environment:

   ```sh
   cp .env.example .env
   ```

   Isi `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY`.

4. Jalankan dev server:

   ```sh
   npm run dev
   ```

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Dev server di `localhost:4321` |
| `npm run build` | Build produksi |
| `npm run preview` | Preview hasil build |
| `npm run check` | Type-check Astro/TypeScript |
| `npm run astro -- --help` | Bantuan CLI Astro |

## Struktur

```text
src/
├── components/        Sidebar, StatCard, Alert
├── layouts/           Layout publik, DashboardLayout
├── lib/               supabase clients, types, utils, form helpers
├── middleware.ts      proteksi /dashboard + cek role
├── pages/
│   ├── api/           auth + CRUD + export CSV
│   ├── dashboard/     halaman panel
│   ├── berita/        daftar & detail berita
│   ├── index.astro    landing page
│   ├── kegiatan.astro
│   └── login.astro
└── styles/global.css  tema emerald/gold
supabase/migrations/   skema database + RLS
docs/                  panduan setup
```

## Deploy ke Vercel

1. Import repo ke Vercel.
2. Tambahkan environment variables (lihat `.env.example`).
3. Deploy — Astro + adapter Vercel terdeteksi otomatis.
