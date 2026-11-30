"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

export default function KontrolKatalog({
  daftarKategori,
  kategoriAktif,
  pencarianAwal,
  hanyaTersediaAwal,
}: {
  daftarKategori: string[];
  kategoriAktif: string;
  pencarianAwal: string;
  hanyaTersediaAwal: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function perbaruiURL(parameterBaru: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());

    for (const [kunci, nilai] of Object.entries(parameterBaru)) {
      if (nilai === null || nilai === "" || (kunci === "kategori" && nilai === "Semua")) {
        params.delete(kunci);
      } else {
        params.set(kunci, nilai);
      }
    }

    startTransition(() => {
      router.push(`/alat?${params.toString()}`);
    });
  }

  return (
    <div className="mb-6 space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      {/* Kolom Pencarian & Toggle Stok Tersedia */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <input
            type="text"
            defaultValue={pencarianAwal}
            placeholder="Cari nama atau spesifikasi alat..."
            onChange={(e) => perbaruiURL({ q: e.target.value.trim() })}
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-4 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <svg
            className="absolute left-3 top-2.5 h-4 w-4 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* Checkbox Hanya Tampilkan yang Tersedia */}
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
          <input
            type="checkbox"
            defaultChecked={hanyaTersediaAwal}
            onChange={(e) =>
              perbaruiURL({ tersedia: e.target.checked ? "1" : null })
            }
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          Hanya unit tersedia
        </label>
      </div>

      {/* Pill Filter Kategori */}
      <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
        <span className="mr-2 text-xs font-semibold text-slate-500">
          Kategori:
        </span>
        {daftarKategori.map((kat) => {
          const aktif =
            (kat === "Semua" && (!kategoriAktif || kategoriAktif === "Semua")) ||
            kat === kategoriAktif;
          return (
            <button
              key={kat}
              type="button"
              onClick={() => perbaruiURL({ kategori: kat === "Semua" ? null : kat })}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                aktif
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {kat}
            </button>
          );
        })}

        {isPending && (
          <span className="ml-auto text-xs text-slate-400 animate-pulse">
            Menyaring...
          </span>
        )}
      </div>
    </div>
  );
}
