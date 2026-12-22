"use server";
// Server Action halaman Obat (Admin; tiket #9): menyimpan obat baru, menyimpan
// perubahan obat, serta Mengarsipkan dan Mengembalikan obat.
//
// Server Action bisa dipanggil langsung lewat internet, jadi tidak ada aturan
// keamanan yang dipercayakan ke sini. Pemeriksaan isian di sini hanya supaya
// pesannya jelas; yang benar-benar menolak adalah database: aturan kolom
// (harga > 0, stok >= 0, pilihan terbatas), izin per kolom, dan RLS "hanya
// Admin" (migrasi …_kelola_obat.sql, ADR 0003).
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import {
  mentahDariFormData,
  periksaIsianObat,
  type KolomObat,
  type MentahObat,
} from "@/lib/obat";
import { ambilStaf } from "@/lib/staf";
import { buatSupabaseServer } from "@/lib/supabase/server";

export type HasilSimpan = {
  /** Pesan umum di atas tombol Simpan. */
  pesan: string;
  /** Pesan per kolom, ditampilkan di bawah kolomnya. */
  galat: Partial<Record<KolomObat, string>>;
  /** Isian terakhir, supaya formulir tidak kosong lagi setelah ditolak. */
  mentah: MentahObat;
} | null;

const pesanSesiHabis = "Sesi masuk sudah berakhir. Muat ulang halaman, lalu masuk lagi.";
const pesanBukanAdmin = "Hanya Admin yang bisa mengubah data obat.";
const pesanGangguan = "Obat belum tersimpan karena gangguan. Coba lagi.";

/** Terjemahkan penolakan database ke bahasa sehari-hari. */
function pesanDariDatabase(kode: string | undefined): string {
  // 42501 = tidak punya izin (RLS / izin kolom): bukan Admin aktif.
  if (kode === "42501") {
    return pesanBukanAdmin;
  }
  // 23514 = melanggar aturan kolom (harga <= 0, stok < 0, pilihan di luar daftar).
  // Pemeriksaan formulir mestinya sudah menangkapnya lebih dulu.
  if (kode === "23514") {
    return "Ada isian yang tidak sesuai aturan. Periksa lagi formulirnya.";
  }
  return pesanGangguan;
}

/**
 * Simpan obat dari formulir. `id` kosong = obat baru; berisi = ubah obat itu.
 * Bila berhasil, Admin dibawa kembali ke daftar obat dengan pesan berhasil.
 */
export async function simpanObat(id: number | null, _sebelumnya: HasilSimpan, data: FormData): Promise<HasilSimpan> {
  const mentah = mentahDariFormData(data);

  const staf = await ambilStaf();
  if (!staf) {
    return { pesan: pesanSesiHabis, galat: {}, mentah };
  }

  const hasil = periksaIsianObat(mentah);
  if (!hasil.sah) {
    return { pesan: "Obat belum tersimpan. Perbaiki isian yang ditandai.", galat: hasil.galat, mentah };
  }

  const supabase = await buatSupabaseServer();
  let idTersimpan: number;

  if (id === null) {
    const { data: baris, error } = await supabase.from("obat").insert(hasil.isian).select("id").single();
    if (error || !baris) {
      console.error("Gagal menambah obat:", error?.code, error?.message);
      return { pesan: pesanDariDatabase(error?.code), galat: {}, mentah };
    }
    idTersimpan = baris.id;
  } else {
    if (!Number.isSafeInteger(id) || id <= 0) {
      return { pesan: "Obat tidak ditemukan. Kembali ke daftar obat.", galat: {}, mentah };
    }
    const { data: baris, error } = await supabase
      .from("obat")
      .update(hasil.isian)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) {
      console.error("Gagal mengubah obat:", error.code, error.message);
      return { pesan: pesanDariDatabase(error.code), galat: {}, mentah };
    }
    // RLS tidak memberi pesan galat untuk baris yang tidak boleh diubah; barisnya
    // hanya tidak ada. Jadi hasil kosong = bukan Admin, atau obatnya tidak ada.
    if (!baris) {
      return { pesan: `${pesanBukanAdmin} Bila Anda Admin, muat ulang halaman.`, galat: {}, mentah };
    }
    idTersimpan = baris.id;
  }

  redirect(`/staf/obat?tersimpan=${idTersimpan}`);
}

export type HasilArsip = { berhasil: true } | { berhasil: false; pesan: string };

/**
 * Arsipkan (arsip = true) atau Kembalikan (arsip = false) satu obat.
 * Tidak ada penghapusan: obat yang diarsipkan hanya disembunyikan dari Katalog
 * dan layar Jual, riwayat Penjualannya tetap utuh (aturan bisnis 7).
 */
export async function aturArsip(id: number, arsip: boolean): Promise<HasilArsip> {
  const staf = await ambilStaf();
  if (!staf) {
    return { berhasil: false, pesan: pesanSesiHabis };
  }
  if (!Number.isSafeInteger(id) || id <= 0 || typeof arsip !== "boolean") {
    return { berhasil: false, pesan: "Obat tidak ditemukan. Kembali ke daftar obat." };
  }

  const supabase = await buatSupabaseServer();
  const { data: baris, error } = await supabase
    .from("obat")
    .update({ diarsipkan: arsip })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Gagal mengubah arsip obat:", error.code, error.message);
    return { berhasil: false, pesan: pesanDariDatabase(error.code) };
  }
  if (!baris) {
    return { berhasil: false, pesan: pesanBukanAdmin };
  }

  refresh();
  return { berhasil: true };
}
