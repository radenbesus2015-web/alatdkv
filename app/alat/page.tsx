import type { Metadata } from "next";
import { ambilDaftarAlat } from "@/lib/ambil";
import KartuAlat from "@/components/KartuAlat";
import KontrolKatalog from "@/components/KontrolKatalog";

export const instant = false;

export const metadata: Metadata = {
  title: "Katalog Peralatan",
  description: "Daftar inventaris alat laboratorium Desain Komunikasi Visual",
};

export default async function HalamanKatalog({
  searchParams,
}: PageProps<"/alat">) {
  const { q, kategori, tersedia } = await searchParams;

  const kataKunci = typeof q === "string" ? q.toLowerCase() : "";
  const filterKategori = typeof kategori === "string" ? kategori : "Semua";
  const hanyaTersedia = tersedia === "1";

  const semuaAlat = await ambilDaftarAlat().catch(() => []);

  // Ekstrak daftar unik kategori untuk tombol filter
  const daftarKategori = ["Semua", ...new Set(semuaAlat.map((a) => a.kategori))];

  // Saring alat berdasarkan pencarian, kategori, dan ketersediaan
  const alatDisaring = semuaAlat.filter((a) => {
    const cocokNama =
      !kataKunci ||
      a.nama.toLowerCase().includes(kataKunci) ||
      a.spesifikasi.toLowerCase().includes(kataKunci) ||
      a.deskripsi.toLowerCase().includes(kataKunci);

    const cocokKategori =
      filterKategori === "Semua" || a.kategori === filterKategori;

    const stok = a.stok_tersedia ?? a.stok_total;
    const cocokTersedia = !hanyaTersedia || stok > 0;

    return cocokNama && cocokKategori && cocokTersedia;
  });

  return (
    <div className="py-2">
      {/* Header Halaman */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Katalog Alat Laboratorium
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Pilih dan periksa ketersediaan alat praktikum DKV sebelum mengajukan peminjaman.
        </p>
      </div>

      {/* Kontrol Filter & Pencarian */}
      <KontrolKatalog
        daftarKategori={daftarKategori}
        kategoriAktif={filterKategori}
        pencarianAwal={kataKunci}
        hanyaTersediaAwal={hanyaTersedia}
      />

      {/* Status Ringkasan Hasil Filter */}
      <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
        <span>Menampilkan {alatDisaring.length} dari total {semuaAlat.length} alat</span>
        {hanyaTersedia && (
          <span className="font-medium text-emerald-600">
            • Mode hanya menampilkan unit siap pakai
          </span>
        )}
      </div>

      {/* Grid Kartu Alat */}
      {alatDisaring.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <svg
            className="mx-auto h-12 w-12 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-semibold text-slate-900">
            Tidak ada alat ditemukan
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Coba ubah kata kunci pencarian atau bersihkan filter kategori.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {alatDisaring.map((alat) => (
            <KartuAlat key={alat.id} alat={alat} />
          ))}
        </div>
      )}
    </div>
  );
}
