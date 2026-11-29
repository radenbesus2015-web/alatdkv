"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { timingSafeEqual } from "crypto";
import { NAMA_COOKIE, UMUR_SESI, buatToken } from "@/lib/sesi";

export type HasilMasuk = {
  pesan: string;
};

// Bandingkan kata sandi dengan crypto.timingSafeEqual guna mencegah timing attack
function cekSandiAman(input: string, target: string): boolean {
  const bufInput = Buffer.from(input);
  const bufTarget = Buffer.from(target);
  if (bufInput.length !== bufTarget.length) return false;
  return timingSafeEqual(bufInput, bufTarget);
}

export async function masuk(_sebelum: HasilMasuk, formData: FormData): Promise<HasilMasuk> {
  const sandi = String(formData.get("sandi") ?? "");
  const dari = String(formData.get("dari") ?? "");
  const toples = await cookies();

  // Pembatasan percobaan login (Rate Limiting via cookie)
  const cookiePercobaan = toples.get("login_percobaan")?.value;
  let [gagal = 0, blokirSampai = 0] = cookiePercobaan ? cookiePercobaan.split(":").map(Number) : [];

  if (blokirSampai > Date.now()) {
    const sisaDetik = Math.ceil((blokirSampai - Date.now()) / 1000);
    return { pesan: `Terlalu banyak percobaan salah. Coba lagi dalam ${sisaDetik} detik.` };
  }

  const passwordAdmin = process.env.ADMIN_PASSWORD ?? "adminAlatDKV2026!";
  if (!cekSandiAman(sandi, passwordAdmin)) {
    gagal += 1;
    if (gagal >= 5) {
      blokirSampai = Date.now() + 60 * 1000; // Blokir sementara selama 1 menit jika 5x salah
      toples.set("login_percobaan", `${gagal}:${blokirSampai}`, { maxAge: 60, httpOnly: true });
      return { pesan: "5 kali salah memasukkan sandi. Akun ditolak sementara selama 1 menit." };
    }
    toples.set("login_percobaan", `${gagal}:0`, { maxAge: 60 * 10, httpOnly: true });
    return { pesan: `Kata sandi salah. Percobaan ke-${gagal} dari 5.` };
  }

  // Bersihkan hitungan jika berhasil masuk
  toples.delete("login_percobaan");

  // Pasang cookie HMAC
  toples.set(NAMA_COOKIE, await buatToken(), {
    httpOnly: true, // Tidak dapat dibaca JavaScript browser
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: UMUR_SESI,
  });

  // Hanya boleh kembali ke rute admin internal
  redirect(dari.startsWith("/admin") ? dari : "/admin");
}

export async function keluar() {
  const toples = await cookies();
  toples.delete(NAMA_COOKIE);
  redirect("/login");
}
