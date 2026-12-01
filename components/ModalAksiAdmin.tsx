"use client";

import { useState } from "react";
import {
  setujuiPeminjaman,
  tandaiDipinjam,
  tolakPeminjaman,
  kembalikanAlat,
} from "@/app/admin/actions";
import type { PeminjamanAlat } from "@/lib/types";

export default function ModalAksiAdmin({ pinjam }: { pinjam: PeminjamanAlat }) {
  const [bukaTolak, setBukaTolak] = useState(false);
  const [bukaKembali, setBukaKembali] = useState(false);
  const [alasan, setAlasan] = useState("");
  const [kondisi, setKondisi] = useState("Baik, lengkap seperti semula");

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {/* 1. Status MENUNGGU: Pilihan Setujui atau Tolak */}
      {pinjam.status === "MENUNGGU" && (
        <>
          <form action={setujuiPeminjaman}>
            <input type="hidden" name="id" value={pinjam.id} />
            <button
              type="submit"
              className="rounded bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Setujui
            </button>
          </form>

          <button
            type="button"
            onClick={() => setBukaTolak(true)}
            className="rounded border border-rose-300 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
          >
            Tolak
          </button>
        </>
      )}

      {/* 2. Status DISETUJUI: Tandai Diambil Siswa (DIPINJAM) */}
      {pinjam.status === "DISETUJUI" && (
        <form action={tandaiDipinjam}>
          <input type="hidden" name="id" value={pinjam.id} />
          <button
            type="submit"
            className="rounded bg-purple-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-purple-700"
          >
            Serahkan Alat
          </button>
        </form>
      )}

      {/* 3. Status DIPINJAM: Catat Pengembalian Alat */}
      {pinjam.status === "DIPINJAM" && (
        <button
          type="button"
          onClick={() => setBukaKembali(true)}
          className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          Kembalikan
        </button>
      )}

      {/* Selesai / Ditutup */}
      {(pinjam.status === "KEMBALI" || pinjam.status === "DITOLAK") && (
        <span className="text-xs text-slate-400">Selesai</span>
      )}

      {/* MODAL 1: Dialog Penolakan (Wajib alasan min 5 karakter) */}
      {bukaTolak && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <h3 className="text-sm font-bold text-slate-900">
              Tolak Peminjaman: {pinjam.kode_pinjam}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Alasan penolakan wajib diisi minimal 5 huruf (kriteria penilaian).
            </p>

            <form action={tolakPeminjaman} className="mt-4">
              <input type="hidden" name="id" value={pinjam.id} />
              <textarea
                name="alasan"
                rows={3}
                required
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
                placeholder="Tuliskan alasan penolakan, misalnya: Alat sedang dalam jadwal perawatan lab."
                className="w-full rounded-lg border border-slate-300 p-2.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
              {alasan.trim().length > 0 && alasan.trim().length < 5 && (
                <p className="mt-1 text-[11px] text-rose-600">
                  Kurang {5 - alasan.trim().length} huruf lagi (min. 5 huruf).
                </p>
              )}

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBukaTolak(false)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={alasan.trim().length < 5}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  Tolak Peminjaman
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Dialog Pengembalian (Catat kondisi fisik alat & tgl kembali WIB) */}
      {bukaKembali && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <h3 className="text-sm font-bold text-slate-900">
              Pengembalian Alat: {pinjam.kode_pinjam}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Catat kondisi alat saat diterima kembali oleh petugas lab hari ini (WIB).
            </p>

            <form action={kembalikanAlat} className="mt-4 space-y-3">
              <input type="hidden" name="id" value={pinjam.id} />
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Kondisi Alat Saat Kembali:
                </label>
                <input
                  type="text"
                  name="kondisiKembali"
                  required
                  value={kondisi}
                  onChange={(e) => setKondisi(e.target.value)}
                  placeholder="Contoh: Baik, lensa bersih, kabel lengkap"
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBukaKembali(false)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Simpan Pengembalian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
