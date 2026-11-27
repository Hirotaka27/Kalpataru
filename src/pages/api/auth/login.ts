import type { APIRoute } from 'astro';
import { createSupabaseServer } from '../../../lib/supabase';

export const POST: APIRoute = async (context) => {
  const form = await context.request.formData();
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  const redirectTo = String(form.get('redirect') ?? '/dashboard');

  if (!email || !password) {
    return context.redirect('/login?error=Email%20dan%20password%20wajib%20diisi');
  }

  const supabase = createSupabaseServer(context.request, context.cookies);
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    const message = encodeURIComponent(error.message);
    return context.redirect(`/login?error=${message}`);
  }

  const safeRedirect =
    redirectTo.startsWith('/') && !redirectTo.startsWith('//') ? redirectTo : '/dashboard';
  return context.redirect(safeRedirect);
};
