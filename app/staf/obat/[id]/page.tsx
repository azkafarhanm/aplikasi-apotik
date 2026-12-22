// /staf/obat/[id]: ubah, Arsipkan, atau Kembalikan satu obat (Admin; tiket #9,
// F-10, F-13, SPEC 4.2 dan 4.10).
//
// Datanya dibaca dari tampilan obat_kelola, jadi obat yang diarsipkan tetap
// bisa dibuka di sini (untuk dikembalikan). RLS menentukan siapa yang boleh
// membacanya: selain Admin, hasilnya kosong dan tampil "tidak ditemukan".
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { mentahDariObat, type ObatKelola } from "@/lib/obat";
import { tulisanStatusStok } from "@/lib/katalog";
import { wajibAdmin } from "@/lib/staf";
import { buatSupabaseServer } from "@/lib/supabase/server";
import stylesStaf from "@/app/staf/staf.module.css";
import styles from "../obat.module.css";
import { FormObat } from "../FormObat";
import { TombolArsip } from "./TombolArsip";

export default function HalamanUbahObat(props: PageProps<"/staf/obat/[id]">) {
  return (
    <Suspense fallback={<p>Memuat obat…</p>}>
      <IsiHalaman {...props} />
    </Suspense>
  );
}

async function IsiHalaman({ params }: PageProps<"/staf/obat/[id]">) {
  await wajibAdmin();
  await connection();

  const { id: teksId } = await params;
  const id = /^\d{1,12}$/.test(teksId) ? Number(teksId) : null;

  let obat: ObatKelola | null = null;
  if (id !== null) {
    try {
      obat = await ambilObat(id);
    } catch (galat) {
      console.error(galat);
      return <p role="alert">Data obat sedang tidak bisa dimuat. Coba muat ulang halaman sebentar lagi.</p>;
    }
  }

  if (!obat) {
    return (
      <>
        <h1 className={stylesStaf.judul}>Obat tidak ditemukan</h1>
        <p>
          <Link href="/staf/obat" className={styles.ubah}>
            Kembali ke daftar obat
          </Link>
        </p>
      </>
    );
  }

  return (
    <>
      <h1 className={stylesStaf.judul}>
        Ubah {obat.nama}
        {obat.diarsipkan && <span className={styles.labelArsip}>Diarsipkan</span>}
      </h1>
      <p className={styles.pengantar}>
        Status stok saat ini: <strong>{tulisanStatusStok[obat.status_stok]}</strong>
        {obat.diarsipkan
          ? ". Obat ini tidak tampil di Katalog dan layar Jual sampai dikembalikan."
          : ". Perubahan langsung terlihat di Katalog dan layar Jual. Harga di Penjualan yang sudah tercatat tidak ikut berubah."}
      </p>

      <FormObat id={obat.id} awal={mentahDariObat(obat)} slug={obat.slug} />

      <TombolArsip id={obat.id} nama={obat.nama} diarsipkan={obat.diarsipkan} />
    </>
  );
}

async function ambilObat(id: number): Promise<ObatKelola | null> {
  const supabase = await buatSupabaseServer();
  const { data, error } = await supabase.from("obat_kelola").select("*").eq("id", id).maybeSingle();
  if (error) {
    throw new Error(`Gagal membaca obat ${id}: ${error.message}`);
  }
  return data as ObatKelola | null;
}
