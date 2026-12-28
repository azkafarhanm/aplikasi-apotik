# Sesi 13: uji black-box, perbaikan bug, dan optimasi

Tugas Project Case Sesi 13 (Perencanaan dan Penjadwalan Project PL): lakukan
black-box testing, lalu perbaiki bug dan optimasi performa website. Diuji di
https://apotikku.vercel.app pada 29 Des 2026 (sebelum perbaikan), dari sisi
Pengunjung dan penjaga Area staf. Fitur Staf yang mengubah data tidak diuji
manual di produksi, karena sudah ditutup tes otomatis di GitHub Actions
(project apotikku-uji).

## Kasus uji black-box

| No | Fitur | Masukan / langkah | Yang diharapkan | Hasil |
|---|---|---|---|---|
| 1 | Katalog | Buka `/` | 38 obat tampil, urut A–Z | Lulus |
| 2 | Cari | `parasetamol` | 3 obat Parasetamol | Lulus |
| 3 | Cari | `paracetamol` (ejaan di kemasan) | 3 obat Parasetamol | **Gagal: 0 obat** |
| 4 | Cari | kata yang tidak ada | Pesan "Obat tidak ditemukan" + tombol WhatsApp | Lulus |
| 5 | Laci Keluhan | Ketuk Alergi | 5 obat Alergi | Lulus |
| 6 | Tanpa resep | Alergi + centang "Tanpa resep saja" | 3 obat, tanpa "Perlu resep dokter" | Lulus |
| 7 | Detail obat | Buka `/obat/parasetamol-500-mg` | Harga, golongan, kegunaan, satuan, WhatsApp | Lulus |
| 8 | Detail obat | Slug yang tidak ada | Pesan "Obat tidak ditemukan" | Lulus |
| 9 | Penjaga staf | Buka `/staf/obat` tanpa login | Dialihkan ke `/masuk` | Lulus |
| 10 | Masuk Staf | Tekan Masuk dengan kolom kosong | Ditolak, kolom wajib diisi | Lulus |

## Temuan dan perbaikan

1. **Bug pencarian beda ejaan (kasus 3).** Nama obat memakai ejaan Indonesia,
   pengunjung sering mengetik ejaan Inggris. Diperbaiki dengan `lib/cari.ts`
   (kata kunci dan nama diubah ke bentuk dasar dulu), dipakai di Katalog dan
   layar Jual. Tes: `tests/cari-obat.test.ts` (14 kasus, tanpa database).
2. **Celah keamanan Next.js 16.4.0.** `npm audit` melaporkan kerentanan
   tingkat kritis pada paket `next` (versi 16.0.0 sampai 16.4.4). Dinaikkan ke
   16.5.3.
3. **Optimasi Detail obat.** Data obat dibaca dua kali per kunjungan
   (judul tab dan isi halaman). Sekarang memakai `cache()` dari React, jadi
   cukup satu kali bertanya ke database.
