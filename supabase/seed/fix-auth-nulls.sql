-- =============================================================
-- PERBAIKAN: "Database error querying schema" saat login
--
-- Penyebab: user dimasukkan manual ke auth.users (INSERT via SQL)
-- sehingga kolom token berisi NULL. Supabase Auth butuh string ''.
--
-- Jalankan di Supabase SQL Editor, lalu coba login lagi.
-- =============================================================

-- 1) Cek dulu apakah ada NULL (select, tidak mengubah apa pun)
select
  count(*) filter (where confirmation_token is null)         as confirmation_token,
  count(*) filter (where recovery_token is null)             as recovery_token,
  count(*) filter (where email_change_token_current is null) as email_change_token_current,
  count(*) filter (where email_change_token_new is null)     as email_change_token_new,
  count(*) filter (where email_change is null)               as email_change,
  count(*) filter (where phone_change_token is null)         as phone_change_token,
  count(*) filter (where phone_change is null)               as phone_change,
  count(*) filter (where reauthentication_token is null)     as reauthentication_token
from auth.users;

-- 2) Perbaiki semua NULL menjadi string kosong
update auth.users set
  confirmation_token         = coalesce(confirmation_token, ''),
  recovery_token             = coalesce(recovery_token, ''),
  email_change_token_new     = coalesce(email_change_token_new, ''),
  email_change               = coalesce(email_change, ''),
  email_change_token_current = coalesce(email_change_token_current, ''),
  phone_change               = coalesce(phone_change, ''),
  phone_change_token         = coalesce(phone_change_token, ''),
  reauthentication_token     = coalesce(reauthentication_token, '')
where confirmation_token is null
   or recovery_token is null
   or email_change_token_new is null
   or email_change is null
   or email_change_token_current is null
   or phone_change is null
   or phone_change_token is null
   or reauthentication_token is null;

-- 3) Verifikasi: semua seharusnya 0
select
  count(*) filter (where confirmation_token is null)         as confirmation_token,
  count(*) filter (where recovery_token is null)             as recovery_token,
  count(*) filter (where email_change_token_current is null) as email_change_token_current,
  count(*) filter (where email_change_token_new is null)     as email_change_token_new,
  count(*) filter (where email_change is null)               as email_change,
  count(*) filter (where phone_change_token is null)         as phone_change_token,
  count(*) filter (where phone_change is null)               as phone_change,
  count(*) filter (where reauthentication_token is null)     as reauthentication_token
from auth.users;
