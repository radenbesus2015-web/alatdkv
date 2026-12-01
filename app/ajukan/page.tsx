import type { Metadata } from "next";
import { ambilDaftarAlat } from "@/lib/ambil";
import { getTanggalHariIniWIB } from "@/lib/aturan-pinjam";
import FormAjukan from "@/components/FormAjukan";

export const instant = false;

export const metadata: Metadata = {
  title: "Formulir Pengajuan Peminjaman",
  description: "Formulir online peminjaman alat laboratorium DKV untuk keperluan praktikum siswa dan guru",
};

export default async function HalamanAjukan({
  searchParams,
}: PageProps<"/ajukan">) {
  const { alat } = await searchParams;
  const alatIdPilihan = typeof alat === "string" ? Number(alat) : undefined;

  const daftarAlat = await ambilDaftarAlat().catch(() => []);
  const hariIniWIB = getTanggalHariIniWIB();

  return (
    <div className="mx-auto max-w-2xl py-4">
      {/* Header Halaman */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Ajukan Peminjaman Alat
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Isi data diri dan tentukan jadwal penggunaan alat praktikum laboratorium DKV.
        </p>
      </div>

      {/* Komponen Form Peminjaman */}
      <FormAjukan
        daftarAlat={daftarAlat}
        alatTerpilihId={Number.isInteger(alatIdPilihan) ? alatIdPilihan : undefined}
        hariIniWIB={hariIniWIB}
      />
    </div>
  );
}
