// /staf/obat/baru: formulir obat baru (Admin; tiket #9, F-10, F-13).
// Slug (alamat Katalog) dibuat otomatis oleh database dari nama obat.
import { Suspense } from "react";
import { wajibAdmin } from "@/lib/staf";
import { mentahKosong } from "@/lib/obat";
import stylesStaf from "@/app/staf/staf.module.css";
import styles from "../obat.module.css";
import { FormObat } from "../FormObat";

export default function HalamanObatBaru() {
  return (
    <>
      <h1 className={stylesStaf.judul}>Obat baru</h1>
      <p className={styles.pengantar}>
        Obat yang disimpan langsung muncul di Katalog dan layar Jual. Semua kolom wajib diisi, kecuali harga acuan.
      </p>
      <Suspense fallback={<p>Memuat formulir…</p>}>
        <IsiHalaman />
      </Suspense>
    </>
  );
}

async function IsiHalaman() {
  await wajibAdmin();
  return <FormObat id={null} awal={mentahKosong} />;
}
