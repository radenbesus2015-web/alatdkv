"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { pastikanAdmin } from "@/lib/sesi";
import { getTanggalHariIniWIB } from "@/lib/aturan-pinjam";

function segarkanSemua() {
  revalidatePath("/");
  revalidatePath("/alat");
  revalidatePath("/ajukan");
  revalidatePath("/cek");
  revalidatePath("/admin");
  revalidatePath("/admin/alat");
}

// 1. Menyetujui Pengajuan Peminjaman
export async function setujuiPeminjaman(formData: FormData) {
  await pastikanAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) redirect("/admin");

  const { error } = await supabaseAdmin
    .from("peminjaman_alat")
    .update({ status: "DISETUJUI" })
    .eq("id", id);

  if (error) {
    redirect("/admin?galat=" + encodeURIComponent("Gagal menyetujui: " + error.message));
  }

  segarkanSemua();
  redirect("/admin?info=" + encodeURIComponent("Pengajuan peminjaman telah disetujui."));
}

// 2. Mengubah Status Menjadi DIPINJAM (Saat Alat Fisik Diambil)
export async function tandaiDipinjam(formData: FormData) {
  await pastikanAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) redirect("/admin");

  const { error } = await supabaseAdmin
    .from("peminjaman_alat")
    .update({ status: "DIPINJAM" })
    .eq("id", id);

  if (error) {
    redirect("/admin?galat=" + encodeURIComponent("Gagal memperbarui status: " + error.message));
  }

  segarkanSemua();
  redirect("/admin?info=" + encodeURIComponent("Status alat kini DIPINJAM (stok berkurang)."));
}

// 3. Menolak Pengajuan Peminjaman (Aturan: Alasan Wajib Min 5 Huruf)
export async function tolakPeminjaman(formData: FormData) {
  await pastikanAdmin();
  const id = Number(formData.get("id"));
  const alasan = String(formData.get("alasan") ?? "").trim();

  if (!Number.isInteger(id)) redirect("/admin");

  // Validasi kriteria penilaian: Alasan penolakan wajib diisi minimal 5 huruf
  if (alasan.length < 5) {
    redirect(
      "/admin?galat=" +
        encodeURIComponent("Alasan penolakan wajib diisi minimal 5 huruf/karakter.")
    );
  }

  const { error } = await supabaseAdmin
    .from("peminjaman_alat")
    .update({
      status: "DITOLAK",
      alasan_penolakan: alasan,
    })
    .eq("id", id);

  if (error) {
    redirect("/admin?galat=" + encodeURIComponent("Gagal menolak: " + error.message));
  }

  segarkanSemua();
  redirect("/admin?info=" + encodeURIComponent("Pengajuan peminjaman telah ditolak dengan alasan tercatat."));
}

// 4. Mengembalikan Alat (Aturan: Catat Kondisi Kembali & Tanggal Kembali Hari Ini WIB)
export async function kembalikanAlat(formData: FormData) {
  await pastikanAdmin();
  const id = Number(formData.get("id"));
  const kondisi = String(formData.get("kondisiKembali") ?? "").trim();
  const tanggalHariIniWIB = getTanggalHariIniWIB();

  if (!Number.isInteger(id)) redirect("/admin");

  if (!kondisi) {
    redirect(
      "/admin?galat=" +
        encodeURIComponent("Kondisi alat saat pengembalian wajib dicatat.")
    );
  }

  const { error } = await supabaseAdmin
    .from("peminjaman_alat")
    .update({
      status: "KEMBALI",
      tanggal_kembali: tanggalHariIniWIB,
      kondisi_kembali: kondisi,
    })
    .eq("id", id);

  if (error) {
    redirect(
      "/admin?galat=" +
        encodeURIComponent("Gagal mencatat pengembalian: " + error.message)
    );
  }

  segarkanSemua();
  redirect(
    "/admin?info=" +
      encodeURIComponent(
        `Alat berhasil dikembalikan pada ${tanggalHariIniWIB} (WIB) dengan kondisi: ${kondisi}.`
      )
  );
}
