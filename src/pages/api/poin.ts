import type { APIRoute } from 'astro';
import { int, text } from '../../lib/forms';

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
    if (id) await supabase.from('poin').delete().eq('id', id);
    return context.redirect('/dashboard/poin?ok=Poin%20dihapus');
  }

  const anggotaId = text(form, 'anggota_id');
  const jumlah = int(form, 'jumlah') ?? 0;
  if (!anggotaId) {
    return context.redirect('/dashboard/poin?error=Anggota%20wajib%20dipilih');
  }

  const payload = {
    anggota_id: anggotaId,
    jumlah,
    keterangan: text(form, 'keterangan'),
    tanggal: text(form, 'tanggal') ?? new Date().toISOString().slice(0, 10),
  };

  if (action === 'update') {
    const id = String(form.get('id') ?? '');
    const { error } = await supabase.from('poin').update(payload).eq('id', id);
    if (error) return context.redirect(`/dashboard/poin?error=${encodeURIComponent(error.message)}`);
    return context.redirect('/dashboard/poin?ok=Poin%20diperbarui');
  }

  const { error } = await supabase.from('poin').insert(payload);
  if (error) return context.redirect(`/dashboard/poin?error=${encodeURIComponent(error.message)}`);
  return context.redirect('/dashboard/poin?ok=Poin%20ditambahkan');
};
