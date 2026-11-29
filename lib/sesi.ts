import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const NAMA_COOKIE = "admin_sesi_alatdkv";
export const UMUR_SESI = 60 * 60 * 8; // 8 jam dalam detik

// Tanda tangan kriptografi HMAC SHA-256 menggunakan SESSION_SECRET dari .env.local
async function tandatangani(isi: string): Promise<string> {
  const rahasia = process.env.SESSION_SECRET || "kunci-rahasia-default-alatdkv-2026-aman";
  const kunci = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(rahasia),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const hasil = await crypto.subtle.sign("HMAC", kunci, new TextEncoder().encode(isi));
  return Array.from(new Uint8Array(hasil))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Menghasilkan token sesi dengan format: timestamp_kedaluwarsa.tanda_tangan_hmac
export async function buatToken(): Promise<string> {
  const kedaluwarsa = String(Date.now() + UMUR_SESI * 1000);
  const tanda = await tandatangani(kedaluwarsa);
  return `${kedaluwarsa}.${tanda}`;
}

// Memvalidasi apakah token sesi masih berlaku dan tanda tangan HMAC valid
export async function tokenSah(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [kedaluwarsa, tanda] = token.split(".");
  if (!kedaluwarsa || !tanda) return false;
  if (!(Number(kedaluwarsa) > Date.now())) return false; // Sudah kedaluwarsa atau bukan angka
  const tandaDiharapkan = await tandatangani(kedaluwarsa);
  return tanda === tandaDiharapkan;
}

// Proteksi server-side: Dipanggil di awal halaman admin atau Server Action admin
export async function pastikanAdmin() {
  const toples = await cookies();
  const token = toples.get(NAMA_COOKIE)?.value;
  if (!(await tokenSah(token))) {
    redirect("/login");
  }
}
