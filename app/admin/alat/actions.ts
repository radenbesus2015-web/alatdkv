"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { pastikanAdmin } from "@/lib/sesi";

export type HasilFormAlat = {
  pesan: string;
  galat: Record<string, string>;
  isian: {
    id: string;
    nama: string;
    kategori: string;
    deskripsi: string;
    spesifikasi: string;
    stokTotal: string;
    kondisi: string;
    gambar: string;
    aktif: boolean;
  };
};

function segarkanAlat(id?: number) {
  revalidatePath("/");
  revalidatePath("/alat");
  revalidatePath("/ajukan");
  revalidatePath("/admin/alat");
  if (id) revalidatePath(`/alat/${id}`);
}

export async function simpanAlat(
  _sebelum: HasilFormAlat,
  formData: FormData
): Promise<HasilFormAlat> {
  await pastikanAdmin();

  const idStr = String(formData.get("id") ?? "");
  const id = idStr ? Number(idStr) : null;

  const isian = {
    id: idStr,
    nama: String(formData.get("nama") ?? "").trim(),
    kategori: String(formData.get("kategori") ?? "").trim(),
    deskripsi: String(formData.get("deskripsi") ?? "").trim(),
    spesifikasi: String(formData.get("spesifikasi") ?? "").trim(),
    stokTotal: String(formData.get("stokTotal") ?? "1").trim(),
    kondisi: String(formData.get("kondisi") ?? "Baik").trim(),
    gambar: String(formData.get("gambar") ?? "").trim(),
    aktif: formData.get("aktif") === "on",
  };

  const stokNum = Number(isian.stokTotal);
  const galat: Record<string, string> = {};

  if (isian.nama.length < 3) galat.nama = "Nama alat minimal 3 karakter.";
  if (isian.kategori.length < 2) galat.kategori = "Kategori wajib diisi.";
  if (!Number.isInteger(stokNum) || stokNum < 0) {
    galat.stokTotal = "Stok total harus berupa bilangan bulat >= 0.";
  }

  if (Object.keys(galat).length > 0) {
    return { pesan: "Periksa kembali isian yang merah.", galat, isian };
  }

  const baris = {
    nama: isian.nama,
    kategori: isian.kategori,
    deskripsi: isian.deskripsi,
    spesifikasi: isian.spesifikasi,
    stok_total: stokNum,
    kondisi: isian.kondisi,
    gambar: isian.gambar || null,
    aktif: isian.aktif,
  };

  const { error } =
    id === null
      ? await supabaseAdmin.from("alat").insert(baris)
      : await supabaseAdmin.from("alat").update(baris).eq("id", id);

  if (error) {
    return { pesan: "Gagal menyimpan alat: " + error.message, galat: {}, isian };
  }

  segarkanAlat(id ?? undefined);
  redirect(
    "/admin/alat?info=" +
      encodeURIComponent(id === null ? "Alat baru berhasil ditambahkan." : "Data alat diperbarui.")
  );
}

export async function hapusAlat(formData: FormData) {
  await pastikanAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) redirect("/admin/alat");

  const { error } = await supabaseAdmin.from("alat").delete().eq("id", id);
  if (error) {
    const pesan =
      error.code === "23503"
        ? "Alat ini sudah memiliki riwayat peminjaman. Nonaktifkan saja alih-alih menghapusnya."
        : "Gagal menghapus alat: " + error.message;
    redirect("/admin/alat?galat=" + encodeURIComponent(pesan));
  }

  segarkanAlat(id);
  redirect("/admin/alat?info=" + encodeURIComponent("Alat berhasil dihapus."));
}
