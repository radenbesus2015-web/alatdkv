import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Alat } from "@/lib/types";
import FormAlat from "@/components/FormAlat";

export const instant = false;

export const metadata: Metadata = {
  title: "Ubah Data Alat",
};

export default async function HalamanUbahAlat({
  params,
}: PageProps<"/admin/alat/[id]/ubah">) {
  const { id } = await params;
  const alatId = Number(id);

  if (!Number.isInteger(alatId)) {
    notFound();
  }

  const { data } = await supabaseAdmin
    .from("alat")
    .select("*")
    .eq("id", alatId)
    .maybeSingle();

  if (!data) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Ubah Data Alat: {data.nama}
        </h1>
        <p className="text-xs text-slate-500">
          Perbarui informasi spesifikasi, stok unit, kondisi, atau status keaktifan alat.
        </p>
      </div>
      <FormAlat alat={data as Alat} />
    </div>
  );
}
