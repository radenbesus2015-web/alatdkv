import Link from "next/link";
import type { Alat } from "@/lib/types";

export default function KartuAlat({ alat }: { alat: Alat }) {
  const stokTersedia = alat.stok_tersedia ?? alat.stok_total;
  const habis = stokTersedia <= 0;

  return (
    <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      {/* Gambar Alat / Placeholder Ilustrasi */}
      <div className="relative flex h-48 w-full items-center justify-center bg-slate-100 text-slate-400">
        {alat.gambar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={alat.gambar}
            alt={alat.nama}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-1">
            <svg
              className="h-12 w-12 text-slate-300"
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
            <span className="text-xs">Foto belum tersedia</span>
          </div>
        )}

        {/* Badge Kategori */}
        <span className="absolute left-3 top-3 rounded-full bg-slate-900/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {alat.kategori}
        </span>

        {/* Badge Kondisi */}
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-medium ${
            alat.kondisi === "Baik"
              ? "bg-emerald-100 text-emerald-800"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {alat.kondisi}
        </span>
      </div>

      {/* Konten & Informasi */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-bold text-slate-900">
          {alat.nama}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
          {alat.deskripsi || "Tidak ada deskripsi rinci untuk alat ini."}
        </p>

        {/* Ketersediaan Stok */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
          <div>
            <span className="text-slate-500">Tersedia: </span>
            <span
              className={`font-bold ${
                habis ? "text-rose-600" : "text-emerald-600"
              }`}
            >
              {stokTersedia} unit
            </span>
            <span className="text-slate-400"> / {alat.stok_total} total</span>
          </div>
        </div>

        {/* Tombol Aksi */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            href={`/alat/${alat.id}`}
            className="flex items-center justify-center rounded-lg border border-slate-300 px-3 py-1.5 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Detail
          </Link>
          <Link
            href={habis ? "#" : `/ajukan?alat=${alat.id}`}
            aria-disabled={habis}
            className={`flex items-center justify-center rounded-lg px-3 py-1.5 text-center text-xs font-semibold text-white ${
              habis
                ? "cursor-not-allowed bg-slate-300"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {habis ? "Penuh" : "Pinjam"}
          </Link>
        </div>
      </div>
    </div>
  );
}
