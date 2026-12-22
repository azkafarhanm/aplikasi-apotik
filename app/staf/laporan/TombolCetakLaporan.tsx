"use client";
// Tombol Cetak Laporan (A4). "use client" karena mencetak memakai
// window.print() milik browser. Ukuran kertasnya diatur di laporan.module.css
// (@page laporan), terpisah dari kertas 58 mm milik Struk (SPEC 4.9).
import styles from "./laporan.module.css";

export function TombolCetakLaporan() {
  return (
    <div className={`${styles.aksiCetak} ${styles.layarSaja}`}>
      <button type="button" className={styles.tombolUtama} onClick={() => window.print()}>
        Cetak Laporan
      </button>
      <span className={styles.keterangan}>Pilih kertas A4 di jendela cetak browser.</span>
    </div>
  );
}
