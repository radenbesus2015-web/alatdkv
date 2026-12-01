"use client";

import { useActionState } from "react";
import Link from "next/link";
import { simpanAlat, type HasilFormAlat } from "@/app/admin/alat/actions";
import type { Alat } from "@/lib/types";

export default function FormAlat({ alat }: { alat?: Alat }) {
  const awal: HasilFormAlat = {
    pesan: "",
    galat: {},
    isian: {
      id: alat ? String(alat.id) : "",
      nama: alat?.nama ?? "",
      kategori: alat?.kategori ?? "Kamera",
      deskripsi: alat?.deskripsi ?? "",
      spesifikasi: alat?.spesifikasi ?? "",
      stokTotal: alat ? String(alat.stok_total) : "1",
      kondisi: alat?.kondisi ?? "Baik",
      gambar: alat?.gambar ?? "",
      aktif: alat ? alat.aktif : true,
    },
  };

  const [hasil, kirim, sedangKirim] = useActionState(simpanAlat, awal);
  const i = hasil.isian;

  const inputClass =
    "mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500";

  return (
    <form
      action={kirim}
      className="max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <input type="hidden" name="id" value={i.id} />

      {hasil.pesan && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {hasil.pesan}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Nama Alat <span className="text-rose-500">*</span>
        </label>
        <input
          name="nama"
          defaultValue={i.nama}
          placeholder="Contoh: Sony Alpha A7 III"
          className={inputClass}
        />
        {hasil.galat.nama && (
          <p className="mt-1 text-xs text-rose-600">{hasil.galat.nama}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Kategori <span className="text-rose-500">*</span>
          </label>
          <select name="kategori" defaultValue={i.kategori} className={inputClass}>
            <option value="Kamera">Kamera</option>
            <option value="Lensa">Lensa</option>
            <option value="Tata Cahaya">Tata Cahaya</option>
            <option value="Audio">Audio</option>
            <option value="Stabilizer">Stabilizer</option>
            <option value="Drawing Tablet">Drawing Tablet</option>
            <option value="Aksesoris">Aksesoris</option>
          </select>
          {hasil.galat.kategori && (
            <p className="mt-1 text-xs text-rose-600">{hasil.galat.kategori}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Stok Total (Unit) <span className="text-rose-500">*</span>
          </label>
          <input
            name="stokTotal"
            type="number"
            min={0}
            defaultValue={i.stokTotal}
            className={inputClass}
          />
          {hasil.galat.stokTotal && (
            <p className="mt-1 text-xs text-rose-600">{hasil.galat.stokTotal}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Kondisi Fisik Alat
          </label>
          <select name="kondisi" defaultValue={i.kondisi} className={inputClass}>
            <option value="Baik">Baik</option>
            <option value="Perlu Cek">Perlu Cek</option>
            <option value="Rusak Ringan">Rusak Ringan</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            URL Gambar (Opsional)
          </label>
          <input
            name="gambar"
            defaultValue={i.gambar}
            placeholder="/img/alat-kamera.png"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Deskripsi Singkat
        </label>
        <textarea
          name="deskripsi"
          rows={2}
          defaultValue={i.deskripsi}
          placeholder="Kegunaan utama alat..."
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Spesifikasi Teknis
        </label>
        <textarea
          name="spesifikasi"
          rows={2}
          defaultValue={i.spesifikasi}
          placeholder="Sensor, daya, kelengkapan bawaan..."
          className={inputClass}
        />
      </div>

      <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs font-medium text-slate-700">
        <input
          type="checkbox"
          name="aktif"
          defaultChecked={i.aktif}
          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
        />
        Tampilkan di Katalog Publik (Aktif)
      </label>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={sedangKirim}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:bg-slate-300"
        >
          {sedangKirim ? "Menyimpan..." : "Simpan Data Alat"}
        </button>
        <Link
          href="/admin/alat"
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Batal
        </Link>
      </div>
    </form>
  );
}
