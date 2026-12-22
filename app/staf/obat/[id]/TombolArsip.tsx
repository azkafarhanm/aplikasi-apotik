"use client";
// Tombol Arsipkan / Kembalikan dengan jendela konfirmasi (tiket #9, F-10,
// NF-03, user story 54, 55, 64). Tidak ada tombol hapus: obat yang tidak
// dijual lagi diarsipkan supaya riwayat Penjualannya tetap utuh (aturan
// bisnis 7). Polanya sama dengan jendela Pembatalan (#13).
import { useEffect, useRef, useState, useTransition } from "react";
import { aturArsip } from "../aksi";
import styles from "../obat.module.css";

export function TombolArsip({ id, nama, diarsipkan }: { id: number; nama: string; diarsipkan: boolean }) {
  const [terbuka, setTerbuka] = useState(false);
  const [pesanBerhasil, setPesanBerhasil] = useState<string | null>(null);

  return (
    <section className={styles.zonaArsip} aria-labelledby="judul-arsip">
      <h2 id="judul-arsip" className={styles.judulKecil}>
        {diarsipkan ? "Kembalikan obat" : "Arsipkan obat"}
      </h2>
      <p className={styles.keterangan}>
        {diarsipkan
          ? "Obat yang dikembalikan tampil lagi di Katalog dan layar Jual dengan data di atas."
          : "Obat yang diarsipkan hilang dari Katalog dan layar Jual, tetapi riwayat Penjualannya tetap tersimpan. Bisa dikembalikan kapan saja."}
      </p>
      {pesanBerhasil && (
        <p className={styles.berhasil} role="status">
          {pesanBerhasil}
        </p>
      )}
      <button
        type="button"
        className={styles.tombolGelap}
        onClick={() => {
          setPesanBerhasil(null);
          setTerbuka(true);
        }}
      >
        {diarsipkan ? "Kembalikan…" : "Arsipkan…"}
      </button>

      {terbuka && (
        <JendelaArsip
          id={id}
          nama={nama}
          arsipkan={!diarsipkan}
          onTutup={() => setTerbuka(false)}
          onBerhasil={(pesan) => {
            setTerbuka(false);
            setPesanBerhasil(pesan);
          }}
        />
      )}
    </section>
  );
}

function JendelaArsip({
  id,
  nama,
  arsipkan,
  onTutup,
  onBerhasil,
}: {
  id: number;
  nama: string;
  arsipkan: boolean;
  onTutup: () => void;
  onBerhasil: (pesan: string) => void;
}) {
  const jendela = useRef<HTMLDialogElement>(null);
  const tombolBatal = useRef<HTMLButtonElement>(null);
  const [pesanGagal, setPesanGagal] = useState<string | null>(null);
  const [sedangMenyimpan, mulaiMenyimpan] = useTransition();

  useEffect(() => {
    const dialog = jendela.current;
    if (!dialog) {
      return;
    }
    dialog.showModal();
    // Fokus awal di tombol yang aman, supaya Enter tidak langsung mengarsipkan.
    tombolBatal.current?.focus();
    return () => dialog.close();
  }, []);

  function yakin() {
    setPesanGagal(null);
    mulaiMenyimpan(async () => {
      const hasil = await aturArsip(id, arsipkan);
      if (hasil.berhasil) {
        onBerhasil(
          arsipkan
            ? `${nama} diarsipkan. Obat ini tidak tampil lagi di Katalog dan layar Jual.`
            : `${nama} dikembalikan dan tampil lagi di Katalog dan layar Jual.`,
        );
      } else {
        setPesanGagal(hasil.pesan);
      }
    });
  }

  return (
    <dialog
      ref={jendela}
      className={styles.jendela}
      aria-labelledby="judul-jendela-arsip"
      onCancel={(event) => {
        event.preventDefault();
        if (!sedangMenyimpan) {
          onTutup();
        }
      }}
    >
      <h2 id="judul-jendela-arsip" className={styles.jendelaJudul}>
        {arsipkan ? `Arsipkan ${nama}?` : `Kembalikan ${nama}?`}
      </h2>
      <p className={styles.keterangan}>
        {arsipkan
          ? "Pengunjung tidak bisa melihatnya di Katalog dan Kasir tidak bisa menjualnya. Penjualan lama tetap tercatat lengkap."
          : "Obat ini akan tampil lagi di Katalog dan bisa dijual di layar Jual."}
      </p>

      {pesanGagal && (
        <p className={styles.gagal} role="alert">
          {pesanGagal}
        </p>
      )}

      <div className={styles.aksi}>
        <button type="button" className={styles.tombolGelap} onClick={yakin} disabled={sedangMenyimpan}>
          {sedangMenyimpan ? "Menyimpan…" : arsipkan ? "Ya, arsipkan" : "Ya, kembalikan"}
        </button>
        <button
          type="button"
          ref={tombolBatal}
          className={styles.tombolKedua}
          onClick={onTutup}
          disabled={sedangMenyimpan}
        >
          Jangan
        </button>
      </div>
    </dialog>
  );
}
