import type { APIRoute } from 'astro';
import { requiredText, text } from '../../lib/forms';

export const POST: APIRoute = async (context) => {
  const { locals } = context;
  if (locals.profile?.role !== 'admin') {
    return context.redirect('/dashboard?error=Akses%20ditolak');
  }

  const form = await context.request.formData();
  const action = String(form.get('action') ?? 'create');
  const supabase = locals.supabase;

  if (action === 'delete') {
    const id = String(form.get('id') ?? '');
    if (id) await supabase.from('kegiatan').delete().eq('id', id);
    return context.redirect('/dashboard/jadwal?ok=Kegiatan%20dihapus');
  }

  const payload = {
    nama: requiredText(form, 'nama'),
    deskripsi: text(form, 'deskripsi'),
    lokasi: text(form, 'lokasi'),
    tanggal_mulai: text(form, 'tanggal_mulai'),
    tanggal_selesai: text(form, 'tanggal_selesai'),
    status: text(form, 'status') ?? 'Akan Datang',
  };

  if (!payload.nama) {
    return context.redirect('/dashboard/jadwal?error=Nama%20kegiatan%20wajib%20diisi');
  }

  if (action === 'update') {
    const id = String(form.get('id') ?? '');
    if (!id) return context.redirect('/dashboard/jadwal?error=ID%20tidak%20valid');
    const { error } = await supabase.from('kegiatan').update(payload).eq('id', id);
    if (error) return context.redirect(`/dashboard/jadwal?error=${encodeURIComponent(error.message)}`);
    return context.redirect('/dashboard/jadwal?ok=Kegiatan%20diperbarui');
  }

  const { error } = await supabase.from('kegiatan').insert(payload);
  if (error) return context.redirect(`/dashboard/jadwal?error=${encodeURIComponent(error.message)}`);
  return context.redirect('/dashboard/jadwal?ok=Kegiatan%20ditambahkan');
};
