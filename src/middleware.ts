import { defineMiddleware } from 'astro:middleware';
import { createSupabaseServer } from './lib/supabase';
import type { Profile } from './lib/types';

export const onRequest = defineMiddleware(async (context, next) => {
  const supabase = createSupabaseServer(context.request, context.cookies);
  context.locals.supabase = supabase;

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

  const path = context.url.pathname;
  const isDashboard = path === '/dashboard' || path.startsWith('/dashboard/');
  const isLogin = path === '/login';

  if (isDashboard && !user) {
    const redirect = encodeURIComponent(path);
    return context.redirect(`/login?redirect=${redirect}`);
  }

  if (isLogin && user) {
    return context.redirect('/dashboard');
  }

  const adminOnly = ['/dashboard/konfigurasi', '/dashboard/berita'];
  if (adminOnly.some((p) => path.startsWith(p)) && profile?.role !== 'admin') {
    return context.redirect('/dashboard');
  }

  return next();
});
