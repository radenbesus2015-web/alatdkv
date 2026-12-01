"use client";

import { useState } from "react";
import { tolakPeminjaman, kembalikanAlat } from "@/app/admin/actions";

export function TombolTolakModal({ id, kode }: { id: number; kode: string }) {
  const [buka, setBuka] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setBuka(true)}
        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
      >
        Tolak
      </button>

      {buka && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">
              Tolak Pengajuan {kode}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Sesuai aturan laboratorium, penolakan wajib menyertakan alasan minimal 5 huruf.
            </p>
            <form action={tolakPeminjaman} className="mt-4 space-y-4">
              <input type="hidden" name="id" value={id} />
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Alasan Penolakan <span className="text-rose-500">*</span>
                </label>
                <textarea
                  name="alasan"
                  required
                  minLength={5}
                  rows={3}
                  placeholder="Contoh: Alat sedang dalam masa kalibrasi / perbaikan."
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBuka(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Konfirmasi Tolak
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export function TombolKembalikanModal({ id, kode }: { id: number; kode: string }) {
  const [buka, setBuka] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setBuka(true)}
        className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
      >
        Kembalikan
      </button>

      {buka && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">
              Catat Pengembalian {kode}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Tanggal kembali otomatis dicatat hari ini (WIB). Pastikan kondisi fisik alat diperiksa terlebih dahulu.
            </p>
            <form action={kembalikanAlat} className="mt-4 space-y-4">
              <input type="hidden" name="id" value={id} />
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Kondisi Alat Saat Kembali <span className="text-rose-500">*</span>
                </label>
                <select
                  name="kondisiKembali"
                  required
                  defaultValue="Baik / Lengkap"
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="Baik / Lengkap">Baik / Lengkap</option>
                  <option value="Perlu Cek / Bersihkan">Perlu Cek / Bersihkan</option>
                  <option value="Rusak Ringan / Ada Lecet">Rusak Ringan / Ada Lecet</option>
                  <option value="Komponen Kurang / Rusak Berat">Komponen Kurang / Rusak Berat</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBuka(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Simpan Pengembalian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
