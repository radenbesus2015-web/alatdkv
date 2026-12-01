import type { Metadata } from "next";
import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { PeminjamanAlat } from "@/lib/types";

export const instant = false;

export const metadata: Metadata = {
  title: "Cek Status Peminjaman",
  description: "Cek status pengajuan peminjaman alat laboratorium DKV menggunakan kode pinjam, email, atau nomor identitas.",
};

export default async function HalamanCekStatus({
  searchParams,
}: PageProps<"/cek">) {
  const { q } = await searchParams;
  const kataKunci = typeof q === "string" ? q.trim() : "";

  let hasilPeminjaman: PeminjamanAlat[] = [];
  let pesanStatus = "";

  if (kataKunci) {
    // Ambil data peminjaman via supabaseAdmin (server-side aman)
    // Saring berdasarkan kode_pinjam, email_peminjam, atau nomor_identitas
    const { data, error } = await supabaseAdmin
      .from("peminjaman_alat")
      .select("*, alat:alat_id(*)")
      .or(
        `kode_pinjam.ilike.%${kataKunci}%,email_peminjam.ilike.%${kataKunci}%,nomor_identitas.ilike.%${kataKunci}%`
      )
      .order("id", { ascending: false });

    if (error) {
      pesanStatus = "Gagal mencari data peminjaman: " + error.message;
    } else {
      hasilPeminjaman = (data || []) as unknown as PeminjamanAlat[];
    }
  }

  // Helper tampilan badge status
  function getBadgeStatus(status: string) {
    switch (status) {
      case "MENUNGGU":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "DISETUJUI":
        return "bg-blue-50 text-blue-800 border-blue-200";
      case "DIPINJAM":
        return "bg-purple-50 text-purple-800 border-purple-200";
      case "KEMBALI":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "DITOLAK":
        return "bg-rose-50 text-rose-800 border-rose-200";
      default:
        return "bg-slate-50 text-slate-800 border-slate-200";
    }
  }

  return (
    <div className="mx-auto max-w-3xl py-4">
      {/* Header Halaman */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Cek Status Peminjaman
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Masukkan kode pinjam (contoh: DKV-20261130-XXXX), alamat email, atau nomor identitas (NIS/NIM).
        </p>
      </div>

      {/* Formulir Pencarian */}
      <form action="/cek" method="GET" className="mb-8">
        <div className="flex gap-2">
          <input
            type="text"
            name="q"
            defaultValue={kataKunci}
            placeholder="Ketik kode peminjaman / email / NIS / NIM..."
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            Lacak
          </button>
        </div>
      </form>

      {/* Hasil Pelacakan */}
      {pesanStatus && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {pesanStatus}
        </div>
      )}

      {kataKunci && hasilPeminjaman.length === 0 && !pesanStatus ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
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
            Data peminjaman tidak ditemukan
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Pastikan kode peminjaman, email, atau nomor identitas yang dimasukkan sudah benar.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {hasilPeminjaman.map((p) => (
            <div
              key={p.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="font-mono text-xs font-semibold text-slate-400">
                    KODE PINJAM:
                  </span>
                  <p className="font-mono text-base font-bold text-blue-700">
                    {p.kode_pinjam}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold tracking-wide ${getBadgeStatus(
                    p.status
                  )}`}
                >
                  {p.status}
                </span>
              </div>

              <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-slate-400">Alat Laboratorium:</span>
                  <p className="font-semibold text-slate-800 text-sm">
                    {p.alat?.nama ?? "Alat DKV"}
                  </p>
                  <p className="text-slate-500">{p.alat?.kategori}</p>
                </div>
                <div>
                  <span className="text-slate-400">Nama Peminjam:</span>
                  <p className="font-semibold text-slate-800">
                    {p.nama_peminjam} ({p.nomor_identitas})
                  </p>
                  <p className="text-slate-500">{p.email_peminjam}</p>
                </div>
                <div>
                  <span className="text-slate-400">Jadwal Pinjam:</span>
                  <p className="font-semibold text-slate-800">
                    {p.tanggal_mulai} s/d {p.tanggal_selesai}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Keperluan:</span>
                  <p className="text-slate-700">{p.keperluan}</p>
                </div>
              </div>

              {/* Info Tambahan Jika Ditolak atau Sudah Dikembalikan */}
              {p.status === "DITOLAK" && p.alasan_penolakan && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <span className="font-bold">Alasan Penolakan: </span>
                  {p.alasan_penolakan}
                </div>
              )}

              {p.status === "KEMBALI" && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                  <p>
                    <span className="font-bold">Tanggal Dikembalikan: </span>
                    {p.tanggal_kembali ?? "-"}
                  </p>
                  <p className="mt-1">
                    <span className="font-bold">Kondisi Alat Saat Kembali: </span>
                    {p.kondisi_kembali ?? "-"}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!kataKunci && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          <p>Ketikkan kode atau email Anda di atas untuk melihat status verifikasi peminjaman.</p>
          <div className="mt-4">
            <Link href="/alat" className="text-xs font-semibold text-blue-600 hover:underline">
              Belum pinjam alat? Lihat katalog &rarr;
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
