# Panduan Setup Supabase — Kak Semar (Saka Kalpataru)

## 1. Buat project baru
1. Buka https://supabase.com dan login (gratis).
2. Klik **New project**, pilih organisasi, isi nama (mis. `saka-kalpataru`), buat **Database Password**, pilih region terdekat (Singapore).
3. Tunggu sampai project selesai dibuat.

## 2. Jalankan skema database
1. Buka **SQL Editor** di sidebar kiri.
2. Copy seluruh isi file `supabase/migrations/0001_init.sql`.
3. Paste dan klik **Run**. Pastikan tidak ada error.

## 3. Ambil kredensial
Buka **Project Settings → API**:
- **Project URL** → `PUBLIC_SUPABASE_URL`
- **anon / public key** → `PUBLIC_SUPABASE_ANON_KEY`
- **service_role key** (klik Reveal, rahasia!) → `SUPABASE_SERVICE_ROLE_KEY`

Copy file `.env.example` menjadi `.env` lalu isi nilainya:

```sh
cp .env.example .env
```

```env
PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

> Jangan pernah commit `.env`. File ini sudah di-ignore Git.

## 4. Matikan pendaftaran publik (opsional, disarankan)
**Authentication → Sign In / Providers → Email**: matikan **Allow new users to sign up**.
Akun anggota dibuat oleh admin lewat menu **Anggota**.

## 5. Buat akun admin pertama
1. **Authentication → Users → Add user** → isi email & password → **Create**.
2. Buka **Table Editor → profiles**, cari user tersebut, ubah kolom `role` menjadi `admin`.
3. Login di `/login` memakai email & password tadi.

## 6. Menjalankan aplikasi
```sh
npm install
npm run dev
```

## 7. Deploy ke Vercel
1. Import repo ke Vercel.
2. Tambahkan Environment Variables (`PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
3. Deploy. Framework terdeteksi otomatis sebagai Astro.

## Catatan keamanan
- `SUPABASE_SERVICE_ROLE_KEY` hanya dipakai di server (membuat akun anggota). Tidak pernah dikirim ke browser.
- Semua tabel dilindungi Row Level Security (RLS).
- Data anggota & poin hanya bisa dibaca oleh pemiliknya atau admin.
