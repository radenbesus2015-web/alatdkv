import type { Metadata } from "next";
import Link from "next/link";
import { keluar } from "@/app/login/actions";
import { pastikanAdmin } from "@/lib/sesi";

export const instant = false;

export const metadata: Metadata = {
  title: { default: "Panel Admin", template: "%s · Admin AlatDKV" },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Proteksi server-side tambahan di setiap halaman /admin
  await pastikanAdmin();

  return (
    <div className="space-y-6 py-2">
      {/* Header Panel Admin */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-900 px-5 py-4 text-white shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 font-bold text-white">
            ADM
          </div>
          <div>
            <h2 className="text-base font-bold leading-tight">
              Panel Petugas Lab DKV
            </h2>
            <p className="text-xs text-slate-400">
              Kelola Permohonan Peminjaman & Inventaris Alat
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white"
          >
            Daftar Peminjaman
          </Link>
          <Link
            href="/admin/alat"
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white"
          >
            Inventaris Alat
          </Link>
          <form action={keluar}>
            <button
              type="submit"
              className="rounded-lg bg-rose-600/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-600"
            >
              Keluar
            </button>
          </form>
        </div>
      </div>

      {/* Konten Halaman Admin */}
      <div>{children}</div>
    </div>
  );
}
