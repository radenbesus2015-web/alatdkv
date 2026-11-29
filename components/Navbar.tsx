"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const daftarMenu = [
  { href: "/", label: "Beranda" },
  { href: "/alat", label: "Katalog Alat" },
  { href: "/ajukan", label: "Ajukan Pinjam" },
  { href: "/cek", label: "Cek Status" },
  { href: "/admin", label: "Panel Admin" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [bukaMenu, setBukaMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Logo & Brand */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold text-white shadow-sm">
            DKV
          </div>
          <div>
            <span className="block text-base font-bold leading-tight text-slate-900">
              AlatDKV
            </span>
            <span className="block text-xs text-slate-500">
              Lab Desain Komunikasi Visual
            </span>
          </div>
        </Link>

        {/* Menu Navigasi Desktop */}
        <nav className="hidden items-center gap-1 sm:flex">
          {daftarMenu.map((m) => {
            const aktif =
              m.href === "/"
                ? pathname === "/"
                : pathname.startsWith(m.href);
            return (
              <Link
                key={m.href}
                href={m.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  aktif
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {m.label}
              </Link>
            );
          })}
        </nav>

        {/* Tombol Hamburger Mobile */}
        <button
          onClick={() => setBukaMenu(!bukaMenu)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 sm:hidden"
          aria-label="Toggle menu"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            {bukaMenu ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Menu Dropdown Mobile */}
      {bukaMenu && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 sm:hidden">
          <div className="flex flex-col gap-1">
            {daftarMenu.map((m) => {
              const aktif =
                m.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(m.href);
              return (
                <Link
                  key={m.href}
                  href={m.href}
                  onClick={() => setBukaMenu(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${
                    aktif
                      ? "bg-blue-50 text-blue-600"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {m.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
