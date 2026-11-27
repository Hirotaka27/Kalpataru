export type UserRole = 'admin' | 'anggota';
export type Golongan = 'Siaga' | 'Penggalang' | 'Penegak' | 'Pandega';
export type StatusAnggota = 'Aktif' | 'Tidak Aktif' | 'Alumni';
export type StatusHadir = 'Hadir' | 'Izin' | 'Alpa';
export type StatusKegiatan = 'Akan Datang' | 'Berlangsung' | 'Selesai';

export interface Profile {
  id: string;
  email: string | null;
  nama: string | null;
  role: UserRole;
  created_at: string;
}

export interface Anggota {
  id: string;
  user_id: string | null;
  nama_lengkap: string;
  tempat_lahir: string | null;
  tanggal_lahir: string | null;
  alamat: string | null;
  pangkalan: string | null;
  golongan_darah: string | null;
  no_telp: string | null;
  tahun_masuk: number | null;
  golongan: Golongan | null;
  status: StatusAnggota;
  foto_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Berita {
  id: string;
  judul: string;
  slug: string;
  ringkasan: string | null;
  konten: string | null;
  cover_url: string | null;
  penulis: string | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
}

export interface Kegiatan {
  id: string;
  nama: string;
  deskripsi: string | null;
  lokasi: string | null;
  tanggal_mulai: string | null;
  tanggal_selesai: string | null;
  status: StatusKegiatan;
  created_at: string;
}

export interface Keaktifan {
  id: string;
  anggota_id: string;
  kegiatan_id: string;
  status_hadir: StatusHadir;
  catatan: string | null;
  created_at: string;
}

export interface Poin {
  id: string;
  anggota_id: string;
  jumlah: number;
  keterangan: string | null;
  tanggal: string;
  created_at: string;
}

export interface Penghargaan {
  id: string;
  anggota_id: string;
  nama: string;
  tingkat: string | null;
  tanggal: string;
  keterangan: string | null;
  created_at: string;
}

export type Konfigurasi = Record<string, string>;

export const GOLONGAN: Golongan[] = ['Siaga', 'Penggalang', 'Penegak', 'Pandega'];
export const STATUS_ANGGOTA: StatusAnggota[] = ['Aktif', 'Tidak Aktif', 'Alumni'];
export const STATUS_HADIR: StatusHadir[] = ['Hadir', 'Izin', 'Alpa'];
export const STATUS_KEGIATAN: StatusKegiatan[] = ['Akan Datang', 'Berlangsung', 'Selesai'];
export const GOLONGAN_DARAH = ['A', 'B', 'AB', 'O', '-'];
