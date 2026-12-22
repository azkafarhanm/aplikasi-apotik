// /staf/laporan: Laporan pendapatan per periode, siap cetak A4 (khusus Admin;
// tiket #12, F-11, M-04, SPEC 4.2 dan 4.9).
//
// Admin memilih periode (Hari ini / Bulan ini / Rentang tanggal). Pilihannya
// ditulis di alamat (?periode=…&dari=…&sampai=…), jadi Laporan bisa dibuka
// ulang dan dicetak lagi. Semua angka dihitung fungsi database
// laporan_pendapatan (SPEC 4.4): tanggal menurut WIB, Penjualan Dibatalkan
// tidak dihitung, dan hanya Admin yang diizinkan.
import { Suspense } from "react";
import { connection } from "next/server";
import { bacaPeriode, tulisanPeriode, type IsiLaporan, type JenisPeriode } from "@/lib/laporan";
import { wajibAdmin } from "@/lib/staf";
import { buatSupabaseServer } from "@/lib/supabase/server";
import stylesStaf from "@/app/staf/staf.module.css";
import { PapanLaporan } from "./PapanLaporan";
import styles from "./laporan.module.css";

export default function HalamanLaporan(props: PageProps<"/staf/laporan">) {
  return (
    <>
      <h1 className={`${stylesStaf.judul} ${styles.layarSaja}`}>Laporan</h1>
      <Suspense fallback={<p>Memuat Laporan…</p>}>
        <IsiHalaman {...props} />
      </Suspense>
    </>
  );
}

async function IsiHalaman({ searchParams }: PageProps<"/staf/laporan">) {
  await wajibAdmin();
  // Selalu dihitung ulang: Penjualan hari ini terus bertambah.
  await connection();

  const periode = bacaPeriode(await searchParams);

  let laporan: IsiLaporan | null = null;
  let pesanTolak: string | null = null;
  try {
    const hasil = await ambilLaporan(periode.dari, periode.sampai);
    if ("pesan" in hasil) {
      pesanTolak = hasil.pesan;
    } else {
      laporan = hasil;
    }
  } catch (galat) {
    console.error(galat);
    pesanTolak = "Laporan sedang tidak bisa dimuat. Coba muat ulang halaman sebentar lagi.";
  }

  return (
    <>
      <form className={`${styles.pilihPeriode} ${styles.layarSaja}`} aria-label="Pilih periode Laporan">
        <fieldset className={styles.jenisPeriode}>
          <legend className={styles.tersembunyi}>Periode</legend>
          {(Object.keys(tulisanPeriode) as JenisPeriode[]).map((jenis) => (
            <label key={jenis} className={styles.opsi}>
              <input type="radio" name="periode" value={jenis} defaultChecked={periode.jenis === jenis} />
              {tulisanPeriode[jenis]}
            </label>
          ))}
        </fieldset>
        <div className={styles.rentang}>
          <label>
            Dari
            <input type="date" name="dari" defaultValue={periode.dari} />
          </label>
          <label>
            Sampai
            <input type="date" name="sampai" defaultValue={periode.sampai} />
          </label>
          <span className={styles.keterangan}>Tanggal dipakai bila memilih Rentang tanggal.</span>
        </div>
        <button type="submit" className={styles.tombolUtama}>
          Tampilkan
        </button>
      </form>

      {pesanTolak ? (
        <p className={styles.gagal} role="alert">
          {pesanTolak}
        </p>
      ) : (
        laporan && <PapanLaporan laporan={laporan} />
      )}
    </>
  );
}

/**
 * Laporan untuk satu periode. Penolakan dari aturan Laporan (RAISE EXCEPTION,
 * kode P0001) dikembalikan sebagai pesan yang bisa langsung ditampilkan,
 * misalnya "Tanggal awal tidak boleh setelah tanggal akhir."
 */
async function ambilLaporan(dari: string, sampai: string): Promise<IsiLaporan | { pesan: string }> {
  const supabase = await buatSupabaseServer();
  const { data, error } = await supabase.rpc("laporan_pendapatan", {
    dari: dari || null,
    sampai: sampai || null,
  });

  if (error) {
    if (error.code === "P0001") {
      return { pesan: error.message };
    }
    throw new Error(`Gagal membaca Laporan: ${error.message}`);
  }
  return data as IsiLaporan;
}
