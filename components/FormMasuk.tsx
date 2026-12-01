"use client";

import { useActionState } from "react";
import { masuk, type HasilMasuk } from "@/app/login/actions";

export default function FormMasuk({ dari }: { dari: string }) {
  const [hasil, kirim, sedangKirim] = useActionState<HasilMasuk, FormData>(masuk, {
    pesan: "",
  });

  return (
    <form
      action={kirim}
      className="mx-auto max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 font-bold text-white shadow-sm">
          DKV
        </div>
        <h1 className="mt-3 text-xl font-bold text-slate-900">
          Masuk Panel Admin
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Khusus petugas dan teknisi Laboratorium DKV
        </p>
      </div>

      <input type="hidden" name="dari" value={dari} />

      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Kata Sandi Admin
        </label>
        <input
          type="password"
          name="sandi"
          required
          placeholder="Masukkan kata sandi..."
          className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {hasil.pesan && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
          {hasil.pesan}
        </div>
      )}

      <button
        type="submit"
        disabled={sedangKirim}
        className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:bg-slate-300"
      >
        {sedangKirim ? "Memeriksa Sandi..." : "Masuk ke Panel Admin"}
      </button>
    </form>
  );
}
