import type { Metadata } from "next";
import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Alat } from "@/lib/types";
import { hapusAlat } from "@/app/admin/alat/actions";

export const instant = false;

export const metadata: Metadata = {
  title: "Inventaris Alat",
};

export default async function HalamanInventarisAlat({
  searchParams,
}: PageProps<"/admin/alat">) {
  const { info, galat } = await searchParams;

  const { data } = await supabaseAdmin
    .from("alat")
    .select("*")
    .order("id", { ascending: true });

  const daftarAlat = (data || []) as Alat[];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Inventaris Alat Lab DKV
          </h1>
          <p className="text-xs text-slate-500">
            Kelola daftar peralatan, stok unit, kondisi, dan status keaktifan tampil di katalog publik.
          </p>
        </div>
        <Link
          href="/admin/alat/baru"
          className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          + Tambah Alat Baru
        </Link>
      </div>

      {/* Notifikasi */}
      {typeof info === "string" && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800">
          ✓ {info}
        </div>
      )}
      {typeof galat === "string" && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-800">
          ⚠ {galat}
        </div>
      )}

      {/* Tabel Alat */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Nama Alat & Kategori</th>
              <th className="px-4 py-3">Stok Total</th>
              <th className="px-4 py-3">Kondisi</th>
              <th className="px-4 py-3">Status Publik</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {daftarAlat.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Belum ada data alat.
                </td>
              </tr>
            ) : (
              daftarAlat.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-mono text-slate-400">#{a.id}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{a.nama}</div>
                    <div className="text-[11px] text-slate-500">{a.kategori}</div>
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-800">
                    {a.stok_total} unit
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        a.kondisi === "Baik"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {a.kondisi}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {a.aktif ? (
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                        Aktif
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
                        Nonaktif
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/alat/${a.id}/ubah`}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Ubah
                      </Link>
                      <form action={hapusAlat}>
                        <input type="hidden" name="id" value={a.id} />
                        <button
                          type="submit"
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Hapus
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
