// Tampilan Laporan: hanya menampilkan data yang sudah dihitung database (#12),
// sama polanya dengan PapanRingkasan (#11). Tata letaknya juga dipakai saat
// dicetak di kertas A4 (SPEC 4.9): menu dan formulir periode disembunyikan,
// judul periode tetap tercetak.
import { tulisRupiah } from "@/lib/katalog";
import { tulisHariTanggal, tulisPeriode, type IsiLaporan } from "@/lib/laporan";
import { apotek } from "@/lib/apotek";
import { tulisWaktuWib } from "@/lib/penjualan";
import { TombolCetakLaporan } from "./TombolCetakLaporan";
import styles from "./laporan.module.css";

export function PapanLaporan({ laporan }: { laporan: IsiLaporan }) {
  const judulPeriode = tulisPeriode(laporan.dari, laporan.sampai);

  return (
    <article className={styles.kertas} aria-labelledby="judul-laporan">
      <header className={styles.kepalaLaporan}>
        <p className={styles.namaApotek}>{apotek.nama}</p>
        <h2 id="judul-laporan" className={styles.judulLaporan}>
          Laporan pendapatan
        </h2>
        <p className={styles.periode}>{judulPeriode}</p>
        <p className={styles.dicetak}>Dibuat {tulisWaktuWib(new Date().toISOString())}</p>
      </header>

      {laporan.jumlah_penjualan === 0 ? (
        <div className={styles.kosong}>
          <p>Tidak ada Penjualan pada periode ini.</p>
          <p className={styles.keterangan}>
            Penjualan yang Dibatalkan tidak dihitung. Coba pilih periode lain.
          </p>
        </div>
      ) : (
        <>
          <div className={styles.angka}>
            <div className={styles.kotakAngka}>
              <p className={styles.labelAngka}>Total pendapatan</p>
              <p className={styles.nilaiAngka}>{tulisRupiah(laporan.pendapatan)}</p>
            </div>
            <div className={styles.kotakAngka}>
              <p className={styles.labelAngka}>Jumlah Penjualan</p>
              <p className={styles.nilaiAngka}>{laporan.jumlah_penjualan}</p>
            </div>
          </div>
          <p className={styles.keterangan}>Penjualan yang Dibatalkan tidak ikut dihitung. Tanggal menurut WIB.</p>

          <section className={styles.bagian} aria-labelledby="judul-per-hari">
            <h3 id="judul-per-hari" className={styles.judulBagian}>
              Rincian per hari
            </h3>
            <table className={styles.tabel}>
              <thead>
                <tr>
                  <th scope="col">Tanggal</th>
                  <th scope="col" className={styles.kanan}>
                    Penjualan
                  </th>
                  <th scope="col" className={styles.kanan}>
                    Pendapatan
                  </th>
                </tr>
              </thead>
              <tbody>
                {laporan.per_hari.map((h) => (
                  <tr key={h.tanggal}>
                    <td>{tulisHariTanggal(h.tanggal)}</td>
                    <td className={`${styles.kanan} ${styles.monospace}`}>{h.jumlah_penjualan}</td>
                    <td className={`${styles.kanan} ${styles.monospace}`}>{tulisRupiah(h.pendapatan)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Jumlah</th>
                  <td className={`${styles.kanan} ${styles.monospace}`}>{laporan.jumlah_penjualan}</td>
                  <td className={`${styles.kanan} ${styles.monospace}`}>{tulisRupiah(laporan.pendapatan)}</td>
                </tr>
              </tfoot>
            </table>
            {laporan.dari !== laporan.sampai && (
              <p className={styles.keterangan}>Hari tanpa Penjualan tidak ditampilkan.</p>
            )}
          </section>

          <section className={styles.bagian} aria-labelledby="judul-per-obat">
            <h3 id="judul-per-obat" className={styles.judulBagian}>
              Rincian per obat
            </h3>
            <table className={styles.tabel}>
              <thead>
                <tr>
                  <th scope="col" className={styles.kanan}>
                    No
                  </th>
                  <th scope="col">Obat</th>
                  <th scope="col" className={styles.kanan}>
                    Terjual
                  </th>
                  <th scope="col" className={styles.kanan}>
                    Pendapatan
                  </th>
                </tr>
              </thead>
              <tbody>
                {laporan.per_obat.map((o, i) => (
                  <tr key={o.obat_id}>
                    <td className={`${styles.kanan} ${styles.monospace}`}>{i + 1}</td>
                    <td>{o.nama}</td>
                    <td className={`${styles.kanan} ${styles.monospace}`}>
                      {o.jumlah} {o.satuan_jual}
                    </td>
                    <td className={`${styles.kanan} ${styles.monospace}`}>{tulisRupiah(o.pendapatan)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={styles.keterangan}>
              Urut dari pendapatan terbesar. Pendapatan memakai harga saat obat terjual.
            </p>
          </section>
        </>
      )}

      <TombolCetakLaporan />
    </article>
  );
}
