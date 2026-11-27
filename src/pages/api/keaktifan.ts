import type { APIRoute } from 'astro';
import { text } from '../../lib/forms';

export const POST: APIRoute = async (context) => {
  const { locals } = context;
  if (locals.profile?.role !== 'admin') {
    return context.redirect('/dashboard?error=Akses%20ditolak');
  }

  const form = await context.request.formData();
  const action = String(form.get('action') ?? 'save');
  const supabase = locals.supabase;

  if (action === 'delete') {
    const id = String(form.get('id') ?? '');
    if (id) await supabase.from('keaktifan').delete().eq('id', id);
    return context.redirect('/dashboard/keaktifan?ok=Catatan%20kehadiran%20dihapus');
  }

  const anggotaId = text(form, 'anggota_id');
  const kegiatanId = text(form, 'kegiatan_id');
  if (!anggotaId || !kegiatanId) {
    return context.redirect('/dashboard/keaktifan?error=Anggota%20dan%20kegiatan%20wajib%20dipilih');
  }

  const { error } = await supabase.from('keaktifan').upsert(
    {
      anggota_id: anggotaId,
      kegiatan_id: kegiatanId,
      status_hadir: text(form, 'status_hadir') ?? 'Hadir',
      catatan: text(form, 'catatan'),
    },
    { onConflict: 'anggota_id,kegiatan_id' }
  );

  if (error) return context.redirect(`/dashboard/keaktifan?error=${encodeURIComponent(error.message)}`);
  return context.redirect('/dashboard/keaktifan?ok=Kehadiran%20disimpan');
};
