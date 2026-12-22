// Bentuk data dan aturan formulir halaman Obat (Admin; tiket #9, F-10, F-13).
//
// File ini dipakai di server (Server Action) dan di browser (formulir), jadi
// tidak boleh membawa kode khusus server.
//
// Pemeriksaan di sini hanya supaya pesan kesalahannya jelas dan muncul
// sebelum data dikirim. Penjaga sebenarnya tetap database: aturan kolom
// (harga > 0, stok >= 0, pilihan terbatas) dan RLS (hanya Admin) di migrasi
// …_katalog.sql dan …_kelola_obat.sql (ADR 0003).
import { tulisanBentuk, tulisanGolongan, tulisanKeluhan, type Golongan, type StatusStok } from "@/lib/katalog";

/** Satu baris tampilan `obat_kelola`. */
export type ObatKelola = {
  id: number;
  slug: string;
  nama: string;
  bentuk: string;
  keluhan: string;
  golongan: Golongan;
  satuan_jual: string;
  isi_per_satuan: string;
  kegunaan: string;
  harga_jual: number;
  harga_acuan: number | null;
  stok: number;
  tanggal_kedaluwarsa: string;
  diarsipkan: boolean;
  diubah_pada: string;
  status_stok: StatusStok;
  sudah_kedaluwarsa: boolean;
};

/** Isian formulir obat yang sudah diperiksa dan siap dikirim ke database. */
export type IsianObat = {
  nama: string;
  bentuk: string;
  keluhan: string;
  golongan: Golongan;
  satuan_jual: string;
  isi_per_satuan: string;
  kegunaan: string;
  harga_jual: number;
  harga_acuan: number | null;
  stok: number;
  tanggal_kedaluwarsa: string;
};

export type KolomObat = keyof IsianObat;

/** Nilai mentah formulir (semua berupa teks), dipakai untuk mengisi ulang formulir setelah ditolak. */
export type MentahObat = Record<KolomObat, string>;

// Pilihan terbatas: sama persis dengan aturan `check` kolom tabel obat
// (migrasi …_katalog.sql). Tulisannya memakai kamus yang sama dengan Katalog.
export const pilihanBentuk = Object.keys(tulisanBentuk);
export const pilihanKeluhan = Object.keys(tulisanKeluhan);
export const pilihanGolongan = Object.keys(tulisanGolongan) as Golongan[];
export const pilihanSatuanJual = ["strip", "botol", "tube", "sachet"];

/** Batas akal sehat, supaya salah ketik (misalnya kelebihan angka nol) tertangkap. */
export const hargaMaks = 10_000_000;
export const stokMaks = 100_000;
export const panjangNamaMaks = 100;
export const panjangIsiMaks = 40;
export const panjangKegunaanMaks = 200;

export const mentahKosong: MentahObat = {
  nama: "",
  bentuk: "",
  keluhan: "",
  golongan: "",
  satuan_jual: "",
  isi_per_satuan: "",
  kegunaan: "",
  harga_jual: "",
  harga_acuan: "",
  stok: "",
  tanggal_kedaluwarsa: "",
};

/** Data obat dari database → nilai awal formulir Ubah obat. */
export function mentahDariObat(obat: ObatKelola): MentahObat {
  return {
    nama: obat.nama,
    bentuk: obat.bentuk,
    keluhan: obat.keluhan,
    golongan: obat.golongan,
    satuan_jual: obat.satuan_jual,
    isi_per_satuan: obat.isi_per_satuan,
    kegunaan: obat.kegunaan,
    harga_jual: String(obat.harga_jual),
    harga_acuan: obat.harga_acuan === null ? "" : String(obat.harga_acuan),
    stok: String(obat.stok),
    tanggal_kedaluwarsa: obat.tanggal_kedaluwarsa,
  };
}

/** Ambil nilai formulir sebagai teks (FormData bisa berisi berkas, jadi dipastikan teks). */
export function mentahDariFormData(data: FormData): MentahObat {
  const mentah = { ...mentahKosong };
  for (const kolom of Object.keys(mentahKosong) as KolomObat[]) {
    const nilai = data.get(kolom);
    mentah[kolom] = typeof nilai === "string" ? nilai : "";
  }
  return mentah;
}

/**
 * "4.500", "4500", "Rp4.500" → 4500. Titik dan spasi diabaikan karena orang
 * Indonesia biasa menulis pemisah ribuan. Koma (desimal) ditolak: rupiah tidak
 * punya sen (SPEC 4.3).
 */
export function bacaRupiah(teks: string): number | null {
  const bersih = teks.trim().replace(/^rp/i, "").replace(/[.\s]/g, "");
  if (!/^\d+$/.test(bersih)) {
    return null;
  }
  return Number(bersih);
}

/** Bilangan bulat tanpa tanda, misalnya stok. */
function bacaBulat(teks: string): number | null {
  const bersih = teks.trim().replace(/[.\s]/g, "");
  if (!/^-?\d+$/.test(bersih)) {
    return null;
  }
  return Number(bersih);
}

/** "2027-03-31" yang benar-benar ada di kalender. */
function tanggalSah(teks: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(teks)) {
    return false;
  }
  const tanggal = new Date(`${teks}T00:00:00Z`);
  return !Number.isNaN(tanggal.getTime()) && tanggal.toISOString().slice(0, 10) === teks;
}

export type HasilPeriksa =
  | { sah: true; isian: IsianObat }
  | { sah: false; galat: Partial<Record<KolomObat, string>> };

/**
 * Memeriksa isian formulir obat dan mengembalikan pesan per kolom.
 * Pesannya bahasa sehari-hari dan menyebut apa yang harus diperbaiki.
 */
export function periksaIsianObat(mentah: MentahObat): HasilPeriksa {
  const galat: Partial<Record<KolomObat, string>> = {};

  const nama = mentah.nama.trim();
  if (nama === "") {
    galat.nama = "Isi nama obat, misalnya Parasetamol 500 mg.";
  } else if (nama.length > panjangNamaMaks) {
    galat.nama = `Nama obat paling panjang ${panjangNamaMaks} huruf.`;
  }

  if (!pilihanBentuk.includes(mentah.bentuk)) {
    galat.bentuk = "Pilih Bentuk obat.";
  }
  if (!pilihanKeluhan.includes(mentah.keluhan)) {
    galat.keluhan = "Pilih Keluhan.";
  }
  if (!(pilihanGolongan as string[]).includes(mentah.golongan)) {
    galat.golongan = "Pilih golongan obat.";
  }
  if (!pilihanSatuanJual.includes(mentah.satuan_jual)) {
    galat.satuan_jual = "Pilih Satuan jual.";
  }

  const isi = mentah.isi_per_satuan.trim();
  if (isi === "") {
    galat.isi_per_satuan = "Isi isi per satuan, misalnya 10 tablet atau 60 ml.";
  } else if (isi.length > panjangIsiMaks) {
    galat.isi_per_satuan = `Isi per satuan paling panjang ${panjangIsiMaks} huruf.`;
  }

  const kegunaan = mentah.kegunaan.trim();
  if (kegunaan === "") {
    galat.kegunaan = "Tulis kegunaan obat dalam satu kalimat singkat (tanpa dosis).";
  } else if (kegunaan.length > panjangKegunaanMaks) {
    galat.kegunaan = `Kegunaan paling panjang ${panjangKegunaanMaks} huruf.`;
  }

  const hargaJual = bacaRupiah(mentah.harga_jual);
  if (mentah.harga_jual.trim() === "") {
    galat.harga_jual = "Isi harga jual.";
  } else if (hargaJual === null) {
    galat.harga_jual = "Harga jual ditulis angka rupiah tanpa koma, misalnya 4500.";
  } else if (hargaJual <= 0) {
    galat.harga_jual = "Harga jual harus lebih dari Rp0.";
  } else if (hargaJual > hargaMaks) {
    galat.harga_jual = "Harga jual terlalu besar. Periksa lagi jumlah angka nolnya.";
  }

  // Harga acuan (HET) boleh kosong: tidak semua obat punya HET (aturan bisnis 5).
  let hargaAcuan: number | null = null;
  if (mentah.harga_acuan.trim() !== "") {
    hargaAcuan = bacaRupiah(mentah.harga_acuan);
    if (hargaAcuan === null) {
      galat.harga_acuan = "Harga acuan ditulis angka rupiah tanpa koma, atau dikosongkan.";
    } else if (hargaAcuan <= 0) {
      galat.harga_acuan = "Harga acuan harus lebih dari Rp0. Kosongkan bila obat ini tidak punya HET.";
    } else if (hargaAcuan > hargaMaks) {
      galat.harga_acuan = "Harga acuan terlalu besar. Periksa lagi jumlah angka nolnya.";
    }
  }

  const stok = bacaBulat(mentah.stok);
  if (mentah.stok.trim() === "") {
    galat.stok = "Isi stok. Tulis 0 bila obatnya sedang habis.";
  } else if (stok === null) {
    galat.stok = "Stok ditulis angka bulat, misalnya 25.";
  } else if (stok < 0) {
    galat.stok = "Stok tidak boleh kurang dari 0.";
  } else if (stok > stokMaks) {
    galat.stok = "Stok terlalu besar. Periksa lagi jumlah angka nolnya.";
  }

  if (mentah.tanggal_kedaluwarsa.trim() === "") {
    galat.tanggal_kedaluwarsa = "Isi tanggal kedaluwarsa terdekat (lihat kemasan).";
  } else if (!tanggalSah(mentah.tanggal_kedaluwarsa.trim())) {
    galat.tanggal_kedaluwarsa = "Tanggal kedaluwarsa tidak dikenali. Pilih lewat kalender.";
  }

  if (Object.keys(galat).length > 0) {
    return { sah: false, galat };
  }

  return {
    sah: true,
    isian: {
      nama,
      bentuk: mentah.bentuk,
      keluhan: mentah.keluhan,
      golongan: mentah.golongan as Golongan,
      satuan_jual: mentah.satuan_jual,
      isi_per_satuan: isi,
      kegunaan,
      harga_jual: hargaJual!,
      harga_acuan: hargaAcuan,
      stok: stok!,
      tanggal_kedaluwarsa: mentah.tanggal_kedaluwarsa.trim(),
    },
  };
}

/**
 * Peringatan HET (F-13, M-05): harga jual di atas harga acuan TIDAK dilarang,
 * hanya diperingatkan, karena Admin bisa punya alasan sah (misalnya harga beli
 * naik). Mengembalikan teks peringatan, atau null bila tidak perlu.
 */
export function peringatanHet(hargaJual: number | null, hargaAcuan: number | null): string | null {
  if (hargaJual === null || hargaAcuan === null || hargaJual <= hargaAcuan) {
    return null;
  }
  return `Harga jual melebihi HET (Rp${hargaAcuan.toLocaleString("id-ID")}).`;
}

/** Saringan daftar obat di /staf/obat. */
export type SaringanObat = "aktif" | "diarsipkan" | "semua";

export const tulisanSaringan: Record<SaringanObat, string> = {
  aktif: "Aktif",
  diarsipkan: "Diarsipkan",
  semua: "Semua",
};

export function bacaSaringan(nilai: unknown): SaringanObat {
  return nilai === "diarsipkan" || nilai === "semua" ? nilai : "aktif";
}
