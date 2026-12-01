# AlatDKV — Aplikasi Peminjaman Alat Laboratorium DKV

Aplikasi web manajemen peminjaman peralatan praktikum Laboratorium Desain Komunikasi Visual (DKV) berbasis **Next.js App Router**, **Tailwind CSS**, dan **Supabase**.

## Fitur Utama & Kriteria Bisnis
1. **Katalog & Inventaris Alat (`/alat`, `/alat/[id]`)**:
   - Filter berdasarkan kategori, pencarian teks, dan toggle ketersediaan stok.
   - Kalkulasi otomatis `stok_tersedia = stok_total - unit_dipinjam` secara real-time.
2. **Pengajuan Peminjaman Online (`/ajukan`)**:
   - Aturan hari kerja: Tidak bisa memilih hari Sabtu atau Minggu.
   - Aturan batas waktu: Maksimal 14 hari ke depan dari tanggal hari ini (WIB) dan durasi pinjam maksimal 3 hari kerja.
   - Batas aktif peminjam: Maksimal 2 pinjaman aktif per orang (dicek secara *case-insensitive*).
   - Menghasilkan kode unik pelacakan `DKV-YYYYMMDD-XXXX`.
3. **Pelacakan Status Publik (`/cek`)**:
   - Peminjam dapat melacak status verifikasi berdasarkan kode pinjam, email, atau nomor identitas.
4. **Panel Admin & Keamanan (`/admin`, `/admin/alat`, `/login`)**:
   - Dilindungi oleh middleware `proxy.ts` dan verifikasi server-side menggunakan cookie bertanda tangan **HMAC SHA-256**.
   - Validasi penolakan wajib menyertakan alasan minimal 5 karakter.
   - Pencatatan pengembalian alat otomatis merekam tanggal kembali hari ini (WIB) dan kondisi fisik barang.
5. **Keamanan Database (RLS Supabase)**:
   - Publik hanya diperbolehkan membaca data `alat` yang berstatus `aktif = true`.
   - Tabel `peminjaman_alat` bersifat privat dan hanya diakses di server via `SUPABASE_SECRET_KEY`.

## Menjalankan Proyek
1. Salin skema dari [supabase/schema.sql](supabase/schema.sql) dan jalankan di **SQL Editor Supabase**.
2. Isi variabel lingkungan pada `.env.local`:
   ```env
   SUPABASE_URL=...
   SUPABASE_PUBLISHABLE_KEY=...
   SUPABASE_SECRET_KEY=...
   ADMIN_PASSWORD=...
   SESSION_SECRET=...
   ```
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
