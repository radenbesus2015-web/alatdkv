import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-8 text-sm text-slate-500">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
        <div>
          <p className="font-semibold text-slate-800">
            AlatDKV · Laboratorium Desain Komunikasi Visual
          </p>
          <p className="mt-1 text-xs">
            Sistem Peminjaman & Manajemen Inventaris Alat Praktikum
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <Link href="/alat" className="hover:text-blue-600">
            Katalog Alat
          </Link>
          <Link href="/ajukan" className="hover:text-blue-600">
            Ajukan Pinjam
          </Link>
          <Link href="/cek" className="hover:text-blue-600">
            Cek Status
          </Link>
          <Link href="/login" className="hover:text-blue-600">
            Login Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
