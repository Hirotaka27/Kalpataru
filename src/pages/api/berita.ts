import type { APIRoute } from 'astro';
import { bool, requiredText, text } from '../../lib/forms';
import { slugify } from '../../lib/utils';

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
    if (id) await supabase.from('berita').delete().eq('id', id);
    return context.redirect('/dashboard/berita?ok=Berita%20dihapus');
  }

  const judul = requiredText(form, 'judul');
  if (!judul) {
    return context.redirect('/dashboard/berita?error=Judul%20wajib%20diisi');
  }

  const isPublished = bool(form, 'is_published');
  const explicitSlug = text(form, 'slug');
  const payload = {
    judul,
    slug: slugify(explicitSlug || judul),
    ringkasan: text(form, 'ringkasan'),
    konten: text(form, 'konten'),
    cover_url: text(form, 'cover_url'),
    penulis: text(form, 'penulis'),
    is_published: isPublished,
    published_at: isPublished ? new Date().toISOString() : null,
  };

  if (action === 'update') {
    const id = String(form.get('id') ?? '');
    const { error } = await supabase.from('berita').update(payload).eq('id', id);
    if (error) return context.redirect(`/dashboard/berita?error=${encodeURIComponent(error.message)}`);
    return context.redirect('/dashboard/berita?ok=Berita%20diperbarui');
  }

  const { error } = await supabase.from('berita').insert(payload);
  if (error) return context.redirect(`/dashboard/berita?error=${encodeURIComponent(error.message)}`);
  return context.redirect('/dashboard/berita?ok=Berita%20ditambahkan');
};
