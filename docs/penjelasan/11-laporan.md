# Penjelasan kode: Laporan (tiket #12)

> Dokumen ini menjelaskan kode tiket #12 untuk orang yang belum pernah membuat aplikasi web. Istilah domain (Penjualan, Item penjualan, Dibatalkan) mengikuti [`CONTEXT.md`](../../CONTEXT.md). Istilah teknis lain ada di kamus [`KENAPA.md`](../KENAPA.md#kamus-istilah-teknis). Keputusan lengkapnya ada di [SPEC 4.4](../SPEC.md#44-fungsi-database).

## 1. Masalah yang diselesaikan

**M-04** di PRD: laporan pendapatan apotek masih disusun manual, menjumlahkan nota satu per satu. Lambat dan mudah salah hitung.

Sebelum tiket ini, halaman `/staf/laporan` masih kerangka bertuliskan "Dibangun di tiket #12". Admin hanya bisa melihat pendapatan **hari ini** di Ringkasan, dan Penjualan hari sebelumnya tidak bisa dilihat dalam bentuk ringkas.

## 2. Isi halaman

**Pilihan periode** di bagian atas:

| Pilihan | Artinya |
|---|---|
| Hari ini | Tanggal hari ini menurut WIB |
| Bulan ini | Tanggal 1 bulan ini sampai hari ini |
| Rentang tanggal | Tanggal awal dan akhir yang dipilih Admin, keduanya ikut dihitung |

Setelah menekan **Tampilkan**, muncul lembar Laporan:

- Judul: nama apotek, "Laporan pendapatan", periodenya (misalnya "1 Desember 2026 – 22 Desember 2026"), dan kapan Laporan dibuat.
- Dua kotak angka: **Total pendapatan** dan **Jumlah Penjualan**.
- **Rincian per hari**: tanggal, banyaknya Penjualan, dan pendapatan, dengan baris jumlah di bawah.
- **Rincian per obat**: obat, jumlah terjual (dengan Satuan jual), dan pendapatan, urut dari yang paling banyak menghasilkan uang. Dari sini Admin tahu obat mana yang paling laku (user story 58).
- Tombol **Cetak Laporan**.

Bila periode itu tidak ada Penjualan sama sekali, yang tampil bukan tabel kosong, melainkan kalimat "Tidak ada Penjualan pada periode ini."

## 3. Alur data

```
Admin memilih periode (browser)
        │  ?periode=bulan-ini  →  dari = 2026-12-01, sampai = 2026-12-22
        ▼
Halaman /staf/laporan (server Next.js)
        │  supabase.rpc("laporan_pendapatan", { dari, sampai })
        ▼
Fungsi database laporan_pendapatan
        │  1. pemanggil Admin aktif?            (bukan → ditolak)
        │  2. tanggal masuk akal?               (dari > sampai → ditolak)
        │  3. jumlahkan Penjualan "selesai" antara 00.00 WIB tanggal awal
        │     dan sebelum 00.00 WIB hari sesudah tanggal akhir
        │  4. kelompokkan per hari dan per obat
        ▼
Satu JSON berisi total, per_hari, per_obat  →  ditampilkan PapanLaporan
```

Semua angka dihitung **di database**, bukan di browser. Halaman hanya menampilkan.

> **RPC** (*remote procedure call*) = memanggil fungsi yang tinggal di database dari aplikasi. *Analogi:* menelepon bagian keuangan dan bertanya "berapa pemasukan bulan ini?"; yang menghitung mereka, kamu tinggal menerima jawabannya.

## 4. Tiga aturan yang dijaga database

**Hari menurut WIB, bukan UTC.** Server menyimpan waktu dalam UTC, 7 jam di belakang WIB. Penjualan pukul 00.30 WIB tanggal 6 tersimpan sebagai pukul 17.30 tanggal **5** UTC. Kalau batas harinya memakai UTC, Penjualan dini hari pindah ke hari sebelumnya. Fungsi ini memakai batas `Asia/Jakarta`, sama dengan Penjualan hari ini (#10) dan Ringkasan (#11).

**Penjualan Dibatalkan tidak dihitung** (F-14). Hanya Penjualan berstatus `selesai` yang dijumlahkan, di total, per hari, maupun per obat. Laporan menulis "Penjualan yang Dibatalkan tidak ikut dihitung" supaya Admin tidak menyangka angkanya salah.

**Harga saat terjual.** Pendapatan per obat diambil dari `subtotal` di Item penjualan, yaitu salinan harga waktu obat itu dijual. Jadi kalau Admin menaikkan harga di halaman Obat (#9), Laporan bulan lalu tidak ikut berubah (NF-06). Nama obat yang sudah diarsipkan tetap tertulis.

Selain itu, periode paling panjang **366 hari**, supaya satu permintaan tidak membuat database menghitung bertahun-tahun data sekaligus.

## 5. Siapa yang boleh

| Pelaku | Hasil |
|---|---|
| Admin aktif | Laporan tampil |
| Kasir, Staf nonaktif | Ditolak: "Hanya Admin yang bisa melihat Laporan." |
| Pengunjung | Tidak bisa memanggil fungsinya sama sekali |

Laporan pendapatan adalah wewenang Admin (PRD bagian 4). Penjaganya di dalam fungsi database, jadi walaupun Kasir mengetik alamat `/staf/laporan` atau memanggil fungsinya lewat DevTools, ia tetap ditolak.

## 6. Cetak A4

Tombol **Cetak Laporan** membuka jendela cetak browser. Aturan cetaknya ada di `laporan.module.css`:

- Kertas A4 tegak dengan margin 15 mm (`@page laporan`).
- Menu Area staf, formulir periode, dan tombol tidak ikut tercetak; yang tercetak hanya lembar Laporan beserta judul periodenya.
- Kepala tabel diulang di setiap halaman kertas bila tabelnya panjang.

Halaman cetaknya diberi nama `laporan`, terpisah dari halaman cetak `struk` (58 mm). Tanpa nama, aturan ukuran kertas Struk bisa ikut terpakai saat mencetak Laporan, karena Next.js tidak membuang CSS halaman sebelumnya saat pindah halaman (SPEC 4.9).

## 7. Tes otomatis

`tests/laporan.test.ts` membandingkan hasil fungsi dengan **penjumlahan yang dihitung tes itu sendiri** langsung dari tabel `penjualan` dan `item_penjualan` (ukuran M-04: "total di laporan sama dengan penjumlahan manual"):

- Total dan jumlah Penjualan kemarin sama persis dengan penjumlahan manual.
- Penjualan Dibatalkan tidak dihitung (tes membatalkan satu Penjualannya sendiri lebih dulu).
- Rentang kemarin sampai hari ini terpisah tepat per tanggal WIB. Penjumlahan manualnya memakai batas jam `+07:00`, cara yang berbeda dari database, jadi kalau database keliru memakai UTC, angkanya tidak akan cocok.
- Rincian per obat sama dengan penjumlahan Item penjualan, urut pendapatan terbesar, dan tetap menulis nama obat yang diarsipkan.
- Periode tanpa Penjualan mengembalikan 0.
- Penolakan dengan pesan kata per kata: tanggal awal setelah tanggal akhir, tanggal kosong, lebih dari 366 hari.
- Kasir, Staf nonaktif, dan Pengunjung ditolak.
