import type { APIRoute } from 'astro';
import { toCsv } from '../../lib/utils';
import type { Anggota, Keaktifan, Penghargaan, Poin } from '../../lib/types';

export const GET: APIRoute = async (context) => {
  if (context.locals.profile?.role !== 'admin') {
    return new Response('Akses ditolak', { status: 403 });
  }

  const supabase = context.locals.supabase;
  const [{ data: anggota }, { data: poin }, { data: keaktifan }, { data: penghargaan }] =
    await Promise.all([
      supabase.from('anggota').select('*').order('nama_lengkap'),
      supabase.from('poin').select('*'),
      supabase.from('keaktifan').select('*'),
      supabase.from('penghargaan').select('*'),
    ]);

  const poinByAnggota = new Map<string, number>();
  (poin as Poin[] | null)?.forEach((p) => {
    poinByAnggota.set(p.anggota_id, (poinByAnggota.get(p.anggota_id) ?? 0) + p.jumlah);
  });

  const hadirByAnggota = new Map<string, number>();
  (keaktifan as Keaktifan[] | null)?.forEach((k) => {
    if (k.status_hadir === 'Hadir') {
      hadirByAnggota.set(k.anggota_id, (hadirByAnggota.get(k.anggota_id) ?? 0) + 1);
    }
  });

  const penghargaanByAnggota = new Map<string, number>();
  (penghargaan as Penghargaan[] | null)?.forEach((p) => {
    penghargaanByAnggota.set(p.anggota_id, (penghargaanByAnggota.get(p.anggota_id) ?? 0) + 1);
  });

  const rows: (string | number | null)[][] = [
    ['Nama Lengkap', 'Golongan', 'Pangkalan', 'Status', 'Tahun Masuk', 'Total Poin', 'Jumlah Hadir', 'Jumlah Penghargaan'],
  ];

  (anggota as Anggota[] | null)?.forEach((a) => {
    rows.push([
      a.nama_lengkap,
      a.golongan ?? '-',
      a.pangkalan ?? '-',
      a.status,
      a.tahun_masuk ?? '-',
      poinByAnggota.get(a.id) ?? 0,
      hadirByAnggota.get(a.id) ?? 0,
      penghargaanByAnggota.get(a.id) ?? 0,
    ]);
  });

  const csv = toCsv(rows);
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="laporan-anggota-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
};
