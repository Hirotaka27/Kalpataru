-- =============================================================
-- Saka Kalpataru — Skema Database Awal
-- Jalankan file ini di Supabase Dashboard > SQL Editor
-- =============================================================

create extension if not exists "pgcrypto";

-- ---------- ENUMS ----------
do $$ begin
  create type public.user_role as enum ('admin', 'anggota');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.golongan_anggota as enum ('Siaga', 'Penggalang', 'Penegak', 'Pandega');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.status_anggota as enum ('Aktif', 'Tidak Aktif', 'Alumni');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.status_hadir as enum ('Hadir', 'Izin', 'Alpa');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.status_kegiatan as enum ('Akan Datang', 'Berlangsung', 'Selesai');
exception when duplicate_object then null; end $$;

-- ---------- PROFILES ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  nama text,
  role public.user_role not null default 'anggota',
  created_at timestamptz not null default now()
);

-- ---------- ANGGOTA ----------
create table if not exists public.anggota (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null unique,
  nama_lengkap text not null,
  tempat_lahir text,
  tanggal_lahir date,
  alamat text,
  pangkalan text,
  golongan_darah text,
  no_telp text,
  tahun_masuk integer,
  golongan public.golongan_anggota,
  status public.status_anggota not null default 'Aktif',
  foto_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- BERITA ----------
create table if not exists public.berita (
  id uuid primary key default gen_random_uuid(),
  judul text not null,
  slug text not null unique,
  ringkasan text,
  konten text,
  cover_url text,
  penulis text,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- KEGIATAN / JADWAL ----------
create table if not exists public.kegiatan (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  deskripsi text,
  lokasi text,
  tanggal_mulai timestamptz,
  tanggal_selesai timestamptz,
  status public.status_kegiatan not null default 'Akan Datang',
  created_at timestamptz not null default now()
);

-- ---------- KEAKTIFAN ----------
create table if not exists public.keaktifan (
  id uuid primary key default gen_random_uuid(),
  anggota_id uuid not null references public.anggota (id) on delete cascade,
  kegiatan_id uuid not null references public.kegiatan (id) on delete cascade,
  status_hadir public.status_hadir not null default 'Hadir',
  catatan text,
  created_at timestamptz not null default now(),
  unique (anggota_id, kegiatan_id)
);

-- ---------- POIN ----------
create table if not exists public.poin (
  id uuid primary key default gen_random_uuid(),
  anggota_id uuid not null references public.anggota (id) on delete cascade,
  jumlah integer not null default 0,
  keterangan text,
  tanggal date not null default current_date,
  created_at timestamptz not null default now()
);

-- ---------- PENGHARGAAN ----------
create table if not exists public.penghargaan (
  id uuid primary key default gen_random_uuid(),
  anggota_id uuid not null references public.anggota (id) on delete cascade,
  nama text not null,
  tingkat text,
  tanggal date not null default current_date,
  keterangan text,
  created_at timestamptz not null default now()
);

-- ---------- KONFIGURASI ----------
create table if not exists public.konfigurasi (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

-- ---------- TRIGGERS ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists anggota_touch_updated_at on public.anggota;
create trigger anggota_touch_updated_at
  before update on public.anggota
  for each row execute function public.touch_updated_at();

create or replace function public.touch_konfigurasi_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists konfigurasi_touch_updated_at on public.konfigurasi;
create trigger konfigurasi_touch_updated_at
  before update on public.konfigurasi
  for each row execute function public.touch_konfigurasi_updated_at();

-- Buat profil otomatis saat user baru dibuat / mendaftar.
-- Role selalu 'anggota'; admin dipromosikan manual oleh admin.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, nama, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'nama', split_part(coalesce(new.email, ''), '@', 1)),
    'anggota'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- HELPER: apakah user admin ----------
create or replace function public.is_admin()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ---------- ROW LEVEL SECURITY ----------
alter table public.profiles enable row level security;
alter table public.anggota enable row level security;
alter table public.berita enable row level security;
alter table public.kegiatan enable row level security;
alter table public.keaktifan enable row level security;
alter table public.poin enable row level security;
alter table public.penghargaan enable row level security;
alter table public.konfigurasi enable row level security;

-- profiles
drop policy if exists "profiles_select_self_or_admin" on public.profiles;
create policy "profiles_select_self_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- anggota
drop policy if exists "anggota_select_self_or_admin" on public.anggota;
create policy "anggota_select_self_or_admin" on public.anggota
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "anggota_write_admin" on public.anggota;
create policy "anggota_write_admin" on public.anggota
  for all using (public.is_admin()) with check (public.is_admin());

-- berita
drop policy if exists "berita_select_published_or_admin" on public.berita;
create policy "berita_select_published_or_admin" on public.berita
  for select using (is_published = true or public.is_admin());

drop policy if exists "berita_write_admin" on public.berita;
create policy "berita_write_admin" on public.berita
  for all using (public.is_admin()) with check (public.is_admin());

-- kegiatan (publik boleh baca)
drop policy if exists "kegiatan_select_all" on public.kegiatan;
create policy "kegiatan_select_all" on public.kegiatan
  for select using (true);

drop policy if exists "kegiatan_write_admin" on public.kegiatan;
create policy "kegiatan_write_admin" on public.kegiatan
  for all using (public.is_admin()) with check (public.is_admin());

-- keaktifan
drop policy if exists "keaktifan_select_self_or_admin" on public.keaktifan;
create policy "keaktifan_select_self_or_admin" on public.keaktifan
  for select using (
    public.is_admin() or exists (
      select 1 from public.anggota a
      where a.id = keaktifan.anggota_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "keaktifan_write_admin" on public.keaktifan;
create policy "keaktifan_write_admin" on public.keaktifan
  for all using (public.is_admin()) with check (public.is_admin());

-- poin
drop policy if exists "poin_select_self_or_admin" on public.poin;
create policy "poin_select_self_or_admin" on public.poin
  for select using (
    public.is_admin() or exists (
      select 1 from public.anggota a
      where a.id = poin.anggota_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "poin_write_admin" on public.poin;
create policy "poin_write_admin" on public.poin
  for all using (public.is_admin()) with check (public.is_admin());

-- penghargaan
drop policy if exists "penghargaan_select_self_or_admin" on public.penghargaan;
create policy "penghargaan_select_self_or_admin" on public.penghargaan
  for select using (
    public.is_admin() or exists (
      select 1 from public.anggota a
      where a.id = penghargaan.anggota_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "penghargaan_write_admin" on public.penghargaan;
create policy "penghargaan_write_admin" on public.penghargaan
  for all using (public.is_admin()) with check (public.is_admin());

-- konfigurasi (publik baca, admin tulis)
drop policy if exists "konfigurasi_select_all" on public.konfigurasi;
create policy "konfigurasi_select_all" on public.konfigurasi
  for select using (true);

drop policy if exists "konfigurasi_write_admin" on public.konfigurasi;
create policy "konfigurasi_write_admin" on public.konfigurasi
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- SEED KONFIGURASI ----------
insert into public.konfigurasi (key, value) values
  ('nama_aplikasi', 'Kak Semar'),
  ('nama_saka', 'Saka Kalpataru'),
  ('tagline', 'Berkarya untuk Bumi, Berbakti untuk Negeri'),
  ('deskripsi', 'Saka Kalpataru adalah Satuan Karya Pramuka yang bergerak di bidang lingkungan hidup dan kehutanan.'),
  ('alamat', 'Jl. Contoh No. 1, Indonesia'),
  ('kontak', '0812-0000-0000'),
  ('email', 'info@sakakalpataru.id'),
  ('instagram', 'https://instagram.com/'),
  ('logo_url', '')
on conflict (key) do nothing;

-- ---------- STORAGE ----------
insert into storage.buckets (id, name, public)
values ('anggota-foto', 'anggota-foto', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('berita-cover', 'berita-cover', true)
on conflict (id) do nothing;

drop policy if exists "storage_public_read" on storage.objects;
create policy "storage_public_read" on storage.objects
  for select using (bucket_id in ('anggota-foto', 'berita-cover'));

drop policy if exists "storage_admin_write" on storage.objects;
create policy "storage_admin_write" on storage.objects
  for all using (
    bucket_id in ('anggota-foto', 'berita-cover') and public.is_admin()
  ) with check (
    bucket_id in ('anggota-foto', 'berita-cover') and public.is_admin()
  );
