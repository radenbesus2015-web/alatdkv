import type { Metadata } from "next";
import FormMasuk from "@/components/FormMasuk";

export const instant = false;

export const metadata: Metadata = {
  title: "Login Admin",
};

export default async function HalamanLogin({
  searchParams,
}: PageProps<"/login">) {
  const { dari } = await searchParams;
  const asal = typeof dari === "string" ? dari : "/admin";

  return (
    <div className="flex min-h-[65vh] items-center justify-center py-6">
      <div className="w-full">
        <FormMasuk dari={asal} />
      </div>
    </div>
  );
}
