// Mendapatkan tanggal hari ini dalam zona waktu Indonesia Barat (WIB / UTC+7) dalam format YYYY-MM-DD
export function getTanggalHariIniWIB(): string {
  const sekarang = new Date();
  const formatWIB = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(sekarang);
  return formatWIB; // Hasil: "YYYY-MM-DD"
}

// Mengecek apakah suatu tanggal jatuh pada hari Sabtu atau Minggu (0 = Minggu, 6 = Sabtu)
export function isWeekend(tanggalStr: string): boolean {
  // Tambahkan jam siang agar aman dari timezone offset saat parsing
  const d = new Date(`${tanggalStr}T12:00:00+07:00`);
  const day = d.getDay();
  return day === 0 || day === 6;
}

// Menghitung selisih hari antara dua tanggal (inklusif atau rentang kalender)
export function hitungSelisihHari(tglMulai: string, tglSelesai: string): number {
  const d1 = new Date(`${tglMulai}T00:00:00+07:00`);
  const d2 = new Date(`${tglSelesai}T00:00:00+07:00`);
  const diffTime = d2.getTime() - d1.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

export type HasilValidasiAturan = {
  valid: boolean;
  pesan?: string;
};

// Validasi aturan bisnis peminjaman alat lab DKV:
// 1. Tanggal mulai & selesai bukan hari Sabtu atau Minggu
// 2. Tanggal pengajuan maksimal 14 hari ke depan dari hari ini WIB
// 3. Tanggal selesai tidak boleh mendahului tanggal mulai
// 4. Durasi pinjam maksimal 3 hari (misal Senin-Rabu = 2 hari selisih / 3 hari kalender)
export function validasiAturanPeminjaman(
  tglMulaiStr: string,
  tglSelesaiStr: string
): HasilValidasiAturan {
  const hariIniWIB = getTanggalHariIniWIB();

  if (!tglMulaiStr || !tglSelesaiStr) {
    return { valid: false, pesan: "Tanggal mulai dan selesai wajib diisi." };
  }

  // Cek weekend
  if (isWeekend(tglMulaiStr)) {
    return {
      valid: false,
      pesan: "Peminjaman tidak dapat dimulai pada akhir pekan (Sabtu/Minggu).",
    };
  }

  if (isWeekend(tglSelesaiStr)) {
    return {
      valid: false,
      pesan: "Pengembalian tidak dapat dijadwalkan pada akhir pekan (Sabtu/Minggu).",
    };
  }

  // Tanggal mulai tidak boleh di masa lalu
  if (tglMulaiStr < hariIniWIB) {
    return {
      valid: false,
      pesan: "Tanggal mulai peminjaman tidak boleh sebelum hari ini.",
    };
  }

  // Tanggal mulai maksimal 14 hari ke depan
  const selisihDariHariIni = hitungSelisihHari(hariIniWIB, tglMulaiStr);
  if (selisihDariHariIni > 14) {
    return {
      valid: false,
      pesan: "Peminjaman hanya dapat diajukan maksimal 14 hari ke depan.",
    };
  }

  // Tanggal selesai tidak boleh sebelum tanggal mulai
  if (tglSelesaiStr < tglMulaiStr) {
    return {
      valid: false,
      pesan: "Tanggal selesai tidak boleh lebih awal dari tanggal mulai.",
    };
  }

  // Durasi pinjam maksimal 3 hari
  // Selisih hari 0 = 1 hari, 1 = 2 hari, 2 = 3 hari. Jadi selisih maksimal adalah 2 hari (atau durasi total 3 hari).
  const durasiHari = hitungSelisihHari(tglMulaiStr, tglSelesaiStr);
  if (durasiHari > 2) {
    return {
      valid: false,
      pesan: "Durasi peminjaman maksimal adalah 3 hari kerja.",
    };
  }

  return { valid: true };
}
