import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ambilAlatById } from "@/lib/ambil";

export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/alat/[id]">): Promise<Metadata> {
  const { id } = await params;
  const alat = await ambilAlatById(Number(id));
  return {
    title: alat ? `${alat.nama} · AlatDKV` : "Alat Tidak Ditemukan",
  };
}

export default async function HalamanDetailAlat({
  params,
}: PageProps<"/alat/[id]">) {
  const { id } = await params;
  const alatId = Number(id);

  if (!Number.isInteger(alatId)) {
    notFound();
  }

  const alat = await ambilAlatById(alatId);
  if (!alat) {
    notFound();
  }

  const stokTersedia = alat.stok_tersedia ?? alat.stok_total;
  const habis = stokTersedia <= 0;

  return (
    <div className="py-4">
      {/* Breadcrumb Navigasi */}
      <nav className="mb-6 flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-blue-600">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/alat" className="hover:text-blue-600">
          Katalog Alat
        </Link>
        <span>/</span>
        <span className="font-medium text-slate-800">{alat.nama}</span>
      </nav>

      {/* Konten Utama Detail Alat */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-2">
          {/* Sisi Kiri: Gambar Visual Alat */}
          <div className="flex flex-col items-center justify-center overflow-hidden rounded-xl bg-slate-100 p-4">
            {alat.gambar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={alat.gambar}
                alt={alat.nama}
                className="max-h-80 w-auto rounded-lg object-contain"
              />
            ) : (
              <div className="flex h-64 flex-col items-center justify-center text-slate-400">
                <svg
                  className="h-16 w-16 text-slate-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span className="mt-2 text-xs">Foto alat belum tersedia</span>
              </div>
            )}
          </div>

          {/* Sisi Kanan: Spesifikasi & Status Ketersediaan */}
          <div className="flex flex-col justify-between">
            <div>
              {/* Badges Kategori & Kondisi */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {alat.kategori}
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    alat.kondisi === "Baik"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  Kondisi: {alat.kondisi}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {alat.nama}
              </h1>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Deskripsi
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {alat.deskripsi || "Tidak ada deskripsi rinci untuk alat ini."}
                </p>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Spesifikasi Teknis
                </h3>
                <p className="mt-1 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                  {alat.spesifikasi || "Spesifikasi umum standar laboratorium."}
                </p>
              </div>

              {/* Status Ketersediaan Real-Time */}
              <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Stok Inventaris Total:</span>
                  <span className="font-semibold text-slate-800">{alat.stok_total} unit</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-slate-600">Sedang Dipinjam Siswa:</span>
                  <span className="font-semibold text-amber-600">{alat.unit_dipinjam ?? 0} unit</span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-slate-200/60 pt-2 text-sm">
                  <span className="font-medium text-slate-700">Unit Siap Pakai:</span>
                  <span
                    className={`text-base font-bold ${
                      habis ? "text-rose-600" : "text-emerald-600"
                    }`}
                  >
                    {stokTersedia} unit
                  </span>
                </div>
              </div>
            </div>

            {/* Tombol CTA Pinjam */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href={habis ? "#" : `/ajukan?alat=${alat.id}`}
                aria-disabled={habis}
                className={`flex-1 rounded-xl px-5 py-3 text-center text-sm font-semibold text-white shadow-sm transition ${
                  habis
                    ? "cursor-not-allowed bg-slate-300"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {habis ? "Stok Sedang Habis" : "Ajukan Pinjam Alat Ini"}
              </Link>
              <Link
                href="/alat"
                className="rounded-xl border border-slate-300 px-5 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Kembali ke Katalog
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
