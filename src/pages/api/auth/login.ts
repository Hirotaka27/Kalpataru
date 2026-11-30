import type { APIRoute } from 'astro';
import { createSupabaseServer, isSupabaseConfigured } from '../../../lib/supabase';

function errorRedirect(message: string, redirectTo = '/login') {
  return `${redirectTo}?error=${encodeURIComponent(message)}`;
}

export const POST: APIRoute = async (context) => {
  const form = await context.request.formData();
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  const redirectToRaw = String(form.get('redirect') ?? '/dashboard');
  const safeRedirect =
    redirectToRaw.startsWith('/') && !redirectToRaw.startsWith('//') ? redirectToRaw : '/dashboard';

  if (!isSupabaseConfigured()) {
    return context.redirect(
      errorRedirect(
        'Supabase belum dikonfigurasi. Isi PUBLIC_SUPABASE_URL dan PUBLIC_SUPABASE_ANON_KEY di .env, lalu restart server.'
      )
    );
  }

  if (!email || !password) {
    return context.redirect(errorRedirect('Email dan password wajib diisi'));
  }

  try {
    const supabase = createSupabaseServer(context.request, context.cookies);
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      const message =
        error.message === 'Invalid login credentials'
          ? 'Email atau password salah.'
          : error.message === 'Email not confirmed'
            ? 'Email belum dikonfirmasi. Konfirmasi akun terlebih dahulu.'
            : error.message;
      return context.redirect(errorRedirect(message));
    }
  } catch {
    return context.redirect(
      errorRedirect('Gagal menghubungi server autentikasi. Periksa koneksi dan konfigurasi Supabase.')
    );
  }

  return context.redirect(safeRedirect);
};
