import type { APIRoute } from 'astro';
import { createSupabaseServer } from '../../../lib/supabase';

export const POST: APIRoute = async (context) => {
  const supabase = createSupabaseServer(context.request, context.cookies);
  await supabase.auth.signOut();
  return context.redirect('/login');
};
