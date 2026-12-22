# Penjelasan kode: Kelola obat (tiket #9)

> Dokumen ini menjelaskan kode tiket #9 untuk orang yang belum pernah membuat aplikasi web. Istilah domain (Obat, Bentuk, Keluhan, Satuan jual, Golongan obat, Status stok, Arsipkan) mengikuti [`CONTEXT.md`](../../CONTEXT.md). Istilah teknis lain ada di kamus [`KENAPA.md`](../KENAPA.md#kamus-istilah-teknis). Keputusan lengkapnya ada di [SPEC 4.10](../SPEC.md#410-halaman-obat-admin).

## 1. Masalah yang diselesaikan

Sebelum tiket ini, data obat hanya bisa diubah lewat dasbor Supabase atau file SQL. Artinya Admin apotek tidak bisa sendiri:

- menambah obat baru yang mulai dijual,
- mengubah harga atau menambah stok saat barang datang dari supplier,
- menyembunyikan obat yang sudah tidak dijual.

Halaman `/staf/obat` juga masih kerangka bertuliskan "Dibangun di tiket #9". Dengan tiket ini, **kesembilan halaman ApotikKu di SKPL sudah membaca dan menulis data dari database sungguhan**, tidak ada lagi data contoh.

Rujukan: F-10 (kelola obat), F-13 (peringatan HET), aturan bisnis 5 (harga acuan boleh kosong) dan 7 (data tidak dihapus), user story 50–55 dan 64.

## 2. Tiga halaman

| Alamat | Isi |
|---|---|
| `/staf/obat` | Daftar semua obat: nama, stok, Status stok, harga jual, harga acuan, tanggal kedaluwarsa. Bisa disaring **Aktif / Diarsipkan / Semua** dan dicari nama |
| `/staf/obat/baru` | Formulir obat baru |
| `/staf/obat/[id]` | Formulir yang sama, sudah terisi data obat itu, ditambah tombol **Arsipkan** atau **Kembalikan** |

Ketiganya hanya untuk Admin. Kasir yang mengetik alamatnya langsung diarahkan ke layar Jual, dan walaupun pengecekan itu dilewati, database tetap menolak (lihat bagian 4).

## 3. Alur data: dari formulir sampai Katalog

```
Admin mengisi formulir (browser)
        │  tombol Simpan
        ▼
Server Action simpanObat (server Next.js)  ── memeriksa isian, pesan per kolom
        │  supabase.from("obat").insert(...) / .update(...)
        ▼
Database Supabase  ── aturan kolom (harga > 0, stok >= 0, pilihan terbatas)
        │             izin per kolom + RLS "hanya Admin aktif"
        │             pemicu obat_atur_slug membuat slug dari nama
        ▼
Tabel obat berubah
        │
        ├─► tampilan katalog   → Katalog Pengunjung langsung memakai data baru
        ├─► tampilan obat_kasir → layar Jual Kasir langsung memakai data baru
        └─► tampilan obat_kelola → daftar di /staf/obat
```

> **Server Action** = fungsi yang ditulis di kode halaman tetapi dijalankan di server, dipanggil saat formulir dikirim. *Analogi:* kotak saran yang langsung tersambung ke kantor; kamu cukup memasukkan kertas, petugas di dalam yang memproses.

Tidak ada "tombol sinkron" atau data yang disalin ke tempat lain. Katalog, layar Jual, dan halaman Obat semuanya membaca **tabel yang sama**, jadi begitu Admin menyimpan, ketiganya langsung berubah. Inilah yang dimaksud halaman **dinamis**: isinya diambil dari database setiap kali dibuka, bukan ditulis tetap di kode.

## 4. Siapa yang boleh mengubah obat

Penjaganya ada di database, bukan di halaman (ADR 0003). Migrasi `…_kelola_obat.sql` menambah dua hal:

**Izin per kolom.** Akun login boleh mengirim isi kolom yang memang diisi Admin (nama, Bentuk, Keluhan, golongan, Satuan jual, isi per satuan, kegunaan, harga jual, harga acuan, stok, tanggal kedaluwarsa, dan untuk ubah: diarsipkan). Kolom `id`, `slug`, `dibuat_pada`, dan `diubah_pada` tidak bisa dikirim sama sekali; semuanya diisi otomatis.

**Aturan RLS.** Dari semua akun login, hanya yang `peran_saya()`-nya `admin` yang lolos:

| Pelaku | Tambah obat | Ubah / Arsipkan | Hapus |
|---|:-:|:-:|:-:|
| Pengunjung | ❌ | ❌ | ❌ |
| Kasir | ❌ | ❌ (tidak ada baris yang boleh diubah) | ❌ |
| Staf nonaktif | ❌ | ❌ | ❌ |
| Admin | ✅ | ✅ | ❌ (pakai Arsipkan) |

> **Izin kolom** = daftar kolom yang boleh diisi. *Analogi:* formulir bank yang beberapa kotaknya bertuliskan "diisi petugas"; nasabah tidak bisa menulis di kotak itu.

Tidak ada yang bisa **menghapus** obat, termasuk Admin. Obat yang sudah pernah terjual dirujuk oleh Penjualan lama; kalau dihapus, Struk dan Laporan lama kehilangan nama obatnya (aturan bisnis 7). Karena itu yang ada adalah **Arsipkan**: obat disembunyikan dari Katalog dan layar Jual, tetapi tetap tersimpan dan bisa **Dikembalikan**.

## 5. Formulir dan pesan kesalahan

Isian diperiksa **dua kali**:

1. Di server (`lib/obat.ts`, fungsi `periksaIsianObat`), supaya pesannya jelas dan muncul di bawah kolom yang salah, misalnya "Harga jual harus lebih dari Rp0." atau "Isi tanggal kedaluwarsa terdekat (lihat kemasan)."
2. Di database (aturan `check` tabel `obat`), supaya data salah tetap ditolak walaupun pemeriksaan pertama dilewati.

Beberapa hal kecil supaya formulir tidak menjengkelkan:

- Harga boleh ditulis "4500", "4.500", atau "Rp4.500". Koma ditolak, karena rupiah tidak punya sen.
- Setelah ditolak, isian tidak hilang; Admin cukup memperbaiki kolom yang ditandai.
- Pilihan Bentuk, Keluhan, golongan, dan Satuan jual berupa daftar pilihan, sama persis dengan aturan database, jadi tidak ada salah ketik.
- Harga acuan boleh dikosongkan untuk obat yang tidak punya HET (aturan bisnis 5).

**Peringatan HET (F-13).** Saat harga jual yang diketik lebih tinggi dari harga acuan, langsung muncul kotak kuning "Harga jual melebihi HET (Rp…). Tetap bisa disimpan." Admin tidak dihalangi, karena bisa saja ada alasan sah (misalnya harga beli dari supplier naik), tetapi ia sadar sedang melewati harga eceran tertinggi. Di daftar obat, harga seperti itu diberi tanda "Melebihi HET".

**Slug tidak berubah.** Saat nama obat diubah, alamat Katalognya (`/obat/parasetamol-500-mg`) tetap sama, supaya tautan yang sudah dibagikan lewat WhatsApp tidak rusak. Formulir Ubah obat menuliskan hal ini di bawah kolom nama.

## 6. Arsipkan dan Kembalikan

Tombolnya ada di bagian bawah halaman Ubah obat, terpisah dari tombol Simpan. Menekannya membuka jendela konfirmasi di tengah layar yang menjelaskan akibatnya. Fokus awal ada di tombol **Jangan**, jadi menekan Enter tanpa sengaja tidak mengarsipkan obat. Polanya sama dengan jendela Pembatalan Penjualan (#13).

## 7. Tes otomatis

`tests/kelola-obat.test.ts` menguji lewat jalur yang sama dengan aplikasi (supabase-js + kunci publik):

- Admin bisa menambah obat; slug dibuat otomatis; nama kembar mendapat slug berbeda; slug tidak bisa diisi sendiri.
- Obat baru langsung muncul di Katalog dan daftar obat Kasir.
- Harga acuan boleh kosong; harga jual di atas HET tetap bisa disimpan.
- Harga 0, stok negatif, golongan di luar daftar, dan tanggal kosong ditolak database.
- Mengubah nama tidak mengubah slug; stok 0 membuat Status stok Habis.
- Obat yang diarsipkan hilang dari Katalog dan dari daftar obat Kasir, tetapi tetap terlihat Admin; obat yang dikembalikan muncul lagi.
- Tidak ada yang bisa menghapus obat, termasuk Admin.
- Kasir, Staf nonaktif, dan Pengunjung tidak bisa menambah, mengubah, atau mengarsipkan obat.

Setiap tes membuat obatnya sendiri dengan nama unik, lalu mengarsipkannya di akhir, supaya tidak mengganggu tes lain yang berjalan bersamaan.

Satu tes lama ikut disesuaikan: `tests/staf.test.ts` dulu mengharapkan Kasir yang mencoba mengubah obat mendapat pesan "tidak punya izin". Sekarang kolom obat punya izin ubah untuk akun login (supaya Admin bisa), dan RLS yang menyaring, jadi bagi Kasir hasilnya **kosong tanpa pesan**. Yang tetap diuji: tidak ada satu angka pun yang berubah.
