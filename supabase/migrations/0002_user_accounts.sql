-- =============================================================
-- Tabel akun aplikasi (mirror auth.users) — TANPA password
--
-- Password TIDAK disimpan di sini. Password dikelola & di-hash
-- oleh Supabase Auth di tabel internal auth.users.encrypted_password.
-- Tabel ini menyimpan email + profil per user id agar mudah
-- ditampilkan/dikelola di aplikasi.
-- =============================================================

create table if not exists public.user_accounts (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  nama text,
  role public.user_role not null default 'anggota',
  last_sign_in_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_accounts enable row level security;

drop policy if exists "user_accounts_select_self_or_admin" on public.user_accounts;
create policy "user_accounts_select_self_or_admin" on public.user_accounts
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "user_accounts_update_admin" on public.user_accounts;
create policy "user_accounts_update_admin" on public.user_accounts
  for update using (public.is_admin()) with check (public.is_admin());

-- ---------- SINKRONISASI DARI auth.users ----------
create or replace function public.sync_user_account()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_accounts (
    id, email, nama, role, last_sign_in_at, created_at, updated_at
  ) values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      new.raw_user_meta_data ->> 'nama',
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    coalesce((select role from public.profiles where id = new.id), 'anggota'),
    new.last_sign_in_at,
    new.created_at,
    now()
  )
  on conflict (id) do update set
    email = excluded.email,
    nama = excluded.nama,
    last_sign_in_at = excluded.last_sign_in_at,
    updated_at = now();
  return new;
end $$;

drop trigger if exists on_auth_user_sync_account on auth.users;
create trigger on_auth_user_sync_account
  after insert or update of email, last_sign_in_at, raw_user_meta_data on auth.users
  for each row execute function public.sync_user_account();

-- ---------- SINKRONISASI ROLE DARI profiles ----------
create or replace function public.sync_user_account_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.user_accounts
  set role = new.role,
      email = coalesce(new.email, user_accounts.email),
      nama = coalesce(new.nama, user_accounts.nama),
      updated_at = now()
  where id = new.id;
  return new;
end $$;

drop trigger if exists on_profile_sync_account on public.profiles;
create trigger on_profile_sync_account
  after insert or update of role, email, nama on public.profiles
  for each row execute function public.sync_user_account_role();

-- ---------- BACKFILL USER YANG SUDAH ADA ----------
insert into public.user_accounts (id, email, nama, role, last_sign_in_at, created_at)
select
  u.id,
  coalesce(u.email, ''),
  coalesce(p.nama, u.raw_user_meta_data ->> 'nama'),
  coalesce(p.role, 'anggota'),
  u.last_sign_in_at,
  u.created_at
from auth.users u
left join public.profiles p on p.id = u.id
on conflict (id) do nothing;
