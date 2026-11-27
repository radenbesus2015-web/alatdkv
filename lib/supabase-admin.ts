import "server-only";
import { createClient } from "@supabase/supabase-js";

// Klien Supabase Admin (Secret Key / Service Role)
// Hanya dieksekusi di server untuk operasi privat peminjaman dan panel admin
export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
