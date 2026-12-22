// Tes database untuk Laporan (tiket #12, SPEC 4.4, 4.5, 5.2).
//
// Gayanya mengikuti tests/ringkasan.test.ts: menguji lewat jalur yang sama
// dengan halaman Laporan (supabase.rpc("laporan_pendapatan")), lalu
// membandingkan hasilnya dengan penjumlahan yang dihitung tes ini SENDIRI
// langsung dari tabel penjualan dan item_penjualan (ukuran M-04 di PRD:
// "total di laporan sama dengan penjumlahan manual").
//
// Batas hari dihitung di sini dengan cara lain dari database: jam WIB ditulis
// sebagai "+07:00" di JavaScript. Jadi kalau fungsi database keliru memakai
// UTC, angkanya tidak akan cocok. Penjualan berjam tetap dari data-uji.sql
// (#10) memastikan selalu ada Penjualan pukul 00.30 WIB hari ini (= 17.30 UTC
// kemarin) dan 23.30 WIB kemarin, tepat di batas hari.
//
// KEMARIN dipakai untuk perbandingan yang tepat: tidak ada tes yang bisa
// mencatat atau membatalkan Penjualan kemarin, jadi angkanya diam. HARI INI
// terus berubah karena file tes lain berjalan bersamaan, jadi tabel dibaca
// sebelum dan sesudah memanggil fungsi, dan baru dibandingkan bila sama.
import { beforeAll, describe, expect, it } from "vitest";
import { buatPenghubung, masukSebagai, type StafUji } from "./bantu";

const pengunjung = buatPenghubung();
let admin: StafUji;
let kasir: StafUji;
let nonaktif: StafUji;

type Laporan = {
  dari: string;
  sampai: string;
  pendapatan: number;
  jumlah_penjualan: number;
  per_hari: { tanggal: string; jumlah_penjualan: number; pendapatan: number }[];
  per_obat: { obat_id: number; nama: string; satuan_jual: string; jumlah: number; pendapatan: number }[];
};

beforeAll(async () => {
  [admin, kasir, nonaktif] = await Promise.all([
    masukSebagai("admin"),
    masukSebagai("kasir"),
    masukSebagai("nonaktif"),
  ]);
});

/** Tanggal WIB, "2026-12-22", digeser sekian hari dari hari ini. */
function tanggalWib(geserHari = 0): string {
  const sekarang = new Date(Date.now() + geserHari * 86_400_000);
  return sekarang.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

/** Tanggal "2026-12-22" → hari berikutnya "2026-12-23". */
function besoknya(tanggal: string): string {
  const d = new Date(`${tanggal}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

async function ambilLaporan(dari: string, sampai: string): Promise<Laporan> {
  const { data, error } = await admin.supabase.rpc("laporan_pendapatan", { dari, sampai });
  expect(error).toBeNull();
  return data as Laporan;
}

type Manual = {
  selesai: number;
  banyakSelesai: number;
  dibatalkan: number;
  idSelesai: number[];
};

/** Penjualan satu hari WIB, dijumlahkan sendiri dari tabel penjualan. */
async function jumlahkanHari(tanggal: string): Promise<Manual> {
  const { data, error } = await admin.supabase
    .from("penjualan")
    .select("id, total, status")
    .gte("waktu", `${tanggal}T00:00:00+07:00`)
    .lt("waktu", `${besoknya(tanggal)}T00:00:00+07:00`)
    .order("id");
  expect(error).toBeNull();

  const baris = data as { id: number; total: number; status: "selesai" | "dibatalkan" }[];
  const selesai = baris.filter((p) => p.status === "selesai");
  return {
    selesai: selesai.reduce((j, p) => j + p.total, 0),
    banyakSelesai: selesai.length,
    dibatalkan: baris.filter((p) => p.status === "dibatalkan").reduce((j, p) => j + p.total, 0),
    idSelesai: selesai.map((p) => p.id),
  };
}

// ---------------------------------------------------------------------------
// Total dan rincian per hari
// ---------------------------------------------------------------------------

describe("Total Laporan", () => {
  it("kemarin: total dan jumlah Penjualan sama dengan penjumlahan manual (M-04)", async () => {
    const kemarin = tanggalWib(-1);
    const manual = await jumlahkanHari(kemarin);
    const r = await ambilLaporan(kemarin, kemarin);

    // Penjualan berjam tetap 23.30 WIB kemarin selalu ada.
    expect(manual.banyakSelesai).toBeGreaterThan(0);
    expect(r.pendapatan).toBe(manual.selesai);
    expect(r.jumlah_penjualan).toBe(manual.banyakSelesai);
    expect(r.per_hari).toEqual([
      { tanggal: kemarin, jumlah_penjualan: manual.banyakSelesai, pendapatan: manual.selesai },
    ]);
  });

  it("hari ini: Penjualan Dibatalkan tidak dihitung", async () => {
    // Pastikan hari ini ADA Penjualan yang Dibatalkan, memakai obat uji
    // bersama yang stoknya sangat besar (uji-jual-ringkasan, lihat
    // ringkasan.test.ts), supaya tidak mengganggu tes yang memeriksa stok.
    const { data: obat } = await admin.supabase
      .from("obat")
      .select("id")
      .eq("slug", "uji-jual-ringkasan")
      .single();
    const { data: baru, error } = await kasir.supabase.rpc("catat_penjualan", {
      keranjang: [{ obat_id: obat!.id, jumlah: 1 }],
      metode_bayar: "qris_transfer",
      uang_diterima: null,
      cek_resep: false,
    });
    expect(error).toBeNull();
    const batal = await admin.supabase.rpc("batalkan_penjualan", { nomor: baru.nomor, alasan: "Tes Laporan" });
    expect(batal.error).toBeNull();

    const hariIni = tanggalWib(0);
    for (let percobaan = 0; percobaan < 6; percobaan++) {
      const sebelum = await jumlahkanHari(hariIni);
      const r = await ambilLaporan(hariIni, hariIni);
      const sesudah = await jumlahkanHari(hariIni);
      if (JSON.stringify(sebelum) !== JSON.stringify(sesudah)) {
        continue;
      }
      expect(sesudah.dibatalkan).toBeGreaterThan(0);
      expect(r.pendapatan).toBe(sesudah.selesai);
      expect(r.jumlah_penjualan).toBe(sesudah.banyakSelesai);
      return;
    }
    throw new Error("Penjualan hari ini terus berubah selama 6 percobaan, jadi angkanya tidak bisa dibandingkan.");
  });

  it("batas hari menurut WIB: rentang dua hari = kemarin + hari ini, rincian per hari terpisah benar", async () => {
    const kemarin = tanggalWib(-1);
    const hariIni = tanggalWib(0);
    const r = await ambilLaporan(kemarin, hariIni);

    const tanggal = r.per_hari.map((h) => h.tanggal);
    expect(tanggal).toEqual([kemarin, hariIni]);

    // Rincian kemarin harus sama dengan penjumlahan manual memakai batas +07:00.
    const manualKemarin = await jumlahkanHari(kemarin);
    expect(r.per_hari[0]).toEqual({
      tanggal: kemarin,
      jumlah_penjualan: manualKemarin.banyakSelesai,
      pendapatan: manualKemarin.selesai,
    });

    // Total = jumlah rincian per hari.
    expect(r.pendapatan).toBe(r.per_hari.reduce((j, h) => j + h.pendapatan, 0));
    expect(r.jumlah_penjualan).toBe(r.per_hari.reduce((j, h) => j + h.jumlah_penjualan, 0));
  });

  it("periode tanpa Penjualan mengembalikan angka 0 dan daftar kosong", async () => {
    const r = await ambilLaporan("2000-01-01", "2000-01-31");
    expect(r).toEqual({
      dari: "2000-01-01",
      sampai: "2000-01-31",
      pendapatan: 0,
      jumlah_penjualan: 0,
      per_hari: [],
      per_obat: [],
    });
  });
});

// ---------------------------------------------------------------------------
// Rincian per obat
// ---------------------------------------------------------------------------

describe("Rincian per obat", () => {
  it("kemarin: jumlah terjual dan pendapatan tiap obat sama dengan penjumlahan Item penjualan", async () => {
    const kemarin = tanggalWib(-1);
    const manual = await jumlahkanHari(kemarin);
    const r = await ambilLaporan(kemarin, kemarin);

    const { data, error } = await admin.supabase
      .from("item_penjualan")
      .select("obat_id, jumlah, subtotal")
      .in("penjualan_id", manual.idSelesai);
    expect(error).toBeNull();

    const harapan = new Map<number, { jumlah: number; pendapatan: number }>();
    for (const item of data as { obat_id: number; jumlah: number; subtotal: number }[]) {
      const ada = harapan.get(item.obat_id) ?? { jumlah: 0, pendapatan: 0 };
      harapan.set(item.obat_id, { jumlah: ada.jumlah + item.jumlah, pendapatan: ada.pendapatan + item.subtotal });
    }

    expect(r.per_obat.length).toBe(harapan.size);
    for (const baris of r.per_obat) {
      expect({ jumlah: baris.jumlah, pendapatan: baris.pendapatan }).toEqual(harapan.get(baris.obat_id));
    }
    // Jumlah pendapatan semua obat = total Laporan.
    expect(r.per_obat.reduce((j, o) => j + o.pendapatan, 0)).toBe(r.pendapatan);
  });

  it("urut dari pendapatan terbesar", async () => {
    const r = await ambilLaporan(tanggalWib(-1), tanggalWib(0));
    const pendapatan = r.per_obat.map((o) => o.pendapatan);
    expect(pendapatan).toEqual([...pendapatan].sort((a, b) => b - a));
  });

  it("nama obat yang sudah diarsipkan tetap tertulis", async () => {
    // Penjualan berjam tetap 00.30 WIB hari ini berisi obat 'Uji Diarsipkan' (#10).
    const r = await ambilLaporan(tanggalWib(0), tanggalWib(0));
    expect(r.per_obat.map((o) => o.nama)).toContain("Uji Diarsipkan");
  });
});

// ---------------------------------------------------------------------------
// Penolakan dan hak akses
// ---------------------------------------------------------------------------

describe("Penolakan", () => {
  it("tanggal awal setelah tanggal akhir ditolak", async () => {
    const { data, error } = await admin.supabase.rpc("laporan_pendapatan", {
      dari: "2026-12-07",
      sampai: "2026-12-05",
    });
    expect(data).toBeNull();
    expect(error?.code).toBe("P0001");
    expect(error?.message).toBe("Tanggal awal tidak boleh setelah tanggal akhir.");
  });

  it("tanggal kosong ditolak", async () => {
    const { error } = await admin.supabase.rpc("laporan_pendapatan", { dari: null, sampai: "2026-12-05" });
    expect(error?.code).toBe("P0001");
    expect(error?.message).toBe("Pilih tanggal awal dan tanggal akhir Laporan.");
  });

  it("periode lebih dari 366 hari ditolak; tepat 366 hari diterima", async () => {
    const terlalu = await admin.supabase.rpc("laporan_pendapatan", { dari: "2024-01-01", sampai: "2025-01-01" });
    expect(terlalu.error?.message).toBe("Periode Laporan paling panjang 366 hari.");

    const pas = await admin.supabase.rpc("laporan_pendapatan", { dari: "2024-01-01", sampai: "2024-12-31" });
    expect(pas.error).toBeNull();
  });
});

describe("Hak akses Laporan", () => {
  it("Kasir dan Staf nonaktif ditolak", async () => {
    for (const staf of [kasir, nonaktif]) {
      const { data, error } = await staf.supabase.rpc("laporan_pendapatan", {
        dari: tanggalWib(-1),
        sampai: tanggalWib(0),
      });
      expect(data).toBeNull();
      expect(error?.code).toBe("P0001");
      expect(error?.message).toBe("Hanya Admin yang bisa melihat Laporan.");
    }
  });

  it("Pengunjung tidak bisa memanggil fungsinya sama sekali", async () => {
    const { data, error } = await pengunjung.rpc("laporan_pendapatan", {
      dari: tanggalWib(-1),
      sampai: tanggalWib(0),
    });
    expect(data).toBeNull();
    expect(error?.code).toBe("42501");
  });
});
