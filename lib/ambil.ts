import { supabase } from "@/lib/supabase";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Alat } from "@/lib/types";

// Mengambil daftar alat aktif untuk publik (dengan kalkulasi stok tersedia)
export async function ambilDaftarAlat(): Promise<Alat[]> {
  const [resAlat, resPinjaman] = await Promise.all([
    supabase
      .from("alat")
      .select("*")
      .eq("aktif", true)
      .order("id", { ascending: true }),
    supabaseAdmin
      .from("peminjaman_alat")
      .select("alat_id")
      .eq("status", "DIPINJAM"),
  ]);

  if (resAlat.error) {
    throw new Error("Gagal mengambil data alat: " + resAlat.error.message);
  }

  const daftarAlat = resAlat.data;
  const pinjamanAktif = resPinjaman.data;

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

  const [resAlat, resCount] = await Promise.all([
    supabase.from("alat").select("*").eq("id", id).maybeSingle(),
    supabaseAdmin
      .from("peminjaman_alat")
      .select("*", { count: "exact", head: true })
      .eq("alat_id", id)
      .eq("status", "DIPINJAM"),
  ]);

  if (resAlat.error || !resAlat.data) return null;

  const data = resAlat.data;
  const dipinjam = resCount.count || 0;
  return {
    ...data,
    unit_dipinjam: dipinjam,
    stok_tersedia: Math.max(0, data.stok_total - dipinjam),
  };
}
