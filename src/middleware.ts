import { defineMiddleware } from 'astro:middleware';
import { createSupabaseServer, isSupabaseConfigured } from './lib/supabase';
import type { Profile } from './lib/types';

export const onRequest = defineMiddleware(async (context, next) => {
  const path = context.url.pathname;
  const isDashboard = path === '/dashboard' || path.startsWith('/dashboard/');
  const isLogin = path === '/login';

  const supabase = createSupabaseServer(context.request, context.cookies);
  context.locals.supabase = supabase;

  if (!isSupabaseConfigured()) {
    context.locals.user = null;
    context.locals.profile = null;
    if (isDashboard) {
      return context.redirect(
        '/login?error=' +
          encodeURIComponent('Supabase belum dikonfigurasi. Isi kredensial di file .env lalu restart server.')
      );
    }
    return next();
  }

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    context.locals.user = user ?? null;

    let profile: Profile | null = null;
    if (user) {
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      profile = (data as Profile) ?? null;
    }
    context.locals.profile = profile;
  } catch {
    context.locals.user = null;
    context.locals.profile = null;
  }

  if (isDashboard && !context.locals.user) {
    const redirect = encodeURIComponent(path);
    return context.redirect(`/login?redirect=${redirect}`);
  }

  if (isLogin && context.locals.user) {
    return context.redirect('/dashboard');
  }

  const adminOnly = ['/dashboard/konfigurasi', '/dashboard/berita'];
  if (adminOnly.some((p) => path.startsWith(p)) && context.locals.profile?.role !== 'admin') {
    return context.redirect('/dashboard');
  }

  return next();
});
