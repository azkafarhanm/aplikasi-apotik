// /staf/obat: daftar obat untuk Admin (tiket #9, F-10, SPEC 4.2).
//
// Isinya dibaca dari tampilan obat_kelola: semua obat, termasuk yang
// diarsipkan, beserta Status stok yang dihitung database (fungsi yang sama
// dengan Katalog dan layar Jual). Saringan dan pencarian ditulis di alamat
// (?saring=...&cari=...), jadi bisa dibuka ulang dan tombol Kembali bekerja.
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { tulisanStatusStok, tulisRupiah } from "@/lib/katalog";
import { bacaSaringan, tulisanSaringan, type ObatKelola, type SaringanObat } from "@/lib/obat";
import { tulisTanggalSingkat } from "@/lib/ringkasan";
import { wajibAdmin } from "@/lib/staf";
import { buatSupabaseServer } from "@/lib/supabase/server";
import stylesStaf from "@/app/staf/staf.module.css";
import styles from "./obat.module.css";

export default function HalamanObat(props: PageProps<"/staf/obat">) {
  return (
    <>
      <div className={styles.kepala}>
        <h1 className={stylesStaf.judul}>Obat</h1>
        <Link href="/staf/obat/baru" className={styles.tombolUtama}>
          + Obat baru
        </Link>
      </div>
      <Suspense fallback={<p>Memuat daftar obat…</p>}>
        <DaftarObat {...props} />
      </Suspense>
    </>
  );
}

async function DaftarObat({ searchParams }: PageProps<"/staf/obat">) {
  await wajibAdmin();
  // Selalu dibaca ulang: stok berubah setiap ada Penjualan.
  await connection();

  const alamat = await searchParams;
  const saring = bacaSaringan(alamat.saring);
  const cari = typeof alamat.cari === "string" ? alamat.cari.trim().slice(0, 60) : "";
  const idTersimpan = typeof alamat.tersimpan === "string" ? Number(alamat.tersimpan) : null;

  let daftar: ObatKelola[];
  try {
    daftar = await ambilDaftarObat(saring, cari);
  } catch (galat) {
    console.error(galat);
    return <p role="alert">Daftar obat sedang tidak bisa dimuat. Coba muat ulang halaman sebentar lagi.</p>;
  }

  const tersimpan = idTersimpan ? daftar.find((o) => o.id === idTersimpan) : undefined;

  return (
    <>
      {tersimpan && (
        <p className={styles.berhasil} role="status">
          {tersimpan.nama} tersimpan. Katalog dan layar Jual langsung memakai data terbaru.
        </p>
      )}

      <form className={styles.saringan} role="search">
        <div className={styles.tabSaring} role="group" aria-label="Saring obat">
          {(Object.keys(tulisanSaringan) as SaringanObat[]).map((nilai) => (
            <Link
              key={nilai}
              href={{ pathname: "/staf/obat", query: { saring: nilai, ...(cari ? { cari } : {}) } }}
              className={styles.pilihSaring}
              aria-current={saring === nilai ? "true" : undefined}
            >
              {tulisanSaringan[nilai]}
            </Link>
          ))}
        </div>
        <input type="hidden" name="saring" value={saring} />
        <label htmlFor="cari-obat" className={styles.tersembunyi}>
          Cari nama obat
        </label>
        <input
          id="cari-obat"
          name="cari"
          type="search"
          defaultValue={cari}
          placeholder="Cari nama obat…"
          className={styles.kotakCari}
        />
        <button type="submit" className={styles.tombolKedua}>
          Cari
        </button>
      </form>

      <p className={styles.jumlah}>
        <strong>{daftar.length}</strong> obat {saring !== "semua" && tulisanSaringan[saring].toLowerCase()}
        {cari && <> dengan nama mengandung “{cari}”</>}
      </p>

      {daftar.length === 0 ? (
        <div className={styles.kosong}>
          <p>{cari ? "Tidak ada obat yang cocok dengan pencarian ini." : "Belum ada obat di daftar ini."}</p>
        </div>
      ) : (
        <div className={styles.bungkusTabel}>
          <table className={styles.tabel}>
            <thead>
              <tr>
                <th scope="col">Nama</th>
                <th scope="col" className={styles.kanan}>
                  Stok
                </th>
                <th scope="col">Status stok</th>
                <th scope="col" className={styles.kanan}>
                  Harga jual
                </th>
                <th scope="col" className={styles.kanan}>
                  Harga acuan
                </th>
                <th scope="col">Kedaluwarsa</th>
                <th scope="col">
                  <span className={styles.tersembunyi}>Ubah</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((o) => (
                <tr key={o.id} className={o.diarsipkan ? styles.diarsipkan : undefined}>
                  <td>
                    <span className={styles.namaObat}>{o.nama}</span>
                    {o.diarsipkan && <span className={styles.labelArsip}>Diarsipkan</span>}
                    <span className={styles.satuan}>
                      per {o.satuan_jual} · {o.isi_per_satuan}
                    </span>
                  </td>
                  <td className={`${styles.kanan} ${styles.angka}`}>{o.stok}</td>
                  <td>
                    <span className={`${styles.status} ${styles[o.status_stok]}`}>
                      {tulisanStatusStok[o.status_stok]}
                    </span>
                  </td>
                  <td className={`${styles.kanan} ${styles.angka}`}>
                    {tulisRupiah(o.harga_jual)}
                    {o.harga_acuan !== null && o.harga_jual > o.harga_acuan && (
                      <span className={styles.tandaHet} title="Harga jual melebihi HET">
                        Melebihi HET
                      </span>
                    )}
                  </td>
                  <td className={`${styles.kanan} ${styles.angka}`}>
                    {o.harga_acuan === null ? "–" : tulisRupiah(o.harga_acuan)}
                  </td>
                  <td className={o.sudah_kedaluwarsa ? styles.lewat : undefined}>
                    {tulisTanggalSingkat(o.tanggal_kedaluwarsa)}
                    {o.sudah_kedaluwarsa && <span className={styles.satuan}>Sudah kedaluwarsa</span>}
                  </td>
                  <td>
                    <Link href={`/staf/obat/${o.id}`} className={styles.ubah} aria-label={`Ubah ${o.nama}`}>
                      Ubah
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/** Daftar obat sesuai saringan, urut nama. RLS: hanya Admin yang melihat semuanya. */
async function ambilDaftarObat(saring: SaringanObat, cari: string): Promise<ObatKelola[]> {
  const supabase = await buatSupabaseServer();
  let kueri = supabase.from("obat_kelola").select("*").order("nama");

  if (saring === "aktif") {
    kueri = kueri.eq("diarsipkan", false);
  } else if (saring === "diarsipkan") {
    kueri = kueri.eq("diarsipkan", true);
  }
  if (cari) {
    // Tanda % dan _ punya arti khusus di ilike; dibuang supaya dicari apa adanya.
    kueri = kueri.ilike("nama", `%${cari.replace(/[%_\\]/g, "")}%`);
  }

  const { data, error } = await kueri;
  if (error) {
    throw new Error(`Gagal membaca daftar obat: ${error.message}`);
  }
  return data as ObatKelola[];
}
