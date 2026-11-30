"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ajukanPeminjaman, type HasilPengajuan } from "@/app/ajukan/actions";
import type { Alat } from "@/lib/types";
import { isWeekend, hitungSelisihHari } from "@/lib/aturan-pinjam";

export default function FormAjukan({
  daftarAlat,
  alatTerpilihId,
  hariIniWIB,
}: {
  daftarAlat: Alat[];
  alatTerpilihId?: number;
  hariIniWIB: string;
}) {
  const awal: HasilPengajuan = {
    berhasil: false,
    pesan: "",
    galat: {},
    isian: {
      alatId: alatTerpilihId ? String(alatTerpilihId) : "",
      namaPeminjam: "",
      emailPeminjam: "",
      nomorIdentitas: "",
      kontakWa: "",
      keperluan: "",
      tanggalMulai: hariIniWIB,
      tanggalSelesai: hariIniWIB,
    },
  };

  const [hasil, kirim, sedangKirim] = useActionState(ajukanPeminjaman, awal);
  const [alatId, setAlatId] = useState(awal.isian.alatId);
  const [tglMulai, setTglMulai] = useState(awal.isian.tanggalMulai);
  const [tglSelesai, setTglSelesai] = useState(awal.isian.tanggalSelesai);

  const alatDipilih = daftarAlat.find((a) => String(a.id) === alatId);
  const stokHabis = alatDipilih ? (alatDipilih.stok_tersedia ?? 0) <= 0 : false;

  // Peringatan interaktif sisi klien
  const mulaiWeekend = isWeekend(tglMulai);
  const selesaiWeekend = isWeekend(tglSelesai);
  const durasiHari = hitungSelisihHari(tglMulai, tglSelesai);
  const durasiLebih = durasiHari > 2;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      {/* Pesan Sukses Bersama Kode Pinjam */}
      {hasil.berhasil && hasil.kodePinjam ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h3 className="mt-3 text-lg font-bold text-emerald-900">
            Pengajuan Berhasil Terkirim!
          </h3>
          <p className="mt-1 text-sm text-emerald-700">
            Simpan atau catat kode peminjaman berikut untuk memeriksa status verifikasi oleh petugas lab:
          </p>
          <div className="my-4 inline-block rounded-lg border border-dashed border-emerald-400 bg-white px-5 py-3 font-mono text-xl font-bold tracking-wider text-emerald-800">
            {hasil.kodePinjam}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href={`/cek?q=${hasil.kodePinjam}`}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Cek Status Sekarang
            </Link>
            <Link
              href="/alat"
              className="rounded-lg border border-emerald-300 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100/50"
            >
              Kembali ke Katalog
            </Link>
          </div>
        </div>
      ) : (
        <form action={kirim} className="space-y-5">
          {/* Notifikasi Global Error */}
          {hasil.pesan && !hasil.berhasil && (
            <div className="rounded-lg bg-rose-50 p-3.5 text-sm text-rose-700 border border-rose-200">
              {hasil.pesan}
            </div>
          )}

          {/* 1. Pemilihan Alat */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Pilih Alat Praktikum <span className="text-rose-500">*</span>
            </label>
            <select
              name="alatId"
              value={alatId}
              onChange={(e) => setAlatId(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">-- Pilih Alat Laboratorium --</option>
              {daftarAlat.map((a) => (
                <option
                  key={a.id}
                  value={a.id}
                  disabled={(a.stok_tersedia ?? 0) <= 0}
                >
                  {a.nama} ({a.kategori}) — Sisa: {a.stok_tersedia ?? a.stok_total} unit
                  {(a.stok_tersedia ?? 0) <= 0 ? " [STOK HABIS]" : ""}
                </option>
              ))}
            </select>
            {hasil.galat.alatId && (
              <p className="mt-1 text-xs text-rose-600">{hasil.galat.alatId}</p>
            )}
            {stokHabis && (
              <p className="mt-1 text-xs text-rose-600 font-medium">
                Peringatan: Alat ini sedang habis dipinjam. Silakan pilih alat lain.
              </p>
            )}
          </div>

          {/* 2. Nama & Identitas */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Nama Lengkap Peminjam <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="namaPeminjam"
                defaultValue={hasil.isian.namaPeminjam}
                placeholder="Contoh: Budi Santoso"
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {hasil.galat.namaPeminjam && (
                <p className="mt-1 text-xs text-rose-600">{hasil.galat.namaPeminjam}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Nomor Identitas (NIS / NIM / NIP) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="nomorIdentitas"
                defaultValue={hasil.isian.nomorIdentitas}
                placeholder="Contoh: 20261102"
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {hasil.galat.nomorIdentitas && (
                <p className="mt-1 text-xs text-rose-600">{hasil.galat.nomorIdentitas}</p>
              )}
            </div>
          </div>

          {/* 3. Email & WhatsApp */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Alamat Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                name="emailPeminjam"
                defaultValue={hasil.isian.emailPeminjam}
                placeholder="contoh@sekolah.sch.id"
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {hasil.galat.emailPeminjam && (
                <p className="mt-1 text-xs text-rose-600">{hasil.galat.emailPeminjam}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Nomor WhatsApp Aktif <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                name="kontakWa"
                defaultValue={hasil.isian.kontakWa}
                placeholder="081234567890"
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {hasil.galat.kontakWa && (
                <p className="mt-1 text-xs text-rose-600">{hasil.galat.kontakWa}</p>
              )}
            </div>
          </div>

          {/* 4. Jadwal Peminjaman (Aturan Bisnis Lab) */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Jadwal Peminjaman (Ketentuan Lab DKV)
            </h4>
            <p className="mt-1 text-[11px] text-blue-700">
              • Hari kerja (Senin - Jumat, bukan akhir pekan).
              <br />• Durasi maksimal 3 hari kerja berturut-turut.
              <br />• Pengajuan maksimal 14 hari ke depan dari hari ini.
            </p>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Tanggal Mulai Pinjam
                </label>
                <input
                  type="date"
                  name="tanggalMulai"
                  value={tglMulai}
                  min={hariIniWIB}
                  onChange={(e) => setTglMulai(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                {mulaiWeekend && (
                  <p className="mt-1 text-[11px] text-amber-700">
                    ⚠ Tanggal mulai jatuh pada akhir pekan (Sabtu/Minggu).
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Tanggal Pengembalian
                </label>
                <input
                  type="date"
                  name="tanggalSelesai"
                  value={tglSelesai}
                  min={tglMulai || hariIniWIB}
                  onChange={(e) => setTglSelesai(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                {selesaiWeekend && (
                  <p className="mt-1 text-[11px] text-amber-700">
                    ⚠ Tanggal pengembalian jatuh pada akhir pekan (Sabtu/Minggu).
                  </p>
                )}
              </div>
            </div>

            {durasiLebih && (
              <p className="mt-2 text-xs font-medium text-rose-600">
                ⚠ Durasi terhitung melebihi batas 3 hari. Mohon sesuaikan tanggal kembali.
              </p>
            )}
            {hasil.galat.tanggalMulai && (
              <p className="mt-1 text-xs text-rose-600">{hasil.galat.tanggalMulai}</p>
            )}
          </div>

          {/* 5. Keperluan Peminjaman */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Keperluan Praktikum / Proyek Karya <span className="text-rose-500">*</span>
            </label>
            <textarea
              name="keperluan"
              rows={3}
              defaultValue={hasil.isian.keperluan}
              placeholder="Contoh: Pengambilan video tugas akhir sinematografi dan wawancara narasumber."
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {hasil.galat.keperluan && (
              <p className="mt-1 text-xs text-rose-600">{hasil.galat.keperluan}</p>
            )}
          </div>

          {/* Tombol Submit */}
          <button
            type="submit"
            disabled={sedangKirim || stokHabis || durasiLebih}
            className="w-full rounded-xl bg-blue-600 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {sedangKirim ? "Memproses Pengajuan..." : "Kirim Pengajuan Peminjaman"}
          </button>
        </form>
      )}
    </div>
  );
}
