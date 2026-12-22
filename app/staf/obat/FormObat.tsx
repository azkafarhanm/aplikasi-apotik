"use client";
// Formulir obat baru dan Ubah obat (Admin; tiket #9, F-10, F-13, SPEC 4.10).
//
// "use client" hanya untuk dua hal: peringatan HET yang muncul sambil
// mengetik, dan menampilkan pesan penolakan tanpa memuat ulang halaman.
// Penyimpanannya tetap di server (aksi.ts) dan dijaga database.
import Link from "next/link";
import { useActionState, useState } from "react";
import { tulisanBentuk, tulisanGolongan, tulisanKeluhan } from "@/lib/katalog";
import {
  bacaRupiah,
  panjangIsiMaks,
  panjangKegunaanMaks,
  panjangNamaMaks,
  peringatanHet,
  pilihanBentuk,
  pilihanGolongan,
  pilihanKeluhan,
  pilihanSatuanJual,
  type KolomObat,
  type MentahObat,
} from "@/lib/obat";
import { simpanObat, type HasilSimpan } from "./aksi";
import styles from "./obat.module.css";

export function FormObat({
  id,
  awal,
  slug,
}: {
  /** null = obat baru. */
  id: number | null;
  awal: MentahObat;
  /** Alamat Katalog obat ini (hanya untuk Ubah obat). */
  slug?: string;
}) {
  const [hasil, kirim, sedangMenyimpan] = useActionState<HasilSimpan, FormData>(simpanObat.bind(null, id), null);
  const isian = hasil?.mentah ?? awal;

  // Harga dipantau supaya peringatan HET bisa muncul sambil mengetik (F-13).
  const [hargaJual, setHargaJual] = useState(isian.harga_jual);
  const [hargaAcuan, setHargaAcuan] = useState(isian.harga_acuan);
  const het = peringatanHet(bacaRupiah(hargaJual), hargaAcuan.trim() === "" ? null : bacaRupiah(hargaAcuan));

  const galat = (kolom: KolomObat) => hasil?.galat[kolom];

  return (
    // key: setelah ditolak, kolom diisi ulang dengan isian terakhir.
    <form action={kirim} className={styles.form} key={hasil ? JSON.stringify(hasil.mentah) : "awal"} noValidate>
      {hasil && (
        <p className={styles.gagal} role="alert">
          {hasil.pesan}
        </p>
      )}

      <fieldset className={styles.kelompok}>
        <legend>Identitas obat</legend>

        <Kolom label="Nama obat" nama="nama" galat={galat("nama")} lebar>
          <input
            id="nama"
            name="nama"
            type="text"
            defaultValue={isian.nama}
            maxLength={panjangNamaMaks}
            placeholder="Parasetamol 500 mg"
            autoFocus={id === null}
            aria-invalid={!!galat("nama")}
            aria-describedby={galat("nama") ? "galat-nama" : slug ? "keterangan-nama" : undefined}
          />
          {slug && (
            <span id="keterangan-nama" className={styles.keterangan}>
              Alamat Katalog tetap /obat/{slug} walau nama diubah.
            </span>
          )}
        </Kolom>

        <Kolom label="Bentuk" nama="bentuk" galat={galat("bentuk")}>
          <Pilihan nama="bentuk" awal={isian.bentuk} pilihan={pilihanBentuk} tulisan={tulisanBentuk} galat={galat("bentuk")} />
        </Kolom>

        <Kolom label="Keluhan" nama="keluhan" galat={galat("keluhan")}>
          <Pilihan
            nama="keluhan"
            awal={isian.keluhan}
            pilihan={pilihanKeluhan}
            tulisan={tulisanKeluhan}
            galat={galat("keluhan")}
          />
        </Kolom>

        <Kolom label="Golongan" nama="golongan" galat={galat("golongan")}>
          <Pilihan
            nama="golongan"
            awal={isian.golongan}
            pilihan={pilihanGolongan}
            tulisan={tulisanGolongan}
            galat={galat("golongan")}
          />
        </Kolom>

        <Kolom label="Kegunaan" nama="kegunaan" galat={galat("kegunaan")} lebar>
          <textarea
            id="kegunaan"
            name="kegunaan"
            rows={2}
            defaultValue={isian.kegunaan}
            maxLength={panjangKegunaanMaks}
            placeholder="Meredakan demam dan nyeri ringan."
            aria-invalid={!!galat("kegunaan")}
            aria-describedby={galat("kegunaan") ? "galat-kegunaan" : "keterangan-kegunaan"}
          />
          <span id="keterangan-kegunaan" className={styles.keterangan}>
            Satu kalimat singkat, tanpa dosis. Tampil di Katalog.
          </span>
        </Kolom>
      </fieldset>

      <fieldset className={styles.kelompok}>
        <legend>Satuan, harga, dan stok</legend>

        <Kolom label="Satuan jual" nama="satuan_jual" galat={galat("satuan_jual")}>
          <Pilihan
            nama="satuan_jual"
            awal={isian.satuan_jual}
            pilihan={pilihanSatuanJual}
            tulisan={Object.fromEntries(pilihanSatuanJual.map((s) => [s, s[0].toUpperCase() + s.slice(1)]))}
            galat={galat("satuan_jual")}
          />
        </Kolom>

        <Kolom label="Isi per satuan" nama="isi_per_satuan" galat={galat("isi_per_satuan")}>
          <input
            id="isi_per_satuan"
            name="isi_per_satuan"
            type="text"
            defaultValue={isian.isi_per_satuan}
            maxLength={panjangIsiMaks}
            placeholder="10 tablet"
            aria-invalid={!!galat("isi_per_satuan")}
            aria-describedby={galat("isi_per_satuan") ? "galat-isi_per_satuan" : undefined}
          />
        </Kolom>

        <Kolom label="Harga jual (Rp)" nama="harga_jual" galat={galat("harga_jual")}>
          <input
            id="harga_jual"
            name="harga_jual"
            type="text"
            inputMode="numeric"
            className={styles.angka}
            defaultValue={isian.harga_jual}
            onChange={(e) => setHargaJual(e.target.value)}
            placeholder="4500"
            aria-invalid={!!galat("harga_jual")}
            aria-describedby={[galat("harga_jual") ? "galat-harga_jual" : "", het ? "peringatan-het" : ""]
              .filter(Boolean)
              .join(" ") || undefined}
          />
        </Kolom>

        <Kolom label="Harga acuan / HET (Rp)" nama="harga_acuan" galat={galat("harga_acuan")}>
          <input
            id="harga_acuan"
            name="harga_acuan"
            type="text"
            inputMode="numeric"
            className={styles.angka}
            defaultValue={isian.harga_acuan}
            onChange={(e) => setHargaAcuan(e.target.value)}
            placeholder="Boleh kosong"
            aria-invalid={!!galat("harga_acuan")}
            aria-describedby={galat("harga_acuan") ? "galat-harga_acuan" : "keterangan-acuan"}
          />
          <span id="keterangan-acuan" className={styles.keterangan}>
            Kosongkan bila obat ini tidak punya HET.
          </span>
        </Kolom>

        {het && (
          <p id="peringatan-het" className={styles.peringatan} role="status">
            {het} Tetap bisa disimpan.
          </p>
        )}

        <Kolom label="Stok" nama="stok" galat={galat("stok")}>
          <input
            id="stok"
            name="stok"
            type="text"
            inputMode="numeric"
            className={styles.angka}
            defaultValue={isian.stok}
            placeholder="0"
            aria-invalid={!!galat("stok")}
            aria-describedby={galat("stok") ? "galat-stok" : "keterangan-stok"}
          />
          <span id="keterangan-stok" className={styles.keterangan}>
            Jumlah dalam Satuan jual. Saat barang datang, tulis jumlah barunya.
          </span>
        </Kolom>

        <Kolom label="Tanggal kedaluwarsa" nama="tanggal_kedaluwarsa" galat={galat("tanggal_kedaluwarsa")}>
          <input
            id="tanggal_kedaluwarsa"
            name="tanggal_kedaluwarsa"
            type="date"
            defaultValue={isian.tanggal_kedaluwarsa}
            aria-invalid={!!galat("tanggal_kedaluwarsa")}
            aria-describedby={galat("tanggal_kedaluwarsa") ? "galat-tanggal_kedaluwarsa" : "keterangan-tanggal"}
          />
          <span id="keterangan-tanggal" className={styles.keterangan}>
            Tanggal terdekat di antara kemasan yang ada di rak.
          </span>
        </Kolom>
      </fieldset>

      <div className={styles.aksi}>
        <button type="submit" className={styles.tombolUtama} disabled={sedangMenyimpan}>
          {sedangMenyimpan ? "Menyimpan…" : id === null ? "Simpan obat baru" : "Simpan perubahan"}
        </button>
        <Link href="/staf/obat" className={styles.tombolKedua}>
          Kembali ke daftar
        </Link>
      </div>
    </form>
  );
}

function Kolom({
  label,
  nama,
  galat,
  lebar,
  children,
}: {
  label: string;
  nama: KolomObat;
  galat?: string;
  lebar?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`${styles.kolom} ${lebar ? styles.kolomLebar : ""} ${galat ? styles.kolomSalah : ""}`}>
      <label htmlFor={nama} className={styles.label}>
        {label}
      </label>
      {children}
      {galat && (
        <span id={`galat-${nama}`} className={styles.pesanKolom}>
          {galat}
        </span>
      )}
    </div>
  );
}

function Pilihan({
  nama,
  awal,
  pilihan,
  tulisan,
  galat,
}: {
  nama: KolomObat;
  awal: string;
  pilihan: string[];
  tulisan: Record<string, string>;
  galat?: string;
}) {
  return (
    <select
      id={nama}
      name={nama}
      defaultValue={awal}
      aria-invalid={!!galat}
      aria-describedby={galat ? `galat-${nama}` : undefined}
    >
      <option value="" disabled>
        Pilih…
      </option>
      {pilihan.map((nilai) => (
        <option key={nilai} value={nilai}>
          {tulisan[nilai] ?? nilai}
        </option>
      ))}
    </select>
  );
}
