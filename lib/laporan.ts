// Bentuk data Laporan (tiket #12, F-11) dan cara menentukan periodenya.
//
// Semua angka dihitung fungsi database laporan_pendapatan(dari, sampai)
// (SPEC 4.4). File ini hanya menerjemahkan pilihan Admin (Hari ini / Bulan ini
// / Rentang tanggal) menjadi dua tanggal, dan menuliskan hasilnya.

export type BarisHari = {
  tanggal: string;
  jumlah_penjualan: number;
  pendapatan: number;
};

export type BarisObatLaporan = {
  obat_id: number;
  nama: string;
  satuan_jual: string;
  jumlah: number;
  pendapatan: number;
};

export type IsiLaporan = {
  dari: string;
  sampai: string;
  pendapatan: number;
  jumlah_penjualan: number;
  per_hari: BarisHari[];
  per_obat: BarisObatLaporan[];
};

export type JenisPeriode = "hari-ini" | "bulan-ini" | "rentang";

export const tulisanPeriode: Record<JenisPeriode, string> = {
  "hari-ini": "Hari ini",
  "bulan-ini": "Bulan ini",
  rentang: "Rentang tanggal",
};

export type Periode = { jenis: JenisPeriode; dari: string; sampai: string };

/**
 * Tanggal hari ini menurut WIB, "2026-12-22". Dihitung di server dengan zona
 * Asia/Jakarta, jadi tidak bergantung pada jam komputer Admin. Database tetap
 * yang menentukan Penjualan mana masuk tanggal berapa.
 */
export function hariIniWib(sekarang: Date = new Date()): string {
  // en-CA menulis tanggal sebagai YYYY-MM-DD.
  return sekarang.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

function tanggalSah(teks: unknown): teks is string {
  if (typeof teks !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(teks)) {
    return false;
  }
  const tanggal = new Date(`${teks}T00:00:00Z`);
  return !Number.isNaN(tanggal.getTime()) && tanggal.toISOString().slice(0, 10) === teks;
}

/**
 * Pilihan di alamat (?periode=…&dari=…&sampai=…) → dua tanggal.
 * Bawaan: Hari ini. Rentang yang isiannya tidak lengkap dikembalikan apa
 * adanya (kosong), supaya database yang memberi pesan penolakan yang sama.
 */
export function bacaPeriode(alamat: Record<string, string | string[] | undefined>, sekarang = new Date()): Periode {
  const hari = hariIniWib(sekarang);
  const jenis = alamat.periode;

  if (jenis === "bulan-ini") {
    return { jenis, dari: `${hari.slice(0, 8)}01`, sampai: hari };
  }
  if (jenis === "rentang") {
    return {
      jenis,
      dari: tanggalSah(alamat.dari) ? alamat.dari : "",
      sampai: tanggalSah(alamat.sampai) ? alamat.sampai : "",
    };
  }
  return { jenis: "hari-ini", dari: hari, sampai: hari };
}

/** "2026-12-05" → "5 Desember 2026" */
export function tulisTanggalPanjang(tanggal: string): string {
  const [tahun, bulan, hari] = tanggal.split("-").map(Number);
  return new Date(Date.UTC(tahun, bulan - 1, hari)).toLocaleDateString("id-ID", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** "2026-12-05" → "Sabtu, 5 Des" (untuk tabel per hari) */
export function tulisHariTanggal(tanggal: string): string {
  const [tahun, bulan, hari] = tanggal.split("-").map(Number);
  return new Date(Date.UTC(tahun, bulan - 1, hari)).toLocaleDateString("id-ID", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Judul periode, juga tercetak di kertas: "5 Desember 2026" atau "1 Desember 2026 – 22 Desember 2026". */
export function tulisPeriode(dari: string, sampai: string): string {
  return dari === sampai ? tulisTanggalPanjang(dari) : `${tulisTanggalPanjang(dari)} – ${tulisTanggalPanjang(sampai)}`;
}
