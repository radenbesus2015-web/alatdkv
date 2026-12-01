import Link from "next/link";
import { ambilDaftarAlat } from "@/lib/ambil";
import KartuAlat from "@/components/KartuAlat";

export const instant = false;

export default async function Beranda() {
  const semuaAlat = await ambilDaftarAlat().catch(() => []);

  // Statistik Ringkas Laboratorium
  const totalAlat = semuaAlat.length;
  const totalUnit = semuaAlat.reduce((sum, a) => sum + a.stok_total, 0);
  const totalTersedia = semuaAlat.reduce((sum, a) => sum + (a.stok_tersedia ?? a.stok_total), 0);
  const totalDipinjam = semuaAlat.reduce((sum, a) => sum + (a.unit_dipinjam ?? 0), 0);

  // Ambil 3 alat unggulan untuk ditampilkan di beranda
  const unggulan = semuaAlat.slice(0, 3);

  return (
    <div className="space-y-10 py-4">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 px-6 py-12 text-white shadow-lg sm:px-12 sm:py-16">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-block rounded-full bg-blue-500/30 px-3 py-1 text-xs font-semibold tracking-wide text-blue-200 backdrop-blur-sm">
            Laboratorium DKV
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
            Peminjaman Alat Praktikum Lebih Praktis
          </h1>
          <p className="mt-3 text-sm text-blue-100 sm:text-base">
            Eksplorasi kamera, tata cahaya, audio, hingga drawing tablet untuk menunjang karya desain dan sinematografimu.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/alat"
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-blue-900 shadow hover:bg-blue-50"
            >
              Lihat Katalog Alat
            </Link>
            <Link
              href="/ajukan"
              className="rounded-lg border border-blue-300/40 bg-blue-950/40 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-blue-900/60"
            >
              Ajukan Pinjam
            </Link>
            <Link
              href="/cek"
              className="rounded-lg border border-transparent px-5 py-2.5 text-sm font-semibold text-blue-200 hover:text-white"
            >
              Cek Status &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Statistics Bar */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Jenis Alat</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{totalAlat}</p>
          <p className="mt-1 text-[11px] text-slate-400">Peralatan aktif lab</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Unit</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{totalUnit}</p>
          <p className="mt-1 text-[11px] text-slate-400">Inventaris terdaftar</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Unit Tersedia</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{totalTersedia}</p>
          <p className="mt-1 text-[11px] text-emerald-600/80">Siap dipinjam hari ini</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Sedang Dipinjam</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{totalDipinjam}</p>
          <p className="mt-1 text-[11px] text-amber-600/80">Dalam penggunaan siswa</p>
        </div>
      </section>

      {/* Peralatan Unggulan */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Alat Praktikum Pilihan</h2>
            <p className="text-xs text-slate-500">Peralatan utama yang sering dipakai dalam produksi</p>
          </div>
          <Link href="/alat" className="text-xs font-semibold text-blue-600 hover:underline">
            Semua alat &rarr;
          </Link>
        </div>

        {semuaAlat.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada peralatan yang dimuat. Pastikan database Supabase sudah terhubung.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {unggulan.map((alat) => (
              <KartuAlat key={alat.id} alat={alat} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
