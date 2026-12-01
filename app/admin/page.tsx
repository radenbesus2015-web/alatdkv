import type { Metadata } from "next";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { PeminjamanAlat } from "@/lib/types";
import ModalAksiAdmin from "@/components/ModalAksiAdmin";

export const metadata: Metadata = {
  title: "Kelola Peminjaman",
};

const DAFTAR_STATUS = ["SEMUA", "MENUNGGU", "DISETUJUI", "DIPINJAM", "KEMBALI", "DITOLAK"];

function badgeStatus(status: string) {
  switch (status) {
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

export default async function HalamanAdminPeminjaman({
  searchParams,
}: PageProps<"/admin">) {
  const { status, info, galat } = await searchParams;
  const filterStatus = typeof status === "string" ? status : "SEMUA";

  let query = supabaseAdmin
    .from("peminjaman_alat")
    .select("*, alat:alat_id(id, nama, kategori)")
    .order("id", { ascending: false });

  if (filterStatus !== "SEMUA") {
    query = query.eq("status", filterStatus);
  }

  const { data, error } = await query;
  const daftarPinjaman = (data || []) as unknown as PeminjamanAlat[];

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Kelola Peminjaman Alat
          </h1>
          <p className="text-xs text-slate-500">
            Verifikasi pengajuan, serahkan unit, dan catat pengembalian alat lab DKV.
          </p>
        </div>
      </div>

      {typeof info === "string" && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {info}
        </div>
      )}
      {typeof galat === "string" && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
          {galat}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
          Gagal memuat data: {error.message}
        </div>
      )}

      {/* Filter Status */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {DAFTAR_STATUS.map((st) => {
          const aktif = filterStatus === st;
          return (
            <a
              key={st}
              href={st === "SEMUA" ? "/admin" : `/admin?status=${st}`}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                aktif
                  ? "bg-blue-600 text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {st}
            </a>
          );
        })}
      </div>

      {/* Tabel Peminjaman */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-3 font-semibold">Kode</th>
              <th className="p-3 font-semibold">Peminjam</th>
              <th className="p-3 font-semibold">Alat</th>
              <th className="p-3 font-semibold">Jadwal</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3 font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {daftarPinjaman.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">
                  Belum ada data peminjaman pada filter ini.
                </td>
              </tr>
            ) : (
              daftarPinjaman.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="p-3 font-mono font-semibold text-blue-700">
                    {p.kode_pinjam}
                  </td>
                  <td className="p-3">
                    <p className="font-semibold text-slate-900">{p.nama_peminjam}</p>
                    <p className="text-[11px] text-slate-500">
                      {p.nomor_identitas} · {p.kontak_wa}
                    </p>
                  </td>
                  <td className="p-3">
                    <p className="font-medium text-slate-800">
                      {p.alat?.nama ?? `Alat #${p.alat_id}`}
                    </p>
                    <p className="text-[11px] text-slate-500 line-clamp-1">
                      {p.keperluan}
                    </p>
                  </td>
                  <td className="p-3 text-slate-600">
                    {p.tanggal_mulai} s/d {p.tanggal_selesai}
                    {p.tanggal_kembali && (
                      <p className="text-[11px] text-emerald-700">
                        Kembali: {p.tanggal_kembali} ({p.kondisi_kembali})
                      </p>
                    )}
                    {p.alasan_penolakan && (
                      <p className="text-[11px] text-rose-600">
                        Tolak: {p.alasan_penolakan}
                      </p>
                    )}
                  </td>
                  <td className="p-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeStatus(
                        p.status
                      )}`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <ModalAksiAdmin pinjam={p} />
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
