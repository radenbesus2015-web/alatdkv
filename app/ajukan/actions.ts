"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { ambilAlatById } from "@/lib/ambil";
import { validasiAturanPeminjaman } from "@/lib/aturan-pinjam";

export type HasilPengajuan = {
  berhasil: boolean;
  pesan: string;
  kodePinjam?: string;
  galat: Record<string, string>;
  isian: {
    alatId: string;
    namaPeminjam: string;
    emailPeminjam: string;
    nomorIdentitas: string;
    kontakWa: string;
    keperluan: string;
    tanggalMulai: string;
    tanggalSelesai: string;
  };
};

export async function ajukanPeminjaman(
  _sebelum: HasilPengajuan,
  formData: FormData
): Promise<HasilPengajuan> {
  const isian = {
    alatId: String(formData.get("alatId") ?? ""),
    namaPeminjam: String(formData.get("namaPeminjam") ?? "").trim(),
    emailPeminjam: String(formData.get("emailPeminjam") ?? "").trim(),
    nomorIdentitas: String(formData.get("nomorIdentitas") ?? "").trim(),
    kontakWa: String(formData.get("kontakWa") ?? "").trim(),
    keperluan: String(formData.get("keperluan") ?? "").trim(),
    tanggalMulai: String(formData.get("tanggalMulai") ?? "").trim(),
    tanggalSelesai: String(formData.get("tanggalSelesai") ?? "").trim(),
  };

  const galat: Record<string, string> = {};
  const alatIdNum = Number(isian.alatId);

  // 1. Validasi Kelengkapan Field
  if (!Number.isInteger(alatIdNum) || alatIdNum <= 0) {
    galat.alatId = "Silakan pilih alat yang ingin dipinjam.";
  }
  if (isian.namaPeminjam.length < 3) {
    galat.namaPeminjam = "Nama lengkap minimal 3 karakter.";
  }
  if (!isian.emailPeminjam.includes("@") || !isian.emailPeminjam.includes(".")) {
    galat.emailPeminjam = "Format alamat email tidak valid.";
  }
  if (isian.nomorIdentitas.length < 4) {
    galat.nomorIdentitas = "Nomor identitas (NIS/NIM/NIP) minimal 4 karakter.";
  }
  if (isian.kontakWa.length < 8) {
    galat.kontakWa = "Nomor kontak WhatsApp minimal 8 digit.";
  }
  if (isian.keperluan.length < 5) {
    galat.keperluan = "Keperluan peminjaman minimal 5 karakter.";
  }

  // 2. Validasi Aturan Tanggal & Hari Kerja Bisnis Lab DKV
  const cekAturan = validasiAturanPeminjaman(
    isian.tanggalMulai,
    isian.tanggalSelesai
  );
  if (!cekAturan.valid) {
    galat.tanggalMulai = cekAturan.pesan || "Tanggal tidak memenuhi ketentuan.";
  }

  if (Object.keys(galat).length > 0) {
    return {
      berhasil: false,
      pesan: "Mohon periksa kembali formulir yang ditandai merah.",
      galat,
      isian,
    };
  }

  // 3. Validasi Ketersediaan Alat & Stok dari Database
  const alat = await ambilAlatById(alatIdNum);
  if (!alat) {
    return {
      berhasil: false,
      pesan: "Peralatan tidak ditemukan atau sedang dinonaktifkan.",
      galat: {},
      isian,
    };
  }

  if ((alat.stok_tersedia ?? 0) <= 0) {
    return {
      berhasil: false,
      pesan: `Stok unit ${alat.nama} sedang kosong / habis dipinjam.`,
      galat: { alatId: "Stok alat ini sedang habis." },
      isian,
    };
  }

  // 4. Aturan Bisnis: Maksimal 2 Pinjaman Aktif per Orang (Case-Insensitive)
  // Pinjaman aktif = status 'MENUNGGU', 'DISETUJUI', atau 'DIPINJAM'
  const namaLower = isian.namaPeminjam.toLowerCase();
  const emailLower = isian.emailPeminjam.toLowerCase();

  const { data: daftarPinjamanUser, error: errCekUser } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("id, nama_peminjam, email_peminjam, status")
    .in("status", ["MENUNGGU", "DISETUJUI", "DIPINJAM"]);

  if (errCekUser) {
    return {
      berhasil: false,
      pesan: "Gagal memverifikasi riwayat peminjaman: " + errCekUser.message,
      galat: {},
      isian,
    };
  }

  const pinjamanAktifUser = (daftarPinjamanUser || []).filter(
    (p) =>
      p.nama_peminjam.toLowerCase() === namaLower ||
      p.email_peminjam.toLowerCase() === emailLower
  );

  if (pinjamanAktifUser.length >= 2) {
    return {
      berhasil: false,
      pesan: `Anda telah memiliki ${pinjamanAktifUser.length} peminjaman aktif. Batas maksimal per orang adalah 2 peminjaman aktif. Harap kembalikan alat terlebih dahulu.`,
      galat: {
        namaPeminjam: "Batas 2 pinjaman aktif terlampaui.",
      },
      isian,
    };
  }

  // 5. Generate Kode Unik Peminjaman (format: DKV-YYYYMMDD-XXXX)
  const acak = Math.random().toString(36).substring(2, 6).toUpperCase();
  const tanggalKode = isian.tanggalMulai.replace(/-/g, "");
  const kodePinjam = `DKV-${tanggalKode}-${acak}`;

  // 6. Simpan Data Peminjaman ke Supabase (Privat via Service Role Admin)
  const { error: errSimpan } = await supabaseAdmin
    .from("peminjaman_alat")
    .insert({
      kode_pinjam: kodePinjam,
      alat_id: alatIdNum,
      nama_peminjam: isian.namaPeminjam,
      email_peminjam: isian.emailPeminjam,
      nomor_identitas: isian.nomorIdentitas,
      kontak_wa: isian.kontakWa,
      keperluan: isian.keperluan,
      tanggal_mulai: isian.tanggalMulai,
      tanggal_selesai: isian.tanggalSelesai,
      status: "MENUNGGU",
    });

  if (errSimpan) {
    return {
      berhasil: false,
      pesan: "Gagal menyimpan pengajuan: " + errSimpan.message,
      galat: {},
      isian,
    };
  }

  // Revalidasi cache rute publik
  revalidatePath("/");
  revalidatePath("/alat");
  revalidatePath(`/alat/${alatIdNum}`);
  revalidatePath("/cek");
  revalidatePath("/admin");

  return {
    berhasil: true,
    pesan: `Pengajuan peminjaman ${alat.nama} berhasil dikirim! Silakan simpan kode pinjam Anda: ${kodePinjam}`,
    kodePinjam,
    galat: {},
    isian: {
      alatId: "",
      namaPeminjam: isian.namaPeminjam,
      emailPeminjam: isian.emailPeminjam,
      nomorIdentitas: isian.nomorIdentitas,
      kontakWa: isian.kontakWa,
      keperluan: "",
      tanggalMulai: "",
      tanggalSelesai: "",
    },
  };
}
