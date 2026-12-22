// Tes database untuk Kelola obat (tiket #9, SPEC 4.3, 4.5, 4.10, 5.2).
//
// Gayanya mengikuti tests/penjualan.test.ts (SPEC 5.5): menguji perilaku yang
// terlihat dari luar, lewat jalur yang sama dengan halaman Obat
// (supabase.from("obat") dan tampilan obat_kelola).
//
// Supaya bisa diulang dan tidak mengganggu file tes lain yang berjalan
// bersamaan, setiap tes MEMBUAT obatnya sendiri dengan nama unik
// ("Uji Kelola <waktu> <acak>") dan hanya mengubah obat itu. Obat uji milik
// tes lain (uji-stok-*, uji-jual-*) tidak disentuh. Obat yang dibuat tes
// tidak dihapus (tidak ada izin hapus, aturan bisnis 7); sesudah tes ia
// diarsipkan, jadi tidak muncul di Katalog maupun layar Jual project uji.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buatPenghubung, masukSebagai, type StafUji } from "./bantu";

const pengunjung = buatPenghubung();
let admin: StafUji;
let kasir: StafUji;
let nonaktif: StafUji;

/** id obat yang dibuat tes ini, diarsipkan lagi di akhir. */
const dibuat: number[] = [];

beforeAll(async () => {
  [admin, kasir, nonaktif] = await Promise.all([
    masukSebagai("admin"),
    masukSebagai("kasir"),
    masukSebagai("nonaktif"),
  ]);
});

afterAll(async () => {
  if (dibuat.length > 0) {
    await admin.supabase.from("obat").update({ diarsipkan: true }).in("id", dibuat);
  }
});

function namaUnik(): string {
  return `Uji Kelola ${Date.now()} ${Math.random().toString(36).slice(2, 7)}`;
}

function obatBaru(nama: string) {
  return {
    nama,
    bentuk: "tablet",
    keluhan: "demam_nyeri",
    golongan: "bebas",
    satuan_jual: "strip",
    isi_per_satuan: "10 tablet",
    kegunaan: "Obat uji untuk tes Kelola obat.",
    harga_jual: 5000,
    harga_acuan: 4500,
    stok: 30,
    tanggal_kedaluwarsa: "2099-12-31",
  };
}

/** Admin menambah satu obat uji dan mengembalikan id serta slug-nya. */
async function tambahObatUji(nama = namaUnik()): Promise<{ id: number; slug: string; nama: string }> {
  const { data, error } = await admin.supabase.from("obat").insert(obatBaru(nama)).select("id, slug, nama").single();
  expect(error).toBeNull();
  dibuat.push(data!.id);
  return data!;
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

describe("Admin menambah obat", () => {
  it("obat baru tersimpan, aktif, dan slug dibuat otomatis dari nama", async () => {
    const nama = namaUnik();
    const obat = await tambahObatUji(nama);
    const slugHarapan = nama.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    expect(obat.slug).toBe(slugHarapan);

    const { data } = await admin.supabase
      .from("obat_kelola")
      .select("nama, harga_jual, harga_acuan, stok, diarsipkan, status_stok")
      .eq("id", obat.id)
      .single();
    expect(data).toEqual({
      nama,
      harga_jual: 5000,
      harga_acuan: 4500,
      stok: 30,
      diarsipkan: false,
      status_stok: "tersedia",
    });
  });

  it("obat baru langsung muncul di Katalog dan daftar obat Kasir", async () => {
    const obat = await tambahObatUji();
    const katalog = await pengunjung.from("katalog").select("slug").eq("slug", obat.slug);
    expect(katalog.data).toEqual([{ slug: obat.slug }]);

    const layarJual = await kasir.supabase.from("obat_kasir").select("id").eq("id", obat.id);
    expect(layarJual.data).toEqual([{ id: obat.id }]);
  });

  it("harga acuan boleh dikosongkan (aturan bisnis 5)", async () => {
    const { data, error } = await admin.supabase
      .from("obat")
      .insert({ ...obatBaru(namaUnik()), harga_acuan: null })
      .select("id, harga_acuan")
      .single();
    expect(error).toBeNull();
    dibuat.push(data!.id);
    expect(data!.harga_acuan).toBeNull();
  });

  it("harga jual di atas harga acuan tetap boleh disimpan (F-13: hanya peringatan)", async () => {
    const { data, error } = await admin.supabase
      .from("obat")
      .insert({ ...obatBaru(namaUnik()), harga_jual: 9000, harga_acuan: 4500 })
      .select("id, harga_jual")
      .single();
    expect(error).toBeNull();
    dibuat.push(data!.id);
    expect(data!.harga_jual).toBe(9000);
  });

  it("nama kembar mendapat slug berbeda", async () => {
    const nama = namaUnik();
    const pertama = await tambahObatUji(nama);
    const kedua = await tambahObatUji(nama);
    expect(kedua.slug).not.toBe(pertama.slug);
    expect(kedua.slug.startsWith(pertama.slug)).toBe(true);
  });

  it("slug tidak bisa diisi sendiri", async () => {
    const { error } = await admin.supabase.from("obat").insert({ ...obatBaru(namaUnik()), slug: "slug-palsu" });
    expect(error?.code).toBe("42501");
  });

  it("isian yang melanggar aturan ditolak database: harga 0, stok negatif, pilihan di luar daftar", async () => {
    const hargaNol = await admin.supabase.from("obat").insert({ ...obatBaru(namaUnik()), harga_jual: 0 });
    expect(hargaNol.error?.code).toBe("23514");

    const stokNegatif = await admin.supabase.from("obat").insert({ ...obatBaru(namaUnik()), stok: -1 });
    expect(stokNegatif.error?.code).toBe("23514");

    const golonganSalah = await admin.supabase.from("obat").insert({ ...obatBaru(namaUnik()), golongan: "herbal" });
    expect(golonganSalah.error?.code).toBe("23514");

    const tanpaTanggal = await admin.supabase
      .from("obat")
      .insert({ ...obatBaru(namaUnik()), tanggal_kedaluwarsa: null });
    expect(tanpaTanggal.error?.code).toBe("23502");
  });
});

describe("Admin mengubah obat", () => {
  it("harga dan stok berubah; slug tetap walau nama diubah", async () => {
    const obat = await tambahObatUji();
    const namaBaru = `${obat.nama} Revisi`;
    const { data, error } = await admin.supabase
      .from("obat")
      .update({ nama: namaBaru, harga_jual: 6000, stok: 75 })
      .eq("id", obat.id)
      .select("slug, nama, harga_jual, stok")
      .single();
    expect(error).toBeNull();
    expect(data).toEqual({ slug: obat.slug, nama: namaBaru, harga_jual: 6000, stok: 75 });
  });

  it("stok 0 membuat Status stok Habis", async () => {
    const obat = await tambahObatUji();
    await admin.supabase.from("obat").update({ stok: 0 }).eq("id", obat.id);
    const { data } = await admin.supabase.from("obat_kelola").select("status_stok").eq("id", obat.id).single();
    expect(data!.status_stok).toBe("habis");
  });
});

describe("Arsipkan dan Kembalikan", () => {
  it("obat diarsipkan hilang dari Katalog dan daftar obat Kasir, tetapi tetap terlihat Admin", async () => {
    const obat = await tambahObatUji();
    const arsip = await admin.supabase.from("obat").update({ diarsipkan: true }).eq("id", obat.id).select("diarsipkan");
    expect(arsip.error).toBeNull();
    expect(arsip.data).toEqual([{ diarsipkan: true }]);

    const katalog = await pengunjung.from("katalog").select("slug").eq("slug", obat.slug);
    expect(katalog.data).toEqual([]);

    const layarJual = await kasir.supabase.from("obat_kasir").select("id").eq("id", obat.id);
    expect(layarJual.data).toEqual([]);

    const tabelKasir = await kasir.supabase.from("obat").select("id").eq("id", obat.id);
    expect(tabelKasir.data).toEqual([]);

    const daftarAdmin = await admin.supabase.from("obat_kelola").select("diarsipkan").eq("id", obat.id);
    expect(daftarAdmin.data).toEqual([{ diarsipkan: true }]);
  });

  it("obat yang dikembalikan muncul lagi di Katalog", async () => {
    const obat = await tambahObatUji();
    await admin.supabase.from("obat").update({ diarsipkan: true }).eq("id", obat.id);
    const kembali = await admin.supabase.from("obat").update({ diarsipkan: false }).eq("id", obat.id);
    expect(kembali.error).toBeNull();

    const katalog = await pengunjung.from("katalog").select("slug").eq("slug", obat.slug);
    expect(katalog.data).toEqual([{ slug: obat.slug }]);
  });

  it("tidak ada yang bisa menghapus obat, termasuk Admin", async () => {
    const obat = await tambahObatUji();
    for (const pelaku of [admin.supabase, kasir.supabase, pengunjung]) {
      const hapus = await pelaku.from("obat").delete().eq("id", obat.id);
      expect(hapus.error?.code).toBe("42501");
    }
    const masihAda = await admin.supabase.from("obat").select("id").eq("id", obat.id);
    expect(masihAda.data).toEqual([{ id: obat.id }]);
  });
});

// ---------------------------------------------------------------------------
// Selain Admin
// ---------------------------------------------------------------------------

describe("Selain Admin", () => {
  it("Kasir dan Staf nonaktif tidak bisa menambah obat", async () => {
    for (const staf of [kasir, nonaktif]) {
      const { error } = await staf.supabase.from("obat").insert(obatBaru(namaUnik()));
      expect(error?.code).toBe("42501");
    }
  });

  it("Kasir dan Staf nonaktif tidak bisa mengubah atau mengarsipkan obat", async () => {
    const obat = await tambahObatUji();
    for (const staf of [kasir, nonaktif]) {
      const ubah = await staf.supabase
        .from("obat")
        .update({ harga_jual: 1, stok: 999, diarsipkan: true })
        .eq("id", obat.id)
        .select("id");
      // RLS tidak menemukan baris yang boleh diubah: hasil kosong, tidak ada yang berubah.
      expect(ubah.error === null || ubah.error.code === "42501").toBe(true);
      expect(ubah.data ?? []).toEqual([]);
    }
    const { data } = await admin.supabase
      .from("obat")
      .select("harga_jual, stok, diarsipkan")
      .eq("id", obat.id)
      .single();
    expect(data).toEqual({ harga_jual: 5000, stok: 30, diarsipkan: false });
  });

  it("Pengunjung tidak bisa menambah, mengubah, atau membaca obat_kelola", async () => {
    const tambah = await pengunjung.from("obat").insert(obatBaru(namaUnik()));
    expect(tambah.error?.code).toBe("42501");

    const ubah = await pengunjung.from("obat").update({ harga_jual: 1 }).eq("slug", "uji-stok-21");
    expect(ubah.error?.code).toBe("42501");

    const baca = await pengunjung.from("obat_kelola").select("id");
    expect(baca.error?.code).toBe("42501");
  });

  it("Kasir tidak melihat obat yang diarsipkan di obat_kelola; Staf nonaktif tidak melihat apa pun", async () => {
    const kasirBaca = await kasir.supabase.from("obat_kelola").select("id").eq("diarsipkan", true);
    expect(kasirBaca.error).toBeNull();
    expect(kasirBaca.data).toEqual([]);

    const nonaktifBaca = await nonaktif.supabase.from("obat_kelola").select("id");
    expect(nonaktifBaca.error).toBeNull();
    expect(nonaktifBaca.data).toEqual([]);
  });
});
