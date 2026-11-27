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
    if (id) await supabase.from('penghargaan').delete().eq('id', id);
    return context.redirect('/dashboard/penghargaan?ok=Penghargaan%20dihapus');
  }

  const anggotaId = text(form, 'anggota_id');
  const nama = requiredText(form, 'nama');
  if (!anggotaId || !nama) {
    return context.redirect('/dashboard/penghargaan?error=Anggota%20dan%20nama%20wajib%20diisi');
  }

  const payload = {
    anggota_id: anggotaId,
    nama,
    tingkat: text(form, 'tingkat'),
    tanggal: text(form, 'tanggal') ?? new Date().toISOString().slice(0, 10),
    keterangan: text(form, 'keterangan'),
  };

  if (action === 'update') {
    const id = String(form.get('id') ?? '');
    const { error } = await supabase.from('penghargaan').update(payload).eq('id', id);
    if (error)
      return context.redirect(`/dashboard/penghargaan?error=${encodeURIComponent(error.message)}`);
    return context.redirect('/dashboard/penghargaan?ok=Penghargaan%20diperbarui');
  }

  const { error } = await supabase.from('penghargaan').insert(payload);
  if (error) return context.redirect(`/dashboard/penghargaan?error=${encodeURIComponent(error.message)}`);
  return context.redirect('/dashboard/penghargaan?ok=Penghargaan%20ditambahkan');
};
