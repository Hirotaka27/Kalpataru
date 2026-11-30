import type { APIRoute } from 'astro';
import { text } from '../../lib/forms';

const KEYS = [
  'nama_aplikasi',
  'nama_saka',
  'tagline',
  'deskripsi',
  'alamat',
  'kontak',
  'email',
  'instagram',
  'logo_url',
];

export const POST: APIRoute = async (context) => {
  const { locals } = context;
  if (locals.profile?.role !== 'admin') {
    return context.redirect('/dashboard?error=Akses%20ditolak');
  }

  const form = await context.request.formData();
  const rows = KEYS.map((key) => ({ key, value: text(form, key) ?? '' }));
  const { error } = await locals.supabase
    .from('konfigurasi')
    .upsert(rows, { onConflict: 'key' });

  if (error) {
    return context.redirect(`/dashboard/konfigurasi?error=${encodeURIComponent(error.message)}`);
  }
  return context.redirect('/dashboard/konfigurasi?ok=Konfigurasi%20disimpan');
};
