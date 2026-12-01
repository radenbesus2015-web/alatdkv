import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { PeminjamanAlat } from "@/lib/types";
import { setujuiPeminjaman, tandaiDipinjam } from "@/app/admin/actions";
import { TombolTolakModal, TombolKembalikanModal } from "@/components/ModalAksiAdmin";

export const instant = false;

export default async function DashboardAdmin({
  searchParams,
}: PageProps<"/admin">) {
  const { info, galat, status } = await searchParams;
  const filterStatus = typeof status === "string" ? status : "SEMUA";

  const { data: semuaData } = await supabaseAdmin
    .from("peminjaman_alat")
    .select("*, alat:alat_id(nama, kategori)")
    .order("id", { ascending: false });

  const semuaPeminjaman = (semuaData || []) as unknown as PeminjamanAlat[];
  const dataDitampilkan =
    filterStatus === "SEMUA"
      ? semuaPeminjaman
      : semuaPeminjaman.filter((p) => p.status === filterStatus);

  function getBadgeStyle(st: string) {
    switch (st) {
      case "MENUNGGU":
        return "bg-amber-100 text-amber-800";
      case "DISETUJUI":
        return "bg-blue-100 text-blue-800";
      case "DIPINJAM":
        return "bg-purple-100 text-purple-800";
      case "KEMBALI":
        return "bg-emerald-100 text-emerald-800";
      case "DITOLAK":
        return "bg-rose-100 text-rose-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  }

  return (
    <div className="space-y-5">
      {/* Header & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Kelola Peminjaman Alat
          </h1>
          <p className="text-xs text-slate-500">
            Verifikasi pengajuan peminjaman, penyerahan alat, dan pencatatan pengembalian.
          </p>
        </div>

        {/* Tab Filter Status */}
        <div className="flex flex-wrap gap-1.5">
          {["SEMUA", "MENUNGGU", "DISETUJUI", "DIPINJAM", "KEMBALI", "DITOLAK"].map(
            (tab) => (
              <Link
                key={tab}
                href={tab === "SEMUA" ? "/admin" : `/admin?status=${tab}`}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  filterStatus === tab
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {tab}
              </Link>
            )
          )}
        </div>
      </div>

      {/* Notifikasi Feedback */}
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

      {/* Tabel Daftar Peminjaman */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3">Kode & Tanggal</th>
              <th className="px-4 py-3">Peminjam</th>
              <th className="px-4 py-3">Alat</th>
              <th className="px-4 py-3">Jadwal</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi Petugas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {dataDitampilkan.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Tidak ada data peminjaman untuk kategori ini.
                </td>
              </tr>
            ) : (
              dataDitampilkan.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <span className="font-mono font-bold text-blue-700">
                      {p.kode_pinjam}
                    </span>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {new Date(p.dibuat_pada).toLocaleDateString("id-ID")}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">
                      {p.nama_peminjam}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {p.nomor_identitas} · {p.kontak_wa}
                    </div>
                    <div className="mt-0.5 text-[11px] italic text-slate-400">
                      &quot;{p.keperluan}&quot;
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-800">
                      {p.alat?.nama ?? "Alat"}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {p.alat?.kategori}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800">
                      {p.tanggal_mulai}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      s/d {p.tanggal_selesai}
                    </div>
                    {p.tanggal_kembali && (
                      <div className="mt-1 text-[11px] font-medium text-emerald-700">
                        Kembali: {p.tanggal_kembali}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getBadgeStyle(
                        p.status
                      )}`}
                    >
                      {p.status}
                    </span>
                    {p.alasan_penolakan && (
                      <div className="mt-1 max-w-[160px] text-[10px] text-rose-600">
                        Alasan: {p.alasan_penolakan}
                      </div>
                    )}
                    {p.kondisi_kembali && (
                      <div className="mt-1 max-w-[160px] text-[10px] text-emerald-700">
                        Kondisi: {p.kondisi_kembali}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {p.status === "MENUNGGU" && (
                        <>
                          <form action={setujuiPeminjaman}>
                            <input type="hidden" name="id" value={p.id} />
                            <button
                              type="submit"
                              className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                              Setujui
                            </button>
                          </form>
                          <TombolTolakModal id={p.id} kode={p.kode_pinjam} />
                        </>
                      )}

                      {p.status === "DISETUJUI" && (
                        <>
                          <form action={tandaiDipinjam}>
                            <input type="hidden" name="id" value={p.id} />
                            <button
                              type="submit"
                              className="rounded-lg bg-purple-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-purple-700"
                            >
                              Serahkan Alat
                            </button>
                          </form>
                          <TombolTolakModal id={p.id} kode={p.kode_pinjam} />
                        </>
                      )}

                      {p.status === "DIPINJAM" && (
                        <TombolKembalikanModal id={p.id} kode={p.kode_pinjam} />
                      )}

                      {(p.status === "KEMBALI" || p.status === "DITOLAK") && (
                        <span className="text-[11px] text-slate-400">Selesai</span>
                      )}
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
