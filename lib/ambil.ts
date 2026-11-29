import { supabase } from "@/lib/supabase";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Alat } from "@/lib/types";

// Mengambil daftar alat aktif untuk publik (dengan kalkulasi stok tersedia)
export async function ambilDaftarAlat(): Promise<Alat[]> {
  const { data: daftarAlat, error } = await supabase
    .from("alat")
    .select("*")
    .eq("aktif", true)
    .order("id", { ascending: true });

  if (error) {
    throw new Error("Gagal mengambil data alat: " + error.message);
  }

  // Hitung jumlah unit yang sedang dalam status 'DIPINJAM'
  const { data: pinjamanAktif } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("alat_id")
    .eq("status", "DIPINJAM");

  const jumlahDipinjam: Record<number, number> = {};
  if (pinjamanAktif) {
    for (const p of pinjamanAktif) {
      jumlahDipinjam[p.alat_id] = (jumlahDipinjam[p.alat_id] || 0) + 1;
    }
  }

  return (daftarAlat || []).map((a) => {
    const dipinjam = jumlahDipinjam[a.id] || 0;
    const tersedia = Math.max(0, a.stok_total - dipinjam);
    return {
      ...a,
      unit_dipinjam: dipinjam,
      stok_tersedia: tersedia,
    };
  });
}

// Mengambil detail satu alat berdasarkan ID
export async function ambilAlatById(id: number): Promise<Alat | null> {
  if (!Number.isInteger(id)) return null;

  const { data, error } = await supabase
    .from("alat")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;

  // Hitung unit yang sedang dipinjam
  const { count } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("*", { count: "exact", head: true })
    .eq("alat_id", id)
    .eq("status", "DIPINJAM");

  const dipinjam = count || 0;
  return {
    ...data,
    unit_dipinjam: dipinjam,
    stok_tersedia: Math.max(0, data.stok_total - dipinjam),
  };
}
