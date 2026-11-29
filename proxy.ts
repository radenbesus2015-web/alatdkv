import { NextResponse, type NextRequest } from "next/server";
import { NAMA_COOKIE, tokenSah } from "@/lib/sesi";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(NAMA_COOKIE)?.value;

  // Jika token sesi admin HMAC valid, lanjutkan request
  if (await tokenSah(token)) {
    return NextResponse.next();
  }

  // Jika tidak valid / belum login, lempar ke /login dengan parameter 'dari'
  const tujuan = new URL("/login", request.url);
  tujuan.searchParams.set("dari", request.nextUrl.pathname);
  return NextResponse.redirect(tujuan);
}

// Menjalankan middleware khusus untuk seluruh rute /admin
export const config = {
  matcher: ["/admin/:path*"],
};
