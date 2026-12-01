import type { Metadata } from "next";
import Link from "next/link";
import { keluar } from "@/app/login/actions";
import { pastikanAdmin } from "@/lib/sesi";

export const metadata: Metadata = {
  title: { default: "Panel Admin", template: "%s · Admin AlatDKV" },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await pastikanAdmin();

  return (
    <div className="space-y-6 py-2">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900 px-5 py-3 text-white shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-sm font-bold tracking-wide text-blue-300">
            PANEL ADMIN DKV
          </span>
          <nav className="flex items-center gap-3 text-xs font-medium">
            <Link
              href="/admin"
              className="rounded-md bg-slate-800 px-2.5 py-1.5 text-slate-100 hover:bg-slate-700"
            >
              Kelola Peminjaman
            </Link>
            <Link
              href="/admin/alat"
              className="rounded-md bg-slate-800 px-2.5 py-1.5 text-slate-100 hover:bg-slate-700"
            >
              Inventaris Alat
            </Link>
          </nav>
        </div>

        <form action={keluar}>
          <button
            type="submit"
            className="rounded-lg border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            Keluar
          </button>
        </form>
      </div>

      {children}
    </div>
  );
}
