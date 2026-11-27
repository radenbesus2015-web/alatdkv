export type Alat = {
  id: number;
  nama: string;
  kategori: string;
  deskripsi: string;
  spesifikasi: string;
  stok_total: number;
  kondisi: string;
  gambar?: string | null;
  aktif: boolean;
  dibuat_pada?: string;
  // field kalkulasi saat runtime
  unit_dipinjam?: number;
  stok_tersedia?: number;
};

export type StatusPeminjaman = "MENUNGGU" | "DISETUJUI" | "DITOLAK" | "DIPINJAM" | "KEMBALI";

export type PeminjamanAlat = {
  id: number;
  kode_pinjam: string;
  alat_id: number;
  nama_peminjam: string;
  email_peminjam: string;
  nomor_identitas: string;
  kontak_wa: string;
  keperluan: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  tanggal_kembali?: string | null;
  kondisi_kembali?: string | null;
  alasan_penolakan?: string | null;
  status: StatusPeminjaman;
  dibuat_pada: string;
  alat?: Alat;
};
