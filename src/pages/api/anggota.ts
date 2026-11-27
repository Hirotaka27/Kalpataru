import type { APIRoute } from 'astro';
import { createSupabaseAdmin } from '../../lib/supabase';
import { int, requiredText, text } from '../../lib/forms';

export const POST: APIRoute = async (context) => {
  const { locals } = context;
  if (locals.profile?.role !== 'admin') {
    return context.redirect('/dashboard?error=Akses%20ditolak');
  }

  const form = await context.request.formData();
  const action = String(form.get('action') ?? 'create');
  const supabase = locals.supabase;

  const payload = {
    nama_lengkap: requiredText(form, 'nama_lengkap'),
    tempat_lahir: text(form, 'tempat_lahir'),
    tanggal_lahir: text(form, 'tanggal_lahir'),
    alamat: text(form, 'alamat'),
    pangkalan: text(form, 'pangkalan'),
    golongan_darah: text(form, 'golongan_darah'),
    no_telp: text(form, 'no_telp'),
    tahun_masuk: int(form, 'tahun_masuk'),
    golongan: text(form, 'golongan'),
    status: text(form, 'status') ?? 'Aktif',
    foto_url: text(form, 'foto_url'),
  };

  if (action === 'delete') {
    const id = String(form.get('id') ?? '');
    if (id) await supabase.from('anggota').delete().eq('id', id);
    return context.redirect('/dashboard/anggota?ok=Anggota%20dihapus');
  }

  if (action === 'update') {
    const id = String(form.get('id') ?? '');
    if (!id) return context.redirect('/dashboard/anggota?error=ID%20tidak%20valid');
    const { error } = await supabase.from('anggota').update(payload).eq('id', id);
    if (error) return context.redirect(`/dashboard/anggota?error=${encodeURIComponent(error.message)}`);
    return context.redirect('/dashboard/anggota?ok=Data%20anggota%20diperbarui');
  }

  if (!payload.nama_lengkap) {
    return context.redirect('/dashboard/anggota?error=Nama%20lengkap%20wajib%20diisi');
  }

  let userId: string | null = null;
  const email = text(form, 'email');
  const password = text(form, 'password');

  if (email && password) {
    const admin = createSupabaseAdmin();
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { nama: payload.nama_lengkap },
    });
    if (error) {
      return context.redirect(`/dashboard/anggota?error=${encodeURIComponent(error.message)}`);
    }
    userId = data.user?.id ?? null;
  }

  const { error } = await supabase
    .from('anggota')
    .insert({ ...payload, user_id: userId });

  if (error) {
    return context.redirect(`/dashboard/anggota?error=${encodeURIComponent(error.message)}`);
  }

  return context.redirect('/dashboard/anggota?ok=Anggota%20berhasil%20ditambahkan');
};
