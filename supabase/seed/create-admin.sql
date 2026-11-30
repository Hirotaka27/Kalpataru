-- =============================================================
-- Membuat akun admin pertama (Kak Semar / Saka Kalpataru)
-- Jalankan di Supabase Dashboard > SQL Editor.
--
-- PENTING:
--   1. Ganti v_email, v_password, dan v_nama di bawah.
--   2. Jalankan 0001_init.sql terlebih dahulu (tabel profiles harus ada).
--   3. Password minimal 6 karakter.
--
-- CATATAN: cara PALING AMAN membuat akun adalah lewat
--   Authentication > Users > Add user di dashboard Supabase,
--   atau Admin API (auth.admin.createUser).
--   Query SQL ini adalah alternatif; pastikan kolom token diisi '',
--   jika tidak akan muncul "Database error querying schema" saat login.
--   Bila sudah terlanjur, jalankan fix-auth-nulls.sql.
-- =============================================================

do $$
declare
  v_email text := 'admin@kaksemar.id';
  v_password text := 'PasswordKuat123!';
  v_nama text := 'Admin Kak Semar';
  v_user_id uuid;
begin
  if exists (select 1 from auth.users where email = v_email) then
    raise exception 'User dengan email % sudah ada. Gunakan query promote di bawah.', v_email;
  end if;

  v_user_id := gen_random_uuid();

  -- 1) Buat user di auth.users
  --    Kolom token WAJIB diisi '' (bukan NULL) agar Supabase Auth
  --    tidak error "Database error querying schema" saat login.
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, created_at, updated_at,
    raw_app_meta_data, raw_user_meta_data,
    confirmation_token, recovery_token, email_change,
    email_change_token_new, email_change_token_current,
    phone_change, phone_change_token, reauthentication_token,
    email_change_confirm_status
  ) values (
    '00000000-0000-0000-0000-000000000000',
    v_user_id,
    'authenticated',
    'authenticated',
    v_email,
    crypt(v_password, gen_salt('bf')),
    now(), now(), now(),
    jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email')),
    jsonb_build_object('nama', v_nama),
    '', '', '',
    '', '',
    '', '', '',
    0
  );

  -- 2) Daftarkan identity email (wajib agar bisa login)
  insert into auth.identities (
    id, user_id, identity_data, provider, provider_id,
    last_sign_in_at, created_at, updated_at
  ) values (
    gen_random_uuid(),
    v_user_id,
    jsonb_build_object('sub', v_user_id::text, 'email', v_email, 'email_verified', true),
    'email',
    v_user_id::text,
    now(), now(), now()
  );

  -- 3) Pastikan profil ada dan role = admin
  insert into public.profiles (id, email, nama, role)
  values (v_user_id, v_email, v_nama, 'admin')
  on conflict (id) do update
    set email = excluded.email,
        nama = excluded.nama,
        role = 'admin';

  raise notice 'Akun admin % berhasil dibuat.', v_email;
end $$;


-- =============================================================
-- Query cadangan: promote user yang SUDAH ada menjadi admin
-- (pakai ini kalau akun dibuat lewat Authentication > Users)
-- =============================================================
-- update public.profiles
-- set role = 'admin'
-- where email = 'admin@kaksemar.id';


-- =============================================================
-- Query cadangan: reset password user yang SUDAH ada
-- Ganti email + password, lalu jalankan.
-- =============================================================
-- update auth.users
-- set encrypted_password = crypt('PasswordBaru123!', gen_salt('bf')),
--     updated_at = now()
-- where email = 'admin@kaksemar.id';


-- =============================================================
-- Query: lihat daftar akun (email, nama, role) — TANPA password
-- =============================================================
-- select id, email, nama, role, last_sign_in_at, created_at
-- from public.user_accounts
-- order by created_at desc;
