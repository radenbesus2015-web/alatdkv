import type { Metadata } from "next";
import FormAlat from "@/components/FormAlat";

export const metadata: Metadata = {
  title: "Tambah Alat Baru",
};

export default function HalamanTambahAlat() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tambah Alat Baru</h1>
        <p className="text-xs text-slate-500">
          Daftarkan peralatan laboratorium DKV baru ke dalam inventaris.
        </p>
      </div>
      <FormAlat />
    </div>
  );
}
