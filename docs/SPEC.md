# SPEC: ApotikKu versi 1

> **SPEC (spesifikasi)** = dokumen yang menjelaskan *bagaimana* produk di [`PRD.md`](PRD.md) akan dibuat: bentuk database, alamat halaman, aturan keamanan, dan cara mengujinya.
> *Analogi:* PRD itu daftar keinginan pemilik rumah ("tiga kamar, dapur terbuka"). SPEC itu gambar kerja tukang (ukuran, letak pipa, jenis semen).
> Istilah domain mengikuti [`CONTEXT.md`](../CONTEXT.md). Alasan keputusan besar ada di [`KENAPA.md`](KENAPA.md) dan [`adr/`](adr/).

| | |
|---|---|
| Versi | 1.3, 14 Oktober 2026 (tiket #7: data awal 38 obat, aturan harga acuan per Satuan jual dan golongan dari nomor izin edar) |
| Status | Siap dipecah menjadi tiket (langkah 5) |
| Dasar | PRD 1.0, ADR 0001–0004, prototipe Katalog (kartu etiket + laci Keluhan) |

---

## 1. Masalah

Dilihat dari sisi pengguna (lengkapnya di PRD bagian 3):

- **Pengunjung** harus datang atau bertanya langsung untuk tahu obat ada atau tidak dan berapa harganya. Banyak juga yang belum paham mana obat yang perlu resep.
- **Kasir** melayani lama kalau pembeli membeli beberapa obat, dan stok di catatan sering tidak sama dengan yang ada di rak.
- **Admin** terlambat tahu stok hampir habis atau obat mendekati kedaluwarsa, menyusun laporan secara manual, dan tidak punya pengingat bila harga jual melewati HET.
- ApotikKu versi 1 tidak bisa diandalkan: data hanya ada di satu browser, login bisa dilewati, satu Penjualan hanya untuk satu obat.

## 2. Solusi

Satu aplikasi web dengan dua sisi:

- **Katalog** (publik, untuk HP): Pengunjung mencari obat lewat nama atau laci Keluhan. Kartu etiket langsung menampilkan harga jual, Golongan obat dalam bahasa sederhana, dan Status stok. Ada tombol untuk bertanya lewat WhatsApp.
- **Area staf** (wajib login, untuk laptop/tablet): Kasir mencatat Penjualan berisi banyak obat dan mencetak Struk. Admin juga mengelola obat, melihat Ringkasan, membuat Laporan, dan melakukan Pembatalan.

Semua aturan penting (siapa boleh apa, stok tidak boleh minus, harga diambil dari database) ditegakkan **di database**, sehingga tetap berlaku walaupun tampilan punya bug atau ada orang yang mencoba mengirim perintah langsung.

## 3. User story

> **User story** = kebutuhan yang ditulis dari sudut pandang pengguna: "Sebagai *siapa*, saya ingin *apa*, supaya *manfaatnya apa*." *Analogi:* catatan pesanan pelanggan di restoran, bukan resep di dapur.

### Pengunjung

1. Sebagai Pengunjung, saya ingin membuka Katalog tanpa daftar atau login, supaya bisa langsung mengecek obat. (F-01)
2. Sebagai Pengunjung, saya ingin mengetik sebagian nama obat (misalnya "para") dan langsung melihat hasilnya, supaya tidak perlu tahu ejaan lengkapnya. (F-01)
3. Sebagai Pengunjung, saya ingin pencarian tidak membedakan huruf besar dan kecil, supaya "Parasetamol" dan "parasetamol" sama-sama ketemu. (F-01)
4. Sebagai Pengunjung yang hanya tahu keluhannya, saya ingin mengetuk laci Keluhan (misalnya "Batuk & Flu"), supaya melihat obat yang relevan tanpa tahu namanya. (F-02)
5. Sebagai Pengunjung, saya ingin mengetuk laci yang sama sekali lagi untuk membatalkan saringan, supaya bisa kembali melihat semua obat. (F-02)
6. Sebagai Pengunjung tanpa resep dokter, saya ingin menyalakan pilihan "Tanpa resep", supaya hanya melihat obat yang boleh saya beli. (F-02)
7. Sebagai Pengunjung, saya ingin melihat harga jual, golongan, dan Status stok langsung di kartu, supaya harga ketemu dalam ≤ 2 langkah. (F-03, NF-03)
8. Sebagai Pengunjung, saya ingin setiap kartu menampilkan tanda golongan resmi beserta tulisannya ("Perlu resep dokter"), supaya saya belajar mengenali tanda di kemasan obat. (F-03, M-06)
9. Sebagai Pengunjung buta warna, saya ingin golongan obat tidak hanya dibedakan dengan warna, supaya tetap bisa memahaminya. (ADR 0004)
10. Sebagai Pengunjung, saya ingin melihat satuan jual beserta isinya ("per strip · 10 tablet"), supaya tahu apa yang saya dapat dengan harga itu. (aturan bisnis 4)
11. Sebagai Pengunjung, saya ingin tahu obat itu Tersedia, Hampir habis, atau Habis, supaya bisa memutuskan datang atau tidak. (F-03)
12. Sebagai Pengunjung, saya ingin obat yang Habis tetap tampil dengan tanda Habis (tidak disembunyikan), supaya tahu apotek ini biasanya menjualnya. (F-03)
13. Sebagai Pengunjung, saya ingin membuka halaman detail obat berisi kegunaan umum dan penjelasan golongan, supaya lebih yakin sebelum datang. (F-03)
14. Sebagai Pengunjung, saya ingin tombol Kembali di HP menutup halaman detail dan mengembalikan saya ke daftar, supaya tidak tersesat. (NF-03)
15. Sebagai Pengunjung, saya ingin bisa mengirim tautan halaman detail obat ke keluarga, supaya mereka bisa ikut mengecek. (F-03)
16. Sebagai Pengunjung, saya ingin selalu melihat catatan "Informasi ini bersifat umum. Tanyakan apoteker sebelum memakai obat.", supaya tidak memakai obat hanya berdasarkan Katalog. (aturan bisnis 8)
17. Sebagai Pengunjung, saya ingin mengetuk tombol WhatsApp yang sudah berisi nama obat, supaya bisa langsung bertanya ke apotek. (F-04)
18. Sebagai Pengunjung yang tidak menemukan obat, saya ingin pesan "Obat tidak ditemukan" beserta ajakan bertanya lewat WhatsApp, supaya tidak berhenti di jalan buntu. (F-01, F-04)
19. Sebagai Pengunjung dengan koneksi 4G biasa, saya ingin Katalog terbuka dalam < 3 detik, supaya tidak menunggu lama. (NF-05)
20. Sebagai Pengunjung, saya ingin Katalog nyaman dibaca di layar HP selebar 360 px, supaya tidak perlu memperbesar layar. (NF-04)

### Staf (Kasir dan Admin)

21. Sebagai Staf, saya ingin masuk dengan email dan password, supaya hanya orang apotek yang bisa membuka Area staf. (F-05)
22. Sebagai Staf yang salah mengetik password, saya ingin pesan "Email atau password salah" tanpa keterangan mana yang salah, supaya orang asing tidak bisa menebak email Staf. (NF-01)
23. Sebagai Staf, saya ingin langsung diarahkan ke halaman kerja saya setelah masuk (Kasir ke Jual, Admin ke Ringkasan), supaya tidak perlu mencari menu. (NF-03)
24. Sebagai Staf, saya ingin tombol Keluar benar-benar mengakhiri sesi, supaya orang berikutnya di komputer yang sama tidak bisa memakai akun saya. (F-05, kelemahan v1 no. 3)
25. Sebagai Staf, saya ingin tetap masuk walaupun halaman dimuat ulang, supaya tidak perlu login berkali-kali dalam satu shift. (F-05)
26. Sebagai orang yang belum login, saya ingin diarahkan ke halaman masuk saat membuka alamat Area staf, supaya jelas bahwa halaman itu khusus Staf. (F-05)
27. Sebagai Staf, saya ingin melihat menu sesuai peran saya saja, supaya tidak bingung dengan tombol yang tidak bisa saya pakai. (PRD bagian 4)

### Kasir

28. Sebagai Kasir, saya ingin mencari obat dengan mengetik nama di layar Jual, supaya cepat menemukan obat yang diminta pembeli. (F-06)
29. Sebagai Kasir, saya ingin melihat jumlah stok persis setiap obat saat mencari, supaya tahu apakah permintaan pembeli bisa dipenuhi. (PRD bagian 4)
30. Sebagai Kasir, saya ingin menambahkan beberapa obat ke keranjang dalam satu Penjualan, supaya pembeli yang membeli 3 obat cukup dilayani sekali. (F-06, M-03)
31. Sebagai Kasir, saya ingin mengubah jumlah atau menghapus obat dari keranjang sebelum Penjualan disimpan, supaya kesalahan bisa diperbaiki. (F-06)
32. Sebagai Kasir, saya ingin total dihitung otomatis, supaya tidak salah hitung. (F-06)
33. Sebagai Kasir, saya ingin obat Habis atau Sudah kedaluwarsa tidak bisa ditambahkan ke keranjang, supaya tidak menjual obat yang tidak boleh dijual. (F-12)
34. Sebagai Kasir, saya ingin diingatkan bila jumlah di keranjang melebihi stok, supaya tidak menjanjikan barang yang tidak ada. (F-12)
35. Sebagai Kasir, saya ingin diminta mencentang "Cek resep" bila keranjang berisi Obat keras, supaya saya ingat memeriksa resep dokter. (F-06, aturan bisnis 3)
36. Sebagai Kasir, saya ingin memilih cara bayar tunai atau QRIS/transfer, supaya pencatatan sesuai kenyataan. (aturan bisnis 6)
37. Sebagai Kasir, saya ingin mengetik uang yang diterima dan melihat kembalian otomatis, supaya tidak salah memberi kembalian. (F-06)
38. Sebagai Kasir, saya ingin tombol simpan ditolak bila uang yang diterima kurang dari total, supaya tidak terjadi kekurangan bayar. (F-06)
39. Sebagai Kasir, saya ingin pesan yang jelas bila Penjualan gagal (misalnya "Stok Ambroksol tinggal 3 strip"), supaya tahu apa yang harus diperbaiki. (NF-03)
40. Sebagai Kasir, saya ingin keranjang tidak hilang bila penyimpanan gagal, supaya tidak perlu memasukkan ulang semua obat. (NF-03)
41. Sebagai Kasir, saya ingin mencetak Struk 58 mm setelah Penjualan tersimpan, supaya pembeli mendapat bukti. (F-07)
42. Sebagai Kasir, saya ingin mencetak ulang Struk dari daftar Penjualan hari ini, supaya bisa melayani pembeli yang meminta struk lagi. (F-07, F-08)
43. Sebagai Kasir, saya ingin melihat daftar Penjualan yang saya catat hari ini, supaya bisa mengecek pekerjaan saya. (F-08)
44. Sebagai Kasir, saya ingin menyelesaikan Penjualan 3 jenis obat dalam ≤ 30 detik, supaya antrean tidak menumpuk. (NF-03)
45. Sebagai Kasir baru, saya ingin bisa memakai layar Jual setelah ≤ 5 menit penjelasan, supaya cepat bekerja. (NF-03)

### Admin

46. Sebagai Admin, saya ingin semua yang bisa dilakukan Kasir, supaya bisa menggantikan Kasir saat ramai. (PRD bagian 4)
47. Sebagai Admin, saya ingin melihat pendapatan hari ini di Ringkasan, supaya tahu kondisi apotek tanpa membuka laporan. (F-09)
48. Sebagai Admin, saya ingin melihat daftar obat Hampir habis di Ringkasan, supaya bisa memesan ulang sebelum Habis. (F-09, M-02)
49. Sebagai Admin, saya ingin melihat daftar obat Segera kedaluwarsa dan Sudah kedaluwarsa di Ringkasan, supaya bisa menariknya dari rak tepat waktu. (F-09, M-02)
50. Sebagai Admin, saya ingin menambah obat baru lengkap dengan nama, Bentuk, Keluhan, golongan, Satuan jual dan isinya, kegunaan, harga jual, harga acuan, stok, dan tanggal kedaluwarsa, supaya Katalog dan kasir langsung memakainya. (F-10)
51. Sebagai Admin, saya ingin mengubah data obat, termasuk menambah stok saat barang datang, supaya data sesuai rak. (F-10)
52. Sebagai Admin, saya ingin diperingatkan (tetapi tidak dihalangi) bila harga jual lebih tinggi dari harga acuan, supaya sadar sedang melewati HET. (F-13, M-05)
53. Sebagai Admin, saya ingin mengosongkan harga acuan untuk obat yang tidak punya HET, supaya data tetap jujur. (aturan bisnis 5)
54. Sebagai Admin, saya ingin Mengarsipkan obat yang tidak dijual lagi, supaya hilang dari Katalog dan kasir tanpa menghapus riwayat Penjualannya. (F-10, aturan bisnis 7)
55. Sebagai Admin, saya ingin mengembalikan obat dari arsip, supaya kesalahan arsip bisa dibatalkan. (F-10)
56. Sebagai Admin, saya ingin perubahan harga tidak mengubah harga di Penjualan yang sudah tercatat, supaya laporan lama tetap benar. (NF-06, aturan bisnis 5)
57. Sebagai Admin, saya ingin membuat laporan pendapatan untuk hari ini, bulan ini, atau rentang tanggal tertentu, supaya tidak menyusun laporan manual. (F-11, M-04)
58. Sebagai Admin, saya ingin laporan memuat total pendapatan, jumlah Penjualan, rincian per hari, dan rincian per obat, supaya tahu obat mana yang paling laku. (F-11)
59. Sebagai Admin, saya ingin mencetak laporan, supaya bisa diarsipkan di kertas. (F-11)
60. Sebagai Admin, saya ingin Penjualan yang Dibatalkan tidak dihitung sebagai pendapatan, supaya laporan sesuai uang yang benar-benar masuk. (F-14)
61. Sebagai Admin, saya ingin membatalkan Penjualan dengan menuliskan alasannya, supaya stok kembali dan ada catatan kenapa dibatalkan. (F-14)
62. Sebagai Admin, saya ingin Penjualan yang dibatalkan tetap terlihat dengan tanda Dibatalkan, supaya jejaknya tidak hilang. (F-14, aturan bisnis 7)
63. Sebagai Admin, saya ingin melihat Penjualan semua Kasir, supaya bisa memeriksa pekerjaan mereka. (PRD bagian 4)
64. Sebagai Admin, saya ingin diminta konfirmasi sebelum membatalkan Penjualan atau mengarsipkan obat, supaya tidak terjadi salah klik. (NF-03)

### Sistem dan keamanan

65. Sebagai pemilik apotek, saya ingin Pengunjung tidak bisa mengubah data apa pun walau mencoba langsung ke database, supaya data aman. (NF-01)
66. Sebagai pemilik apotek, saya ingin jumlah stok persis dan harga acuan tidak terlihat oleh Pengunjung, supaya data bisnis tetap internal. (PRD bagian 4, ADR 0002)
67. Sebagai pemilik apotek, saya ingin stok tidak pernah minus, termasuk saat dua Kasir menjual obat terakhir bersamaan, supaya stok di sistem selalu sama dengan rak. (NF-06, M-01)
68. Sebagai pemilik apotek, saya ingin Penjualan tersimpan utuh atau tidak sama sekali, supaya tidak ada stok berkurang tanpa catatan Penjualan. (NF-06)
69. Sebagai pemilik apotek, saya ingin harga di Penjualan selalu diambil dari database, bukan dari layar kasir, supaya harga tidak bisa dimanipulasi. (aturan bisnis 6)
70. Sebagai pemilik apotek, saya ingin Kasir tidak bisa mengubah harga atau stok secara langsung, supaya tidak ada celah kecurangan. (ADR 0003)
71. Sebagai pemilik apotek, saya ingin tidak ada pendaftaran akun untuk umum, supaya orang asing tidak bisa membuat akun Staf. (NF-01)
72. Sebagai pemilik apotek, saya ingin "hari ini" dihitung menurut waktu Indonesia Barat, supaya Penjualan pukul 23.30 tidak terhitung sebagai hari berikutnya. (F-08, F-09)
73. Sebagai pemilik apotek, saya ingin seluruh layanan memakai paket gratis, supaya biaya bulanan Rp0. (NF-07)

## 4. Keputusan implementasi

### 4.1 Bagian-bagian aplikasi

| Bagian | Tugas | Siapa yang memakai |
|---|---|---|
| **Halaman Katalog** | Menampilkan daftar dan detail obat dari tampilan database `katalog`; menyaring di HP Pengunjung | Pengunjung |
| **Halaman Area staf** | Layar Jual, Penjualan hari ini, Struk, Ringkasan, Obat, Laporan | Kasir, Admin |
| **Proxy (satpam halaman)** | Memperbarui sesi login, mengarahkan yang belum login dari `/staf/*` ke `/masuk`, dan yang sudah login dari `/masuk` ke `/staf`. Hanya berjalan di `/staf/*` dan `/masuk` | Staf |
| **Pengecek Staf (`lib/staf.ts`)** | Dipanggil setiap halaman `/staf/*`: membaca profil Staf yang login, menampilkan menu sesuai peran, dan mengarahkan Kasir yang membuka halaman khusus Admin ke layar Jual | Kasir, Admin |
| **Penghubung Supabase** | Dua jenis: untuk browser dan untuk server. Keduanya memakai kunci publik (anon key) dan sesi Staf yang login, sehingga RLS selalu berlaku. Sesi disimpan di cookie lewat pustaka resmi `@supabase/ssr` | Semua |
| **Database** | Tabel, tampilan `katalog`, fungsi database, dan aturan RLS. **Semua aturan bisnis yang wajib benar tinggal di sini** | Semua |

> **Cookie** = catatan kecil yang disimpan browser dan dikirim setiap kali membuka halaman. *Analogi:* gelang pengunjung di kolam renang; selama gelang dipakai, petugas tahu kamu sudah membayar.

Kunci rahasia Supabase (service role key) **tidak pernah** dipakai di aplikasi (ADR 0003). Data awal dan akun Staf dibuat lewat file SQL dan dasbor Supabase.

### 4.2 Alamat halaman (route)

> **Route** = alamat halaman di aplikasi. *Analogi:* nomor ruangan di gedung.

| Alamat | Isi | Boleh dibuka | Fitur |
|---|---|---|---|
| `/` | Katalog: pencarian, laci Keluhan, "Tanpa resep", kartu etiket | Semua orang | F-01, F-02, F-03 |
| `/obat/[slug]` | Detail obat dalam bentuk etiket + tombol WhatsApp | Semua orang | F-03, F-04 |
| `/masuk` | Formulir login Staf | Semua orang | F-05 |
| `/staf` | Hanya mengarahkan: Kasir ke `/staf/jual`, Admin ke `/staf/ringkasan` | Staf | F-05 |
| `/staf/jual` | Layar kasir: cari obat, keranjang, Cek resep, bayar | Kasir, Admin | F-06 |
| `/staf/penjualan` | Penjualan hari ini (Kasir: miliknya; Admin: semua, dengan tombol Batalkan) | Kasir, Admin | F-08, F-14 |
| `/staf/penjualan/[nomor]/struk` | Struk 58 mm siap cetak | Kasir (miliknya), Admin | F-07 |
| `/staf/ringkasan` | Pendapatan hari ini, Hampir habis, Segera/Sudah kedaluwarsa | Admin | F-09 |
| `/staf/obat` | Daftar obat (termasuk yang diarsipkan, bisa disaring) | Admin | F-10 |
| `/staf/obat/baru` | Formulir obat baru | Admin | F-10, F-13 |
| `/staf/obat/[id]` | Ubah, arsipkan, atau kembalikan obat | Admin | F-10, F-13 |
| `/staf/laporan` | Laporan per periode, siap cetak | Admin | F-11 |

Keluar (logout) adalah tombol di semua halaman `/staf/*`, bukan halaman tersendiri. Tombol itu mengirim formulir ke `POST /keluar` (Route Handler), yang mengakhiri sesi lalu membuka `/masuk?keluar=1` dengan muat ulang penuh (alasannya di 4.6). Katalog punya tautan kecil "Masuk Staf" di pojok kanan atas papan nama (dipindah dari bagian bawah di #24, supaya Staf tidak perlu menggulir melewati semua kartu obat); tautan ini bukan pengamanan, karena Area staf dijaga login dan RLS.

- `slug` = versi nama obat yang aman untuk alamat web, misalnya `parasetamol-500-mg`. Dibuat otomatis dari nama saat obat ditambahkan dan tidak berubah walau nama diubah, supaya tautan yang sudah dibagikan tetap jalan.
- **Detail obat punya alamat sendiri** (bukan sekadar jendela di atas daftar seperti di prototipe), supaya tombol Kembali di HP bekerja wajar dan tautannya bisa dikirim lewat WhatsApp (user story 14 dan 15). Tampilannya tetap etiket seperti di prototipe.

### 4.3 Skema database

> **Skema** = rancangan bentuk tabel: tabel apa saja, kolom apa saja, dan aturannya. *Analogi:* format kolom di buku besar sebelum diisi.

Prinsip umum:
- **Uang disimpan sebagai bilangan bulat rupiah** (misalnya `4000`), bukan angka desimal. Angka desimal di komputer bisa meleset sedikit (0,1 + 0,2 tidak persis 0,3), dan rupiah tidak punya sen.
- **Data tidak pernah dihapus.** Obat diarsipkan, Penjualan dibatalkan (aturan bisnis 7). Tidak ada izin hapus (DELETE) untuk siapa pun dari aplikasi.
- Pilihan yang terbatas (golongan, Satuan jual, Keluhan, dll.) dijaga dengan aturan di database, supaya data salah ketik ditolak sejak awal.

**Tabel `profil_staf`** (satu baris per akun Staf)

| Kolom | Isi | Aturan |
|---|---|---|
| `id` | Sama dengan id akun login Supabase | Kunci utama, merujuk akun login |
| `nama_tampilan` | Nama yang muncul di layar dan Struk, misalnya "Kasir 1" | Wajib |
| `peran` | `admin` atau `kasir` | Wajib, hanya dua nilai ini |
| `aktif` | Akun masih boleh dipakai atau tidak | Bawaan: ya. Staf nonaktif ditolak semua fungsi |
| `dibuat_pada` | Waktu dibuat | Otomatis |

**Tabel `obat`**

| Kolom | Isi | Aturan |
|---|---|---|
| `id` | Nomor urut | Kunci utama |
| `slug` | Nama untuk alamat web | Unik, otomatis dari nama |
| `nama` | Misalnya "Parasetamol 500 mg" | Wajib |
| `bentuk` | Tablet, kapsul, tablet kunyah, sirup, salep, krim, cairan, serbuk, tetes | Hanya nilai dari daftar |
| `keluhan` | Satu dari 6 Keluhan di F-02 | Hanya nilai dari daftar |
| `golongan` | `bebas`, `bebas_terbatas`, `keras` | Hanya nilai dari daftar |
| `satuan_jual` | strip, botol, tube, sachet | Hanya nilai dari daftar |
| `isi_per_satuan` | Misalnya "10 tablet", "60 ml", "5 g" | Wajib (dipakai di kartu: "per strip · 10 tablet") |
| `kegunaan` | Kalimat singkat tanpa dosis | Wajib |
| `harga_jual` | Rupiah | Wajib, lebih dari 0 |
| `harga_acuan` | HET dalam rupiah | Boleh kosong, bila diisi lebih dari 0 |
| `stok` | Jumlah dalam Satuan jual | Wajib, tidak boleh kurang dari 0 |
| `tanggal_kedaluwarsa` | Tanggal kedaluwarsa terdekat | Wajib (aturan bisnis 2) |
| `diarsipkan` | Disembunyikan dari Katalog dan kasir | Bawaan: tidak |
| `dibuat_pada`, `diubah_pada` | Waktu | Otomatis |

Satu obat **satu Keluhan** di versi 1. Hampir semua obat di data awal punya satu kegunaan utama, dan satu kolom jauh lebih sederhana daripada tabel penghubung banyak-ke-banyak. Bila nanti ada obat yang benar-benar perlu dua Keluhan, kolom ini bisa diubah menjadi daftar lewat migrasi baru.

**Tabel `penjualan`**

| Kolom | Isi | Aturan |
|---|---|---|
| `id` | Nomor urut | Kunci utama |
| `nomor` | Nomor yang tercetak di Struk, misalnya `PJ-000123` | Unik, dibuat otomatis dari `id` |
| `kasir_id` | Staf yang mencatat | Merujuk `profil_staf` |
| `waktu` | Waktu Penjualan | Otomatis |
| `total` | Jumlah semua Item penjualan, rupiah | Dihitung fungsi database |
| `metode_bayar` | `tunai` atau `qris_transfer` | Hanya dua nilai ini |
| `uang_diterima` | Untuk tunai | Wajib bila tunai dan ≥ total; kosong bila QRIS/transfer |
| `kembalian` | Untuk tunai | Dihitung fungsi database |
| `cek_resep` | Kasir sudah memeriksa resep | Wajib "ya" bila ada Obat keras |
| `status` | `selesai` atau `dibatalkan` | Bawaan: selesai |
| `dibatalkan_oleh`, `dibatalkan_pada`, `alasan_batal` | Data Pembatalan | Wajib terisi ketiganya bila Dibatalkan |

**Tabel `item_penjualan`**

| Kolom | Isi | Aturan |
|---|---|---|
| `id` | Nomor urut | Kunci utama |
| `penjualan_id` | Penjualan induknya | Merujuk `penjualan` |
| `obat_id` | Obat yang dijual | Merujuk `obat` |
| `jumlah` | Banyaknya dalam Satuan jual | Lebih dari 0 |
| `harga_satuan` | **Harga jual saat terjual** (salinan, bukan rujukan) | Diisi fungsi database |
| `subtotal` | `jumlah × harga_satuan` | Diisi fungsi database |

Satu obat hanya boleh muncul sekali dalam satu Penjualan (jumlahnya yang ditambah, bukan barisnya).

**Status stok dihitung di satu tempat.** Fungsi database `status_stok` menerima stok dan tanggal kedaluwarsa, lalu mengembalikan `habis`, `hampir_habis`, atau `tersedia`. Fungsi ini dipakai oleh tampilan Katalog, layar kasir, dan Ringkasan, sehingga aturannya tidak mungkin berbeda di tiga tempat. Aturannya mengikuti PRD bagian 8:

| Keadaan | Status stok |
|---|---|
| Tanggal kedaluwarsa sudah lewat (sebelum hari ini) | Habis |
| Stok 0 | Habis |
| Stok 1–20 | Hampir habis |
| Stok > 20 | Tersedia |

Obat dianggap **Segera kedaluwarsa** bila tanggal kedaluwarsanya hari ini sampai 90 hari ke depan, dan **Sudah kedaluwarsa** bila sebelum hari ini. Obat yang tanggal kedaluwarsanya *hari ini* masih boleh dijual.

**"Hari ini" selalu menurut WIB (Asia/Jakarta)**, bukan waktu server (yang biasanya UTC, 7 jam di belakang). Ini berlaku untuk kedaluwarsa, Penjualan hari ini, Ringkasan, dan Laporan.

**Tampilan `katalog`** (yang dibaca Pengunjung)

> **Tampilan (view)** = "jendela" ke tabel yang hanya memperlihatkan kolom tertentu. *Analogi:* etalase toko; pembeli melihat barang dan harga, tetapi tidak melihat buku stok di gudang.

Isinya hanya obat yang tidak diarsipkan, dengan kolom: `slug`, `nama`, `bentuk`, `keluhan`, `golongan`, `satuan_jual`, `isi_per_satuan`, `kegunaan`, `harga_jual`, dan `status_stok`. **Tidak ada** `stok`, `harga_acuan`, atau tanggal kedaluwarsa.

**Fungsi bantu tinggal di skema `private`** (ditambahkan 9 Oktober 2026, tiket #2): `status_stok`, `hari_ini`, dan fungsi pembentuk slug. PostgreSQL mengecek izin *fungsi* di dalam tampilan memakai hak si pembaca, bukan hak pemilik tampilan, jadi Pengunjung perlu izin menjalankan `status_stok`. Karena Supabase hanya membuka skema `public` ke internet, fungsi di `private` tetap tidak bisa dipanggil langsung dari luar (sesuai SPEC 5.2), tetapi bisa dipakai tampilan `katalog`. Fungsi yang memang dipanggil aplikasi (`catat_penjualan`, dll.) tetap di `public`.

> **Skema** = folder di dalam database untuk mengelompokkan tabel dan fungsi. *Analogi:* ruang depan toko (dibuka untuk pembeli) dan ruang belakang (hanya untuk petugas).

Pengunjung tidak diberi izin membaca tabel `obat` sama sekali. Tampilan ini berjalan dengan hak pemiliknya, sehingga bisa menghitung Status stok dari kolom `stok` tanpa membocorkan angka stoknya. Alat pemeriksa Supabase akan memberi peringatan untuk tampilan seperti ini. Peringatan itu disengaja dan dicatat di migrasi, karena tampilan ini justru dirancang sebagai satu-satunya pintu yang aman untuk Pengunjung.

### 4.4 Fungsi database

> **Fungsi database** = perintah tetap yang disimpan dan dijalankan di dalam database. *Analogi:* loket resmi di kantor pos. Kamu tidak boleh masuk ke ruang sortir; kamu menyerahkan paket di loket, dan petugas yang mengerjakan sesuai prosedur.

Semua fungsi di bawah **mengecek sendiri** siapa pemanggilnya (Staf aktif? Admin?) dan **ditulis supaya tidak bisa dibelokkan**, misalnya dengan menetapkan dengan pasti tabel mana yang dipakai. Setiap fungsi berjalan sebagai satu transaksi database: berhasil semua atau batal semua.

| Fungsi | Dipanggil oleh | Yang dilakukan | Ditolak bila… |
|---|---|---|---|
| `private.peran_saya()` | Aturan RLS | Mengembalikan `admin`/`kasir` untuk Staf aktif yang sedang login, atau kosong | (tidak pernah menolak; dipakai sebagai alat bantu). Tinggal di skema `private` sehingga tidak bisa dipanggil lewat API; berjalan dengan hak pemiliknya (*security definer*) karena aturan RLS `profil_staf` sendiri memakainya |
| `catat_penjualan(keranjang, metode_bayar, uang_diterima, cek_resep)` | Layar Jual | Mengunci baris obat yang dibeli, mengecek semuanya, mengambil harga dari database, menghitung total dan kembalian, menyimpan Penjualan + Item penjualan, mengurangi stok. Mengembalikan nomor Penjualan | Bukan Staf aktif; keranjang kosong; jumlah ≤ 0; obat diarsipkan, Habis, atau Sudah kedaluwarsa; stok kurang; ada Obat keras tetapi `cek_resep` tidak dicentang; tunai tetapi uang kurang; QRIS/transfer tetapi uang diterima diisi |
| `batalkan_penjualan(nomor, alasan)` | Halaman Penjualan (Admin) | Mengubah status menjadi Dibatalkan, mencatat siapa, kapan, dan alasannya, lalu mengembalikan stok setiap Item penjualan. Mengembalikan rincian stok yang kembali | Bukan Admin; alasan kosong atau lebih dari 200 huruf; Penjualan tidak ada; sudah Dibatalkan; bukan Penjualan hari ini (#13) |
| `ringkasan()` | Halaman Ringkasan (Admin) | Pendapatan dan jumlah Penjualan hari ini, daftar Hampir habis, Segera kedaluwarsa, Sudah kedaluwarsa | Bukan Admin |
| `laporan_pendapatan(dari, sampai)` | Halaman Laporan (Admin) | Total pendapatan dan jumlah Penjualan (status selesai saja), rincian per hari, dan rincian per obat (jumlah terjual, pendapatan) | Bukan Admin; `dari` lebih besar dari `sampai` |

Detail penting `catat_penjualan`:
- **Keranjang dari layar hanya berisi `obat` dan `jumlah`.** Harga apa pun yang dikirim layar diabaikan (aturan bisnis 6).
- **Baris obat dikunci dalam urutan id.** Bila dua Kasir menjual obat yang sama bersamaan, Kasir kedua menunggu sepersekian detik lalu melihat stok terbaru. Urutan id mencegah dua Kasir saling menunggu selamanya (kebuntuan).
- **Pesan penolakan ditulis dalam bahasa sehari-hari dan menyebut obatnya**, misalnya "Stok Ambroksol 30 mg tinggal 3 strip", supaya bisa langsung ditampilkan ke Kasir.
- Kasir **tidak punya izin mengubah tabel `obat` secara langsung**. Pengurangan stok hanya terjadi di dalam fungsi ini.

Ditambahkan 16 Oktober 2026 (tiket #8, migrasi `…_penjualan.sql`, [ADR 0005](adr/0005-kunci-baris-obat-saat-penjualan.md)):

| Hal | Keputusan | Alasan | Ditolak |
|---|---|---|---|
| Cara menolak | Berhenti di pelanggaran pertama dengan `RAISE EXCEPTION` (kode `P0001`). Layar menampilkan pesan berkode itu apa adanya; kesalahan lain → "Penjualan belum tersimpan karena gangguan. Coba lagi." | Pengecualian otomatis membatalkan seluruh transaksi (utuh atau tidak sama sekali); satu pesan yang jelas cukup karena layar sudah mencegah hampir semua kesalahan | Mengumpulkan semua kesalahan sekaligus (kode jauh lebih rumit); mengembalikan `{ok: false}` tanpa pengecualian (langkah yang sudah terjadi tidak otomatis batal) |
| Urutan cek | Staf aktif → keranjang kosong → cara bayar → obat dikenal → jumlah ≥ 1 → **kunci baris obat urut id** → per obat (urut id): diarsipkan, Sudah kedaluwarsa, Habis, stok kurang → Cek resep → uang | Pengecekan yang tidak butuh data obat dilakukan sebelum mengunci, supaya kunci dipegang sesingkat mungkin | — |
| Nilai kembalian | JSON berisi `nomor`, `total`, `metode_bayar`, `uang_diterima`, `kembalian`, dan `item` (obat, nama, jumlah, harga database, subtotal) | Layar bisa membandingkan harga resmi dengan perkiraannya dan memberi tahu Kasir bila berubah, tanpa bertanya lagi ke database | Hanya nomor (layar harus membaca ulang, dan Kasir tidak bisa membaca Penjualan Admin) |
| Obat dikirim dua kali | Jumlahnya dijumlahkan, lalu stok dicek terhadap total | Hasilnya tetap benar dan aman; menolak tidak menambah keamanan | Pesan penolakan khusus |
| Cek resep tanpa Obat keras | Disimpan apa adanya | Yang tercatat adalah yang benar-benar dikonfirmasi Kasir | Diubah diam-diam menjadi "tidak" |
| Nomor Penjualan | Kolom terhitung `'PJ-' + id 6 digit` (PJ-000123; lebih dari 999.999 menjadi 7 digit) | Pasti unik dan tidak bisa diketik sendiri | Nomor per hari (perlu penghitung tambahan tanpa masalah nyata) |

Pesan penolakan (diuji kata per kata di `tests/penjualan.test.ts`):

| Keadaan | Pesan |
|---|---|
| Bukan Staf aktif | Akun ini tidak bisa mencatat Penjualan. |
| Keranjang kosong | Keranjang masih kosong. |
| Obat tidak ada | Ada obat di keranjang yang tidak dikenal. Muat ulang halaman Jual. |
| Jumlah ≤ 0 | Jumlah Parasetamol 500 mg minimal 1. |
| Diarsipkan | Parasetamol 500 mg sudah diarsipkan dan tidak bisa dijual. |
| Sudah kedaluwarsa | Parasetamol 500 mg sudah kedaluwarsa dan tidak boleh dijual. |
| Habis | Stok Parasetamol 500 mg habis. |
| Stok kurang | Stok Ambroksol 30 mg tinggal 3 strip. |
| Obat keras tanpa Cek resep | Ada Obat keras (Amoksisilin 500 mg). Centang Cek resep setelah memeriksa resep dokter. |
| Tunai tanpa uang | Isi uang diterima untuk pembayaran tunai. |
| Tunai, uang kurang | Uang diterima kurang. Total Rp12.500. |
| QRIS/transfer dengan uang diterima | QRIS/transfer tidak memakai uang diterima. |

Ditambahkan 21 Oktober 2026 (tiket #13, migrasi `…_pembatalan.sql`, [penjelasan](penjelasan/06-pembatalan.md)):

| Hal | Keputusan | Alasan | Ditolak |
|---|---|---|---|
| Penjualan yang bisa dibatalkan | **Hanya Penjualan hari ini (WIB)**, juga untuk Admin | Pembatalan adalah koreksi sebelum tutup kasir (*void*). Obat Penjualan kemarin sudah dibawa pulang, jadi "mengembalikan stok" membuat angka tidak cocok dengan rak; uang kemarin sudah dihitung dan Laporannya bisa berubah diam-diam ([riset](riset/pembatalan-hari-ini.md)) | Kapan saja (stok dan Laporan lama tidak cocok kenyataan); batas 7 hari (angka asal pilih, masalahnya sama). Retur hari sebelumnya di luar versi 1 |
| Urutan cek | Admin aktif → alasan → **kunci baris Penjualan** → ada? → sudah Dibatalkan? → hari ini? → **kunci baris obat urut id** (ADR 0005) → kembalikan stok → tandai Dibatalkan | Peran dicek paling awal, jadi Kasir mendapat pesan yang sama untuk nomor ada atau tidak (tidak bisa menebak nomor). Pengecekan tanpa data sebelum mengunci. Mengunci Penjualan membuat dua Admin yang membatalkan bersamaan antre: yang kedua melihat "sudah dibatalkan", stok hanya kembali sekali | — |
| Alasan | Wajib; spasi, tab, dan baris kosong di ujung dibuang; paling panjang 200 huruf; yang disimpan sudah rapi | 200 huruf cukup untuk satu kalimat penjelasan dan tetap muat di daftar dan Struk. Dicek di database karena layar bisa dilewati (ADR 0003); layar ikut membatasi 200 huruf | Tanpa batas (teks sangat panjang merusak tampilan); minimal sekian huruf ("salah" pun bermakna, jadi angkanya asal pilih) |
| Obat diarsipkan/kedaluwarsa | Stok tetap dikembalikan | Stok adalah jumlah fisik di rak; strip yang batal dijual memang kembali. Arsip hanya menyembunyikan obat | Menolak pembatalan (kesalahan tidak bisa diperbaiki); membatalkan tanpa mengembalikan stok (angka tidak cocok rak) |
| Nilai kembalian | JSON berisi `nomor`, `dibatalkan_pada`, `alasan`, dan `item` (nama, Satuan jual, jumlah yang kembali) | Layar langsung menulis "PJ-000123 dibatalkan. Stok dikembalikan: Parasetamol 500 mg +2 strip." tanpa bertanya lagi | Tanpa nilai kembalian (Admin harus membuka layar lain untuk memastikan stoknya kembali) |
| Izin | `security definer`, `search_path` kosong, hanya `authenticated` boleh memanggil; tetap **tidak ada izin UPDATE** ke `penjualan` untuk siapa pun, termasuk Admin | Satu pintu, satu aturan; diuji: Admin yang mencoba mengubah tabel langsung ditolak. Pemeriksa keamanan Supabase memberi satu peringatan "Signed-In Users Can Execute SECURITY DEFINER Function" yang disengaja (sama dengan `catat_penjualan`) | Memberi Admin izin UPDATE (aturan di atas bisa dilewati lewat DevTools) |

Pesan penolakan (diuji kata per kata di `tests/pembatalan.test.ts`):

| Keadaan | Pesan |
|---|---|
| Bukan Admin aktif (Kasir, Staf nonaktif) | Hanya Admin yang bisa membatalkan Penjualan. |
| Alasan kosong | Tulis alasan pembatalan. |
| Alasan lebih dari 200 huruf | Alasan pembatalan paling panjang 200 huruf. |
| Nomor tidak ada | Penjualan PJ-000123 tidak ditemukan. |
| Sudah Dibatalkan | PJ-000123 sudah dibatalkan sebelumnya. |
| Bukan hari ini | PJ-000123 bukan Penjualan hari ini, jadi tidak bisa dibatalkan. |

Ditambahkan 4 November 2026 (tiket #11, migrasi `…_ringkasan.sql`, `app/staf/ringkasan/`, [penjelasan](penjelasan/09-ringkasan.md)):

| Hal | Keputusan | Alasan | Ditolak |
|---|---|---|---|
| Satu panggilan, bukan empat | `ringkasan()` mengembalikan satu JSON berisi pendapatan, jumlah Penjualan, dan ketiga daftar | Halaman pertama Admin harus tampil cepat; satu perjalanan ke database, bukan empat | Empat kueri terpisah dari halaman (empat kali waktu tunggu, dan aturan "hari ini" bisa berbeda antar kueri) |
| Isi daftar Hampir habis | Semua obat berstok **≤ 20**, termasuk yang stoknya 0, urut dari paling sedikit | Yang dibutuhkan Admin adalah daftar "perlu dipesan ulang"; obat stok 0 justru paling mendesak. Judul di layar ditulis "Stok 20 atau kurang, termasuk yang sudah Habis" supaya tidak bertentangan dengan arti Status stok di CONTEXT.md | Hanya stok 1–20 seperti tulisan di mockup Sesi 7 (obat yang paling mendesak malah hilang); memisah jadi dua panel (dua daftar pendek yang dibaca bersamaan) |
| Sisa hari dihitung database | `sisa_hari` dan `lewat_hari` ikut dikembalikan fungsi | "Hari ini menurut WIB" sudah dimiliki database; kalau dihitung di browser, hasilnya bergantung jam komputer Admin dan bisa meleset sehari | Menghitung selisih tanggal di TypeScript (aturan tanggal di dua tempat) |
| Pendapatan | Hanya Penjualan berstatus `selesai` hari ini (WIB) | Penjualan Dibatalkan bukan uang yang masuk (aturan bisnis 7, #13); layar menulis "Penjualan yang Dibatalkan tidak ikut dihitung" supaya angkanya tidak disangka salah | Menjumlahkan semua Penjualan (angka tidak sesuai laci) |
| Obat diarsipkan | Tidak ikut di ketiga daftar | Obat itu sudah tidak dijual, jadi tidak perlu dipesan ulang maupun ditarik dari rak | Ikut ditampilkan (daftar penuh hal yang tidak bisa ditindaklanjuti) |
| Baris yang ditandai | Warna peringatan untuk stok 0, kedaluwarsa ≤ 30 hari, dan semua yang Sudah kedaluwarsa. Memakai cokelat tua (`--hampir-habis`), bukan merah | Mata Admin langsung tertuju ke yang mendesak; merah khusus tanda Obat keras (ADR 0004) | Merah (bentrok dengan arti tanda golongan); tanpa penandaan (semua baris terlihat sama penting) |
| Tautan ke halaman ubah obat | **Belum ada di #11** (dipasang di #9, lihat 4.10). Setiap baris menampilkan nama, stok, satuan, dan tanggal kedaluwarsa, tanpa tautan | Halaman `/staf/obat/[id]` baru dibuat di #9, jadi tautannya sekarang akan berakhir di halaman yang tidak ada. `id` obat sudah ikut dikembalikan fungsi, jadi tautannya tinggal dipasang | Menautkan sekarang (tautan rusak saat demo); menunda seluruh tiket sampai #9 selesai |
| Pemisahan tampilan | `PapanRingkasan.tsx` hanya menampilkan data; pengambilan data tetap di `page.tsx` | Tata letaknya bisa dicoba di browser tanpa login, dan pola ini sama dengan `TabelPenjualan` (#10) | Semua di `page.tsx` (tidak bisa dilihat tanpa akun Admin) |

Ditambahkan 22 Desember 2026 (tiket #12, migrasi `…_laporan.sql`, `app/staf/laporan/`, [penjelasan](penjelasan/11-laporan.md)):

| Hal | Keputusan | Alasan | Ditolak |
|---|---|---|---|
| Satu panggilan | `laporan_pendapatan(dari, sampai)` mengembalikan satu JSON: `dari`, `sampai`, `pendapatan`, `jumlah_penjualan`, `per_hari`, `per_obat` | Sama dengan `ringkasan()`: satu perjalanan ke database, aturan tanggal di satu tempat | Tiga kueri dari halaman |
| Arti tanggal | `dari` dan `sampai` adalah tanggal WIB, keduanya ikut dihitung; batasnya 00.00 WIB `dari` sampai sebelum 00.00 WIB hari sesudah `sampai` | Penjualan 00.30 WIB (17.30 UTC hari sebelumnya) harus masuk hari itu (SPEC 4.3) | Batas UTC (Penjualan dini hari pindah ke hari sebelumnya) |
| Yang dihitung | Hanya Penjualan berstatus `selesai`, di total, per hari, dan per obat | F-14, aturan bisnis 7: Penjualan Dibatalkan bukan uang yang masuk | Menjumlahkan semua lalu dikurangi (dua angka yang bisa tidak cocok) |
| Pendapatan per obat | Jumlah `item_penjualan.subtotal`, yaitu harga saat terjual | NF-06: perubahan harga di #9 tidak mengubah Laporan lama | Harga jual sekarang × jumlah (Laporan lama berubah diam-diam) |
| Nama obat diarsipkan | Tetap tertulis (fungsi membaca tabel `obat` dengan hak pemiliknya) | Obat yang pernah laku lalu diarsipkan tetap bagian dari pendapatan periode itu | Baris tanpa nama |
| Rincian per hari | Hanya hari yang ada Penjualannya, urut tanggal; layar menulis "Hari tanpa Penjualan tidak ditampilkan" | Tabel setahun tidak penuh baris nol | Semua hari dalam periode (366 baris untuk setahun) |
| Penolakan | Bukan Admin aktif → "Hanya Admin yang bisa melihat Laporan."; tanggal kosong → "Pilih tanggal awal dan tanggal akhir Laporan."; `dari` > `sampai` → "Tanggal awal tidak boleh setelah tanggal akhir."; lebih dari 366 hari → "Periode Laporan paling panjang 366 hari." | Pesan langsung tampil di halaman (kode `P0001`, sama dengan fungsi lain); batas 366 hari mencegah satu permintaan menghitung bertahun-tahun data | Tanpa batas periode |
| Pilihan periode di halaman | Hari ini / Bulan ini (tanggal 1 sampai hari ini) / Rentang tanggal, ditulis di alamat (`?periode=…&dari=…&sampai=…`). "Hari ini" dihitung di server dengan zona Asia/Jakarta | Laporan bisa dibuka ulang dan dicetak lagi; tidak bergantung jam komputer Admin. Penjualan mana masuk tanggal berapa tetap diputuskan database | Pilihan di memori browser (hilang saat muat ulang) |
| Cetak | Tombol **Cetak Laporan** memanggil jendela cetak browser; halaman cetak bernama `laporan` (`@page laporan { size: A4 portrait }`), menu, formulir, dan tombol tidak ikut tercetak; judul periode dan waktu dibuat ikut tercetak | SPEC 4.9; nama halaman cetak memisahkannya dari kertas 58 mm Struk | `@page` tanpa nama (bisa bentrok dengan Struk) |

### 4.5 Aturan hak akses (RLS)

> **RLS** = aturan di dalam database tentang siapa boleh membaca atau mengubah baris yang mana. *Analogi:* loker dengan kunci masing-masing (lihat ADR 0003).

✅ = boleh langsung · 🔧 = hanya lewat fungsi database · ❌ = ditolak

| Data | Aksi | Pengunjung | Kasir | Admin |
|---|---|:-:|:-:|:-:|
| Tampilan `katalog` | Baca | ✅ | ✅ | ✅ |
| Tabel `obat` | Baca | ❌ | ✅ (yang tidak diarsipkan) | ✅ (semua) |
| | Tambah / ubah | ❌ | ❌ (stok berkurang 🔧 lewat Penjualan) | ✅ |
| | Hapus | ❌ | ❌ | ❌ (pakai Arsipkan) |
| Tampilan `obat_kelola` (#9) | Baca | ❌ | ✅ (yang tidak diarsipkan) | ✅ (semua) |
| Tabel `profil_staf` | Baca | ❌ | ✅ (miliknya, juga bila nonaktif) | ✅ (semua) |
| | Tambah / ubah / hapus | ❌ | ❌ | ❌ (lewat dasbor Supabase sampai milestone 2) |
| Tabel `penjualan` | Baca | ❌ | ✅ (miliknya, hari ini) | ✅ (semua) |
| | Tambah | ❌ | 🔧 `catat_penjualan` | 🔧 `catat_penjualan` |
| | Batalkan | ❌ | ❌ | 🔧 `batalkan_penjualan` |
| | Hapus | ❌ | ❌ | ❌ |
| Tabel `item_penjualan` | Baca | ❌ | ✅ (milik Penjualannya) | ✅ (semua) |
| | Tambah / ubah / hapus | ❌ | 🔧 / ❌ / ❌ | 🔧 / ❌ / ❌ |
| Tampilan `penjualan_hari_ini` (#10; kolom Pembatalan #13) | Baca | ❌ | ✅ (miliknya, hari ini; nama Admin pembatal tidak terbaca) | ✅ (semua, hari ini) |
| Tampilan `rincian_struk` (#10) | Baca | ❌ | ✅ (milik Penjualannya) | ✅ (semua) |
| Ringkasan, Laporan | Panggil | ❌ | ❌ | 🔧 |

**Kasir hanya melihat Penjualan miliknya hari ini.** Itu cukup untuk mengecek pekerjaan dan mencetak ulang Struk (F-07, F-08). Daftar Penjualan semua Kasir sama saja dengan laporan pendapatan harian, dan laporan pendapatan adalah wewenang Admin (PRD bagian 4).

Semua aturan RLS dipasang **di migrasi pertama**, sebelum ada fitur (ADR 0003).

### 4.6 Login dan sesi

- Login memakai Supabase Auth dengan email + password. **Pendaftaran akun umum dimatikan** di pengaturan Supabase.
- Sesi disimpan di cookie oleh `@supabase/ssr` dan diperbarui oleh proxy setiap kali halaman dibuka.
- Keluar memanggil fungsi keluar Supabase, yang menghapus cookie sesi (memperbaiki kelemahan v1 no. 3).
- Pesan gagal login selalu sama: "Email atau password salah."
- Akun Staf yang `aktif`-nya dimatikan masih bisa login, tetapi semua fungsi dan data menolaknya. Halaman menampilkan "Akun ini sudah tidak aktif. Hubungi Admin." Staf nonaktif tetap boleh membaca profilnya sendiri supaya halaman tahu harus menampilkan pesan ini. Akun login yang profilnya belum dipasang diperlakukan sama.

Ditambahkan 10 Oktober 2026 (tiket #6):

| Hal | Keputusan | Alasan | Ditolak |
|---|---|---|---|
| Pembagian tugas proxy | Proxy hanya mengecek "sudah login atau belum" (memeriksa tanda tangan token, tanpa bertanya ke database). Peran dicek halaman lewat `lib/staf.ts` | Panduan Next.js 16 melarang proxy dipakai untuk mengambil data atau sebagai satu-satunya penentu hak akses. Halaman memang harus membaca profil (nama, menu, pesan nonaktif), jadi satu kali baca dipakai sekaligus untuk peran | Proxy membaca peran dari database di setiap halaman (satu pertanyaan tambahan ke database, padahal halaman membaca data yang sama) |
| Proxy hanya di `/staf/*` dan `/masuk` | Katalog tidak lewat proxy | Pengunjung tidak butuh sesi; Katalog tetap secepat sebelumnya (NF-05) | Proxy di semua alamat (cara bawaan contoh Supabase) |
| Formulir masuk | Server Action | Diproses di server, cookie ditulis server, tetap jalan walau JavaScript belum termuat | Login lewat JavaScript di browser |
| Pesan gagal | Semua kesalahan data masuk (kode 4xx) → "Email atau password salah."; gangguan server (5xx) → "Sedang tidak bisa masuk. Coba lagi sebentar lagi." | Orang asing tidak bisa menebak email Staf, tetapi Staf tidak mengira passwordnya salah saat server bermasalah | Satu pesan untuk semua keadaan |
| Keluar | Formulir biasa ke `POST /keluar`, lalu muat ulang penuh ke `/masuk?keluar=1`. Sesi yang diakhiri hanya di perangkat itu (scope `local`) | Next.js 16 menyimpan halaman yang baru dikunjungi secara tersembunyi di memori browser. Ditemukan saat uji di browser: setelah Keluar lewat Server Action, isi halaman Staf masih tersimpan tersembunyi di halaman `/masuk`. Muat ulang penuh menghapusnya | Server Action (isi halaman lama tertinggal di memori); keluar dari semua perangkat (Admin di tablet ikut terlempar) |
| Tombol Kembali setelah Keluar | Halaman `/staf/*` dikirim dengan `Cache-Control: private, no-store` | Browser tidak menyimpan salinan halaman Staf, jadi Kembali selalu bertanya ke server dan diarahkan ke `/masuk` | Mengandalkan cache bawaan browser |

### 4.7 Katalog (dari prototipe)

Keputusan tata letak ada di ADR 0004 (kartu etiket + laci Keluhan). Perilakunya:

- Semua obat di tampilan `katalog` (±40 baris) dimuat **sekali** oleh server saat halaman dibuka. Pencarian dan saringan berjalan di HP Pengunjung tanpa meminta data lagi, jadi hasilnya muncul seketika (NF-05).
- Halaman Katalog **dibuat ulang setiap kali dibuka** (tidak disimpan di cache), supaya Status stok selalu sesuai Penjualan terakhir. Untuk ±40 obat ini tetap cepat.
- Pencarian: bagian dari nama, tanpa membedakan huruf besar-kecil.
- Laci Keluhan: hanya satu laci aktif; ketuk lagi untuk membatalkan. Setiap laci menampilkan jumlah obatnya.
- "Tanpa resep": menyembunyikan Obat keras.
- Urutan: menurut nama (A–Z). Obat Habis tetap tampil dengan status Habis.
- Kartu: Keluhan, Satuan jual + isi, tanda golongan, nama, Bentuk, tulisan golongan, Status stok, harga jual.
- WhatsApp: nomor apotek disimpan di pengaturan aplikasi (variabel lingkungan), bukan di kode. Tombol membuka WhatsApp dengan pesan awal "Halo ApotikKu, saya mau tanya tentang [nama obat]." Nomornya juga ditulis sebagai teks biasa, supaya bisa disalin bila tombol tidak bekerja.
- Warna merah hanya dipakai untuk tanda Obat keras. Status Habis memakai abu-abu (ADR 0004).

Ditambahkan 4 November 2026 (tiket #4, `components/KatalogTersaring.tsx`, [penjelasan](penjelasan/07-cari-laci-keluhan.md)):

| Hal | Keputusan | Alasan | Ditolak |
|---|---|---|---|
| Tempat menyaring | Seluruh 38 obat dikirim server sekali; pencarian, laci, dan "Tanpa resep" dikerjakan di browser (Client Component `KatalogTersaring`) | Hasil muncul seketika tanpa menunggu jaringan (NF-03 ≤ 2 langkah, NF-05 < 3 detik di 4G); 38 baris jauh lebih ringan daripada satu foto; hemat kuota permintaan Supabase gratis | Menyaring di database (setiap ketikan satu permintaan: tersendat di 4G dan boros kuota). **Perlu ditinjau ulang bila obat kelak ribuan** |
| Jumlah di setiap laci | Dihitung dari hasil saringan lain (pencarian + "Tanpa resep"), tetapi tanpa saringan laci itu sendiri | Pengunjung melihat angka yang benar-benar akan ia dapat sebelum mengetuk; angka ikut turun saat "Tanpa resep" dicentang | Menghitung dari seluruh 38 obat (angkanya berbohong saat saringan lain aktif) |
| Laci kosong | Dimatikan (tidak bisa diketuk), kecuali laci yang sedang aktif | Tidak ada ketukan yang berujung halaman kosong; laci aktif tetap hidup supaya saringannya selalu bisa dibatalkan | Semua laci selalu bisa diketuk (ketukan sia-sia) |
| Enam laci, tanpa tombol "Semua" | Enam laci saja, 3 kolom × 2 baris di HP; membatalkan dengan mengetuk laci yang sama (ADR 0004) | 3 × 2 pas terisi enam Keluhan; tombol "Semua" mengulang fungsi yang sudah ada dan merusak susunan itu. Prototipe tampilan Sesi 7 memakai deretan yang bisa digeser beserta tombol "Semua"; aplikasi mengikuti issue #4 | Menambah tombol "Semua" (baris ketujuh yang timpang) |
| Kalimat jumlah | "8 obat untuk Batuk & Flu", "2 obat tanpa resep untuk \"para\" di Demam & Nyeri"; ditandai `role="status"` | Pengunjung tahu saringan apa yang sedang berlaku tanpa memeriksa tiap kontrol; pembaca layar ikut mengumumkannya | Hanya angka ("8 obat"), tanpa menyebut saringannya |
| Tidak ada hasil | "Obat tidak ditemukan" + tombol WhatsApp berisi kata yang dicari + nomor sebagai teks + tombol "Tampilkan semua obat" | Pengunjung tidak dibiarkan buntu (M-07); nomor teks berguna bila tombolnya tidak bekerja | Hanya pesan kosong |
| Nomor WhatsApp | Variabel lingkungan `NEXT_PUBLIC_WHATSAPP_APOTEK`; bila kosong dipakai nomor contoh dan layar menulis "(nomor contoh)" | Nomor bisa diganti tanpa mengubah kode (SPEC 4.7); tombolnya tidak pernah mati saat demo walau pengaturannya belum diisi | Menulis nomor di kode (ganti nomor = ubah program); membiarkan tombol mati bila variabel kosong |
| Tes otomatis | Tidak ada; diuji manual di #14 | SPEC 5.1: database satu-satunya titik uji otomatis. Tiket ini tidak menyentuh database, dan akibat terburuk saringan yang salah adalah obat tidak ditemukan, bukan stok minus atau data bocor | Menambah tes tampilan (mudah rusak tiap desain berubah, SPEC 5.4) |

Ditambahkan 4 November 2026 (tiket #5, `app/obat/[slug]/`, [penjelasan](penjelasan/08-detail-obat.md)):

| Hal | Keputusan | Alasan | Ditolak |
|---|---|---|---|
| Sumber data | Tampilan `katalog` disaring `slug`, sama dengan Katalog | Obat yang diarsipkan Admin otomatis ikut hilang dari Detail obat tanpa kode tambahan; stok, harga acuan, dan tanggal kedaluwarsa memang tidak ikut terkirim | Membaca tabel `obat` (Pengunjung tidak punya izin, dan kolom rahasia ikut terbawa) |
| Slug tidak ada vs obat diarsipkan | Keduanya menampilkan halaman yang **sama persis**: "Obat tidak ditemukan" + tautan ke Katalog | Orang luar tidak bisa menebak obat apa yang pernah dijual ApotikKu; pola yang sama dengan Struk (#10) | Pesan berbeda untuk obat yang diarsipkan (membocorkan keberadaannya) |
| Kode status halaman "tidak ditemukan" | Tetap 200, isinya yang berganti (bukan `notFound()`) | Mengikuti pola Struk (#10); tidak ada kebutuhan mesin pencari di PRD, dan Katalog ditemukan lewat tautan yang dibagikan, bukan lewat pencarian | `notFound()` dengan 404 sungguhan (perlu berkas `not-found.tsx` sendiri dan penanganan metadata tambahan, tanpa manfaat yang tercatat di PRD) |
| Judul halaman | `"{nama obat} · ApotikKu"` lewat `generateMetadata` | Judul inilah yang muncul sebagai pratinjau saat tautannya dikirim di WhatsApp (user story 15) | Judul tetap "ApotikKu" (semua tautan terlihat sama) |
| Tanda golongan | Digambar 48 px (lebih besar daripada 40 px di kartu), disertai nama golongan **dan penjelasannya** dalam bahasa sehari-hari | Mendidik soal logo golongan obat (M-06); teks wajib ada karena warna bukan satu-satunya penanda (ADR 0004) | Hanya nama golongan seperti di kartu (tidak menambah apa pun) |
| Penjelasan Satuan jual | Kalimat khusus untuk strip ("Strip = satu lembar kemasan berisi …. Obat dijual per strip, tidak per butir."), kalimat umum untuk botol/tube/sachet | Harga per strip sering disangka harga per butir (aturan bisnis 4) | Tidak menjelaskan (pertanyaan paling sering terbawa ke apoteker) |
| Kartu Katalog bisa diketuk | Seluruh kartu bisa diketuk, tetapi yang menjadi tautan hanya **nama obat** (lapisan `.tautan::after` menutupi kartu); tanda fokus keyboard dipindah ke seluruh kartu | Sasaran ketuk selebar kartu untuk jari, sementara pembaca layar membaca "Ambroksol 30 mg" saja, bukan seluruh isi kartu | Membungkus seluruh kartu jadi satu tautan (pembaca layar membacakan semua isinya sebagai nama tautan) |
| Papan nama | Dipindah ke `components/PapanNama.tsx`, dipakai Katalog dan Detail obat; di Detail obat tanpa judul besar | Pengunjung yang membuka tautan langsung dari WhatsApp tetap tahu ini apotek apa dan punya jalan pulang ke Katalog; satu halaman hanya boleh punya satu `h1`, dan di sini `h1` adalah nama obat | Menyalin markah papan nama ke halaman kedua (dua tempat yang harus diubah bersamaan) |
| Tes otomatis | Tidak ada, sama dengan #4 | SPEC 5.1; tiket ini tidak mengubah database. Aturan yang menjaga data sudah diuji di `tests/katalog.test.ts` (obat diarsipkan tidak muncul di tampilan `katalog`, kolom rahasia tidak terkirim) | Menambah tes tampilan (SPEC 5.4) |

### 4.8 Layar Jual (Kasir)

- Kotak pencarian mendapat fokus otomatis; Kasir bisa mengetik nama lalu menekan Enter untuk menambahkan hasil teratas ke keranjang.
- Setiap hasil menampilkan stok persis dan Status stok. Obat Habis atau Sudah kedaluwarsa tampil tetapi tidak bisa dipilih.
- Keranjang disimpan di memori browser saja. Jumlah bisa diubah dengan tombol +/− atau diketik.
- Bila keranjang berisi Obat keras, kotak "Saya sudah memeriksa resep dokter" muncul dan wajib dicentang sebelum tombol simpan aktif.
- Cara bayar tunai: kolom uang diterima + tombol cepat (uang pas, 50.000, 100.000). Kembalian tampil langsung.
- Total di layar hanya perkiraan. Angka resmi datang dari `catat_penjualan`. Bila harga di database ternyata sudah berubah, Struk memakai harga database dan layar menampilkan pemberitahuan.
- Setelah berhasil: keranjang dikosongkan dan Struk dibuka, siap dicetak. Bila gagal: keranjang tetap, dan pesan dari database ditampilkan.

Ditambahkan 16 Oktober 2026 (tiket #8, `app/staf/jual/`):

| Hal | Keputusan | Alasan | Ditolak |
|---|---|---|---|
| Sumber daftar obat | Tampilan `obat_kasir` (`security_invoker`: RLS tabel `obat` tetap berlaku) berisi stok persis, `status_stok`, dan `sudah_kedaluwarsa` dari fungsi yang sama dengan Katalog | Aturan Status stok tetap di satu tempat (4.3) | Menghitung Status stok di TypeScript (aturan di dua tempat) |
| Enter di pencarian | Menambahkan hasil pertama yang **bisa dijual**; obat Habis dilewati. Bila tidak ada, tampil "Tidak ada obat yang bisa dijual untuk …" | Enter tidak "macet" karena obat Habis yang kebetulan di atas (target ≤ 30 detik, NF-03); obat Habis tetap terlihat supaya Kasir bisa memberi tahu pembeli | Tidak menambahkan apa pun bila hasil teratas Habis |
| Jumlah di keranjang | Dibatasi stok yang terlihat; database tetap mengecek ulang | Kasir langsung tahu sebelum menekan Simpan; penjaga sebenarnya tetap database (ADR 0003) | Membiarkan angka melebihi stok sampai ditolak database |
| Cara bayar bawaan | Tunai. Memilih QRIS/transfer menyembunyikan dan mengosongkan uang diterima | Sebagian besar pembeli apotek kecil membayar tunai; angka sisa pasti ditolak database | Tanpa pilihan bawaan |
| Tombol cepat uang | Uang pas, Rp50.000, Rp100.000 (yang di bawah total tidak aktif). Enter di kolom uang = Simpan | Pecahan uang kertas terbesar; seluruh Penjualan bisa diselesaikan dengan keyboard | — |
| Harga berubah | Penjualan tetap tersimpan dengan harga database; panel hasil menampilkan "Harga … sudah berubah: Rp… → Rp…. Total memakai harga terbaru." Bila uang tunai jadi kurang, database menolak dengan total baru | SPEC di atas sudah memilih "harga database + pemberitahuan"; Kasir tidak perlu menyimpan dua kali | Menolak lalu meminta Kasir menyimpan ulang |
| Setelah berhasil (sebelum #10) | Keranjang kosong, panel hasil (Nomor Penjualan, total, cara bayar, kembalian), daftar stok dimuat ulang (`refresh()` dari Server Action), fokus kembali ke pencarian | Struk dan tombol cetaknya dibangun di #10 | — |
| Setelah berhasil (mulai #10) | Harga sama: keranjang kosong lalu langsung pindah ke Struk (`/staf/penjualan/PJ-…/struk?baru=1`). Harga berubah: tetap di panel hasil dengan kotak kuning dan tombol **Buka Struk** (sudah terfokus) | Struk langsung siap dicetak (issue #10). Pemberitahuan harga berubah hanya ada di memori layar Jual; kalau langsung pindah halaman, Kasir tidak sempat membacanya dan tidak memberi tahu pembeli | Selalu tetap di panel hasil (satu langkah tambahan di setiap Penjualan); selalu langsung pindah (pemberitahuan harga hilang) |
| Jalur simpan | Server Action `simpanPenjualan` → `supabase.rpc("catat_penjualan")`. Hanya `obat_id` dan `jumlah` yang diteruskan | Sama dengan pola formulir masuk (#6); daftar stok dimuat ulang dalam perjalanan pulang yang sama | Memanggil database langsung dari browser (perlu penghubung Supabase kedua khusus browser, padahal yang lain lewat server) |
| Kode bersama browser–server | `lib/katalog.ts` dan `lib/penjualan.ts` hanya berisi bentuk data dan cara menulisnya; pengambilan data pindah ke halamannya (`app/page.tsx`, `app/staf/jual/page.tsx`) | Layar Jual (berjalan di browser) memakai `tulisRupiah` dkk.; Next.js menolak kode server ikut terbawa ke browser | Menyalin fungsi penulisan ke file lain (aturan tulisan di dua tempat) |

### 4.9 Struk dan Laporan cetak

- Struk memakai lebar kertas 58 mm lewat pengaturan cetak browser (aturan CSS khusus cetak). Isinya: nama apotek, alamat, nomor Penjualan, waktu (WIB), nama tampilan Kasir, daftar Item penjualan (nama, jumlah × harga, subtotal), total, cara bayar, uang diterima dan kembalian (bila tunai), serta tulisan "Terima kasih. Simpan struk ini sebagai bukti pembelian."
- Struk Penjualan yang Dibatalkan diberi tanda besar "DIBATALKAN".
- Laporan dicetak di kertas A4 dengan tombol Cetak browser.

Ditambahkan 17 Oktober 2026 (tiket #10, migrasi `…_struk_penjualan_hari_ini.sql`, [penjelasan](penjelasan/05-struk-penjualan-hari-ini.md)):

| Hal | Keputusan | Alasan | Ditolak |
|---|---|---|---|
| Membuka Struk | Halaman `/staf/penjualan/[nomor]/struk`. Tombol **Cetak Struk** sudah terfokus bila dibuka dari layar Jual (`?baru=1`), jadi Enter = cetak; sesudah mencetak, fokus pindah ke **Penjualan berikutnya** (Enter = kembali ke Jual). Kotak "PJ-… tersimpan. Kembalian Rp…" tampil di atas Struk | Seluruh alur bisa dengan keyboard (NF-03: 3 obat ≤ 30 detik); kembalian tetap terlihat besar setelah pindah halaman | Dialog cetak muncul otomatis (mengejutkan, padahal pembeli belum tentu minta struk); Struk hanya di dalam layar Jual (tidak bisa dicetak ulang, dua versi Struk) |
| Siapa boleh membuka Struk | Tidak dicek halaman; RLS yang menentukan. Penjualan yang tidak boleh dibaca tampil sama dengan nomor yang tidak ada: "Penjualan tidak ditemukan." | Satu penjaga di satu tempat (ADR 0003); orang lain tidak bisa menebak nomor mana yang benar-benar ada | Mengecek pemilik di kode halaman (aturan di dua tempat) |
| Ukuran cetak | Kertas 58 mm, tulisan 48 mm (jarak 5 mm kiri-kanan), huruf monospace 8 pt. Semua ukuran Struk memakai em, jadi Struk di layar (15 px) adalah versi besar yang persis sama dengan hasil cetak | Printer kasir 58 mm hanya mencetak ±48 mm; monospace membuat harga sejajar (ADR 0004) | Lebar penuh 58 mm (tulisan pinggir terpotong) |
| Tinggi kertas | Diukur sesaat sebelum mencetak (event `beforeprint`, juga saat Ctrl+P) lalu ditulis ke `@page struk { size: 58mm <tinggi>mm }`, ditambah 6 mm untuk menyobek | Diuji di Chromium: `58mm auto` ditolak (jatuh ke kertas Letter) dan `58mm` saja menjadi kertas persegi 58 × 58 mm | Tinggi tetap, misalnya 297 mm (printer kasir mengeluarkan kertas kosong panjang) |
| Halaman cetak bernama | Struk memakai `page: struk`, jadi ukuran 58 mm hanya berlaku untuknya. Pita dan menu Area staf disembunyikan saat mencetak | Next.js tidak membuang CSS halaman sebelumnya saat pindah halaman; tanpa nama, Laporan A4 (#12) bisa ikut tercetak 58 mm | `@page` tanpa nama |
| Alamat apotek | Konstanta di `lib/apotek.ts` ("Jl. Contoh Sehat No. 1, Kota Contoh"), Struk mencetak "(alamat contoh)" | ApotikKu bukan apotek sungguhan (SPEC 7); alamat bukan rahasia dan sama di semua tempat | Variabel lingkungan (cocok untuk nomor WhatsApp #5, tetapi untuk alamat hanya menambah langkah di Vercel) |
| Daftar Penjualan hari ini | Tampilan `penjualan_hari_ini` (`security_invoker`) menyaring "hari ini" dengan `private.hari_ini()` dan menyertakan nama Kasir. Kolom: Nomor, Jam, [Kasir untuk Admin], Cara bayar, Total, Status, tautan Struk; terbaru di atas | RLS Admin membaca semua Penjualan, jadi tetap perlu disaring; arti "hari ini menurut WIB" tetap di satu tempat dan bisa dites | Menghitung batas jam 00.00–24.00 WIB di TypeScript (aturan di dua tempat) |
| Baris jumlah | "N Penjualan · Rp…" di atas daftar; Penjualan Dibatalkan tetap tampil (abu-abu, dicoret) tetapi tidak dihitung | Kasir mengecek pekerjaannya (user story 43) tanpa menjumlah sendiri; angka itu sudah terlihat per baris, jadi tidak membuka data baru | Tanpa jumlah; dipisah tunai vs QRIS (tidak ada di PRD) |
| Tanggal lain | Tidak ada pilihan tanggal. Admin tetap bisa membuka Struk lama lewat alamatnya | F-08 = hari ini; tanggal lain adalah tugas Laporan (#12) | Pemilih tanggal untuk Admin (fitur Laporan masuk ke tiket yang salah) |
| Nama obat di Struk | Tampilan `rincian_struk` membaca nama dan Satuan jual lewat `private.obat_untuk_struk` (security definer) | Kasir tidak boleh membaca obat yang diarsipkan; tanpa ini, obat yang diarsipkan Admin (#9) siang hari hilang namanya dari Struk yang dicetak ulang sore harinya. Yang terbuka hanya nama dan satuan, untuk Item penjualan yang memang boleh dibaca | Menyalin nama ke `item_penjualan` (mengubah tabel dan `catat_penjualan` dari #8); membiarkan nama kosong |

Ditambahkan 21 Oktober 2026 (tiket #13, [penjelasan](penjelasan/06-pembatalan.md)):

| Hal | Keputusan | Alasan | Ditolak |
|---|---|---|---|
| Letak tombol Batalkan | Kolom terakhir daftar Penjualan hari ini, hanya untuk Admin dan hanya untuk Penjualan yang belum Dibatalkan. Tidak ada di halaman Struk | Hanya Penjualan hari ini yang bisa dibatalkan (4.4), dan daftar ini memang berisi Penjualan hari ini; satu tempat saja | Tombol juga di Struk (Struk lama tetap bisa dibuka Admin, padahal tidak bisa dibatalkan) |
| Konfirmasi | Jendela di tengah layar (`<dialog>` bawaan browser): Nomor, jam, Kasir, total, akibatnya, tautan "Lihat Struk dulu", kolom **Alasan pembatalan** (sudah terfokus, penghitung 0/200), tombol gelap **Batalkan PJ-…** dan tombol **Jangan batalkan**. Esc = jangan batalkan. Bila ditolak, pesan tampil di jendela dan kursor kembali ke kolom alasan | NF-03 dan user story 64: tombol berbahaya minta konfirmasi; issue #13: alasan wajib "di dalam halaman". Jendela di tengah nyaman di HP maupun laptop. Tombol memakai tinta gelap, bukan merah, karena merah khusus tanda Obat keras (ADR 0004) | `confirm()` bawaan browser (tidak bisa diberi kolom alasan, tampilannya tidak bisa diatur, bisa dimatikan browser); panel di bawah baris (sempit di HP karena tabel bergeser ke samping) |
| Setelah berhasil | Jendela tertutup, daftar dimuat ulang, dan pesan "PJ-… dibatalkan. Stok dikembalikan: … +2 strip." tampil di atas daftar | Admin langsung melihat stoknya benar-benar kembali | Pindah ke halaman lain |
| Jejak di daftar | Baris kecil di bawah Penjualan Dibatalkan: "Dibatalkan pukul 14.05 oleh Admin · Alasan: …" | Issue #13: tanda yang jelas beserta siapa, kapan, alasan | Hanya kata "Dibatalkan" |
| Jejak di Struk | Di bawah tanda DIBATALKAN: Batal (waktu), Oleh, Alasan | Kasir yang mencetak ulang tahu kenapa Penjualannya dibatalkan | Hanya tanda DIBATALKAN |
| Nama pembatal untuk Kasir | Kasir tidak boleh membaca profil Staf lain (RLS), jadi namanya kosong dan layar menulis "Admin" | Hanya Admin yang bisa membatalkan, jadi tulisan itu pasti benar, tanpa membuka data baru | Fungsi khusus yang membuka nama Admin ke Kasir (pintu baru tanpa kebutuhan) |
| Daftar kosong | Di bawah "Belum ada Penjualan hari ini." ada keterangan "Penjualan hari sebelumnya tetap tersimpan. Admin bisa melihatnya di Laporan." | Pengguna sendiri sempat mengira 3 Penjualan kemarin terhapus, padahal hanya bukan "hari ini" (disetujui 21 Oktober 2026). Kasir tetap hanya melihat Penjualan miliknya hari ini; Admin melihat hari lain lewat Laporan (#12) | Pemilih tanggal di halaman ini (tugas Laporan, lihat baris "Tanggal lain" di atas) |

### 4.10 Halaman Obat (Admin)

- Formulir memuat semua kolom tabel `obat` kecuali yang otomatis.
- Saat harga jual diisi lebih tinggi dari harga acuan, muncul peringatan kuning "Harga jual melebihi HET (Rp…)" tetapi tetap bisa disimpan (F-13).
- Menambah stok dilakukan dengan mengubah kolom stok. Pencatatan stok masuk dari supplier ada di milestone 2.
- Tombol Arsipkan dan Kembalikan selalu meminta konfirmasi.

Ditambahkan 22 Desember 2026 (tiket #9, migrasi `…_kelola_obat.sql`, `app/staf/obat/`, [penjelasan](penjelasan/10-kelola-obat.md)):

| Hal | Keputusan | Alasan | Ditolak |
|---|---|---|---|
| Cara menyimpan | Langsung ke tabel `obat` (tambah/ubah) lewat supabase-js, dijaga RLS "hanya Admin aktif" | SPEC 4.5 memang memberi Admin izin langsung (✅), dan aturan isian sudah dijaga aturan kolom tabel sejak migrasi pertama | Fungsi database `simpan_obat` (menambah satu pintu lagi yang isinya sama dengan aturan kolom) |
| Izin per kolom | Izin TAMBAH hanya untuk kolom yang diisi Admin; izin UBAH ditambah `diarsipkan`. `id`, `slug`, `dibuat_pada`, `diubah_pada` tidak bisa dikirim aplikasi | Slug tidak boleh berubah (SPEC 4.2) dan waktu harus jujur; walau pemicu sudah mengurusnya, izin kolom menutup pintunya dari awal | Izin seluruh tabel (Admin bisa mengirim slug lewat DevTools, walau pemicu menimpanya) |
| Hapus | Tetap **tidak ada izin hapus** untuk siapa pun | Aturan bisnis 7: riwayat Penjualan merujuk obat | Tombol Hapus untuk Admin |
| Daftar obat | Tampilan `obat_kelola` (`security_invoker`), berisi semua kolom + `status_stok` dan `sudah_kedaluwarsa` dari fungsi yang sama dengan Katalog dan layar Jual | Status stok tetap dihitung di satu tempat (SPEC 4.3); RLS tabel `obat` tetap berlaku (Kasir tidak melihat yang diarsipkan, Staf nonaktif tidak melihat apa pun) | Menghitung Status stok di TypeScript (aturan di dua tempat) |
| Saringan dan cari | Ditulis di alamat: `?saring=aktif\|diarsipkan\|semua&cari=…`; bawaan Aktif | Bisa dibuka ulang, dibagikan, dan tombol Kembali bekerja | Saringan hanya di memori browser (hilang saat muat ulang) |
| Pemeriksaan isian | Diperiksa dua kali: di Server Action (`lib/obat.ts`, pesan per kolom) dan di database (aturan kolom) | Pesan yang jelas di layar, tetapi penjaga sebenarnya tetap database (ADR 0003) | Hanya di database (pesan teknis seperti `obat_harga_jual_check` tidak bisa dibaca orang awam) |
| Penulisan harga | "4.500", "4500", "Rp4.500" diterima; koma ditolak | Orang Indonesia biasa menulis titik ribuan; rupiah tidak punya sen (SPEC 4.3) | Hanya angka polos (Admin bingung kenapa "4.500" ditolak) |
| Batas akal sehat | Harga ≤ Rp10.000.000, stok ≤ 100.000, nama ≤ 100 huruf | Menangkap salah ketik kelebihan angka nol sebelum masuk Katalog | Tanpa batas |
| Peringatan HET | Muncul sambil mengetik di formulir; di daftar, harga jual di atas HET diberi tanda "Melebihi HET" | F-13: diperingatkan, tidak dihalangi | Menolak penyimpanan (Admin bisa punya alasan sah, misalnya harga beli naik) |
| Konfirmasi | Jendela `<dialog>` seperti Pembatalan, fokus awal di tombol **Jangan** | NF-03 dan user story 64; Enter tidak langsung mengarsipkan | `confirm()` bawaan browser |
| Tautan dari Ringkasan | Nama obat di ketiga panel Ringkasan kini membuka `/staf/obat/[id]` | Disiapkan di #11 (lihat 4.4); Admin bisa langsung menambah stok obat yang hampir habis | — |

### 4.11 Data awal

- **±40 obat generik** yang tersebar di 6 Keluhan, dengan harga acuan dari Keputusan Menteri Kesehatan tentang HET obat generik (PRD sumber [9]) dan golongan dicek ke sumber resmi BPOM. Setiap obat di data awal mencatat sumber harga acuannya. Harga jual awal = harga acuan (aturan bisnis 5). Stok dan tanggal kedaluwarsa dibuat beragam supaya semua Status stok dan keadaan kedaluwarsa muncul saat demo.
- **Akun uji**: di `apotikku`, `admin@apotikku.test` (Admin) dan `kasir@apotikku.test` (Kasir); di `apotikku-uji` ditambah `nonaktif@apotikku.test` (Kasir nonaktif) untuk tes Staf nonaktif. Akun dibuat pemilik project lewat dasbor, profilnya dipasang dengan `supabase/data/profil-staf.sql` (asli) dan `supabase/uji/data-uji.sql` (uji). Password tidak disimpan di repo dan tidak dikirim lewat chat: password akun uji disimpan di secrets GitHub dan `.env.local` (`SUPABASE_UJI_ADMIN_PASSWORD`, `SUPABASE_UJI_KASIR_PASSWORD`, `SUPABASE_UJI_NONAKTIF_PASSWORD`).
- Data awal ditulis sebagai file SQL terpisah dari migrasi, supaya bisa dipasang ulang kapan saja.

Ditambahkan 14 Oktober 2026 (tiket #7, `supabase/data/data-awal.sql`, riset di [`riset/data-awal-obat.md`](riset/data-awal-obat.md)):

| Hal | Keputusan | Alasan | Ditolak |
|---|---|---|---|
| Sumber harga acuan | KMK 092/MENKES/SK/II/2012, dicatat sebagai "harga tahun 2012" | Daftar HET obat generik umum terakhir yang ditemukan di situs resmi Kemenkes | Harga pasar dari toko online (bukan sumber resmi, berubah setiap hari) |
| Harga acuan per Satuan jual | HET kemasan ÷ jumlah Satuan jual di kemasan, **dibulatkan ke bawah** ke rupiah | HET berlaku per kemasan pabrik; pembulatan ke atas melewati HET | Ke atas (melanggar HET); ke ratusan (angka acuan tidak sesuai sumber; pembulatan harga jual wewenang Admin) |
| Kemasan | Per strip bila kemasan berupa kotak berisi strip; utuh bila botol, tube, atau bungkus ≤ 100 butir. Obat yang hanya ada dalam botol 250–1000 butir tidak dimasukkan | Satuan jual yang ada (strip, botol, tube, sachet) cukup tanpa mengubah skema | Mengemas ulang per 10 butir (butuh Satuan jual baru "klip" tanpa masalah nyata di PRD) |
| Golongan | Huruf ke-2 nomor izin edar generik yang berlaku di cekbpom (B/T/K); bila berbeda-beda, yang terbanyak, dan jumlahnya dicatat. Yang hampir seimbang (CTM) tidak dimasukkan | Data resmi BPOM yang tercetak di kemasan dan bisa dicek siapa pun | Menebak dari kebiasaan (Ambroksol ternyata keras); golongan paling ketat (setirizin ikut "perlu resep" padahal 40 dari 48 nomornya bebas terbatas) |
| Vitamin | Hanya vitamin yang terdaftar sebagai obat (Asam Folat, Tablet Tambah Darah, Vitamin A) | Vitamin C dan B kompleks tablet kini terdaftar sebagai suplemen kesehatan, tanpa golongan obat; lingkaran hijau pada suplemen salah mengedukasi (M-06) | Menganggap suplemen sebagai obat bebas |
| Tanggal kedaluwarsa | Relatif terhadap hari pemasangan (`private.hari_ini() + n`) | Setiap pemasangan ulang sebelum demo memunculkan lagi semua keadaan kedaluwarsa | Tanggal tetap (keadaan Segera kedaluwarsa hilang setelah beberapa bulan) |
| Sumber per obat | Komentar SQL per baris + tabel riset, tanpa kolom baru | Sumber hanya untuk penelusuran, tidak dipakai aplikasi | Kolom `sumber_harga_acuan` (migrasi dan isian formulir Admin tanpa kebutuhan di PRD) |
| Pasang ulang | Hapus semua obat lalu isi ulang; menolak berjalan bila sudah ada Penjualan | Obat yang pernah terjual tidak boleh dihapus (aturan bisnis 7) | Pasang ulang tanpa penjaga |

> **Migrasi** = file berurutan berisi perubahan bentuk database. *Analogi:* resep langkah demi langkah; siapa pun yang mengikutinya mendapat database yang sama (ADR 0001).

### 4.12 Pengaturan Supabase

Disepakati 7 Oktober 2026:

| Hal | Keputusan | Alasan |
|---|---|---|
| Kapan dibuat | Saat tiket koding pertama dimulai | Project gratis dijeda bila ±7 hari tidak dipakai; tidak ada gunanya dibuat lebih awal |
| Pemilik | Satu akun milik pemilik repo, login dengan akun GitHub yang 2FA-nya aktif | Tidak ada password bersama yang beredar di grup. Anggota kelompok menguji lewat akun Staf uji di aplikasi, bukan lewat dasbor |
| Lokasi server database | Singapura | Terdekat dengan Indonesia, membantu NF-05. Tidak bisa diubah setelah project dibuat |
| Lokasi server aplikasi (Vercel) | Singapura (`sin1`), diatur di `vercel.json` (9 Oktober 2026, #18) | Sekota dengan database: setiap pertanyaan ke database tidak perlu menyeberang AS ↔ Singapura. Bawaan Vercel adalah Washington (`iad1`). Tanpa server cadangan: fiturnya berbayar dan database juga hanya di Singapura. Hasil ukur (PR #19): waktu tunggu database turun dari median 817 ms (server di AS) ke 38 ms; halaman Katalog selesai dimuat dari 1,09 s ke 0,51 s (diukur dari tempat yang sama) |
| Jumlah project | Dua: `apotikku` (asli) dan `apotikku-uji` (khusus tes otomatis) | Paket gratis mengizinkan 2 project. Project uji bisa dipakai dari laptop, sesi cloud, dan GitHub Actions tanpa Docker |
| Bila tertidur | Dasbor → Resume project (bisa sampai 90 hari). Lewat 90 hari: unduh cadangan atau bangun ulang dari migrasi + data awal di repo | Bentuk database dan data awal selalu tersimpan di repo |

**Kunci Supabase** (diperbarui 9 Oktober 2026, tiket #2): alamat project dan kunci publik (*publishable key*, nama baru untuk anon key) disimpan sebagai variabel lingkungan di tiga tempat saja: file `.env.local` di laptop (tidak ikut ke repo, contohnya di `.env.example`), pengaturan Vercel, dan *secrets* GitHub Actions untuk project uji. **Tidak ada kunci atau password database di pengaturan environment sesi cloud.** Migrasi dan data dipasang lewat connector Supabase yang tersambung ke akun pemilik repo, jadi sesi cloud tidak perlu memegang kunci apa pun. Kunci rahasia (service role / secret key) tidak disimpan di mana pun dalam aplikasi atau repo. Akun Staf uji dibuat sekali lewat dasbor.

> **Connector** = sambungan resmi antara asisten koding dan layanan lain (di sini Supabase) yang izinnya diberikan pemilik akun, bukan lewat kunci yang ditempel. *Analogi:* memberi kurir surat kuasa bertanda tangan untuk mengambil paket, bukan meminjamkan kunci rumah.

| File di repo | Isi | Dipasang di |
|---|---|---|
| `supabase/migrations/*.sql` | Bentuk database (tabel, fungsi, tampilan, RLS), berurutan | Kedua project |
| `supabase/data/data-awal.sql` | Data awal 38 obat bersumber resmi (tiket #7; menggantikan `contoh.sql`). Bisa dipasang ulang sebelum demo | `apotikku` |
| `supabase/data/profil-staf.sql` | Profil akun Staf (peran, nama tampilan); akunnya dibuat di dasbor dulu | `apotikku` |
| `supabase/uji/data-uji.sql` | Baris uji yang tetap + jadwal penyegar tanggal + profil tiga akun Staf uji + fungsi `uji_atur_obat` + satu Penjualan lama (tiket #8) | `apotikku-uji` saja |

> **Variabel lingkungan** = pengaturan yang dibaca aplikasi saat berjalan, disimpan di luar kode. *Analogi:* PIN brankas yang dihafal penjaga, bukan ditulis di pintu brankas.

## 5. Keputusan pengujian

### 5.1 Satu titik uji: database

Semua aturan yang wajib benar tinggal di database, jadi **database adalah satu-satunya titik uji otomatis**. Tes berperan sebagai tiga orang (Pengunjung tanpa login, Kasir, Admin), lalu memanggil database **lewat jalur yang sama dengan aplikasi** (pustaka `supabase-js` dengan kunci publik). Dengan begitu, yang teruji adalah aturan sungguhan: izin, RLS, dan fungsi database sekaligus.

**Tes yang baik menguji perilaku yang terlihat dari luar, bukan cara kerjanya di dalam.** Contoh: "Kasir menjual 2 strip, stok berkurang 2 dan Struk berisi harga database" adalah tes yang baik. "Fungsi memanggil perintah UPDATE satu kali" bukan, karena tes itu rusak setiap kali isi fungsi dirapikan walaupun perilakunya tetap benar.

> **Tes otomatis** = program kecil yang memeriksa aplikasi bekerja sesuai aturan, dan bisa dijalankan ulang kapan saja dengan satu perintah. *Analogi:* daftar periksa pilot sebelum terbang, dijalankan setiap kali, bukan hanya sekali.

### 5.2 Daftar perilaku yang diuji

**Hak akses (NF-01)**
- Pengunjung bisa membaca `katalog`, dan kolomnya tidak memuat stok, harga acuan, atau tanggal kedaluwarsa.
- Pengunjung tidak bisa membaca `obat`, `penjualan`, `item_penjualan`, `profil_staf`, dan tidak bisa menambah atau mengubah apa pun.
- Pengunjung tidak bisa memanggil fungsi apa pun selain membaca `katalog`, termasuk fungsi bawaan Supabase `rls_auto_enable()` (ditolak dengan kode izin, bukan sekadar gagal di tengah jalan).
- Pendaftaran akun umum tertutup (`disable_signup` di pengaturan Auth).
- Kasir hanya membaca profilnya sendiri; Admin membaca semua; tidak ada yang bisa menambah, mengubah, atau menghapus `profil_staf` dari aplikasi.
- Kasir tidak bisa mengubah `obat` secara langsung (termasuk harga dan stok).
- Kasir tidak bisa melihat Penjualan Kasir lain atau Penjualan kemarin.
- Kasir tidak bisa memanggil `batalkan_penjualan`, `ringkasan`, `laporan_pendapatan`.
- Staf yang dinonaktifkan ditolak semua fungsi dan tidak bisa membaca `obat`.
- Obat yang diarsipkan tidak muncul di `katalog` dan tidak terbaca Kasir.

**Penjualan (NF-06, F-06, F-12)**
- Penjualan berhasil: stok berkurang sesuai jumlah, total dan kembalian benar, `harga_satuan` sama dengan harga jual di database.
- Harga yang dikirim dari layar diabaikan.
- Ditolak: keranjang kosong, jumlah ≤ 0, obat diarsipkan, Habis, Sudah kedaluwarsa, stok kurang.
- Ditolak: ada Obat keras tanpa Cek resep. Diterima: keranjang tanpa Obat keras walau Cek resep tidak dicentang.
- Ditolak: tunai dengan uang kurang; QRIS/transfer dengan uang diterima terisi.
- **Utuh atau tidak sama sekali**: keranjang berisi satu obat valid dan satu obat Habis ditolak seluruhnya, dan stok obat yang valid tidak berkurang.
- **Dua Kasir bersamaan**: obat dengan stok 1 dijual oleh dua panggilan serentak; tepat satu berhasil, satu ditolak, dan stok akhir 0.
- Mengubah harga jual setelah Penjualan tidak mengubah `harga_satuan` dan total Penjualan lama.

**Struk dan Penjualan hari ini (F-07, F-08; tiket #10, `tests/penjualan-hari-ini.test.ts`)**
- Penjualan pukul 00.30 dan 23.30 WIB hari ini terhitung hari ini; 23.30 WIB kemarin tidak.
- Kasir hanya melihat Penjualan miliknya hari ini di `penjualan_hari_ini`; Admin melihat semua Staf beserta nama Kasirnya.
- Kasir mencetak ulang Struk miliknya, termasuk nama obat yang sudah diarsipkan; Kasir tidak bisa membaca Penjualan maupun Item penjualan milik Staf lain atau kemarin.
- Admin membuka Struk siapa pun, termasuk Penjualan kemarin.
- Pengunjung ditolak membaca kedua tampilan; Staf nonaktif mendapat daftar kosong.

**Pembatalan (F-14; tiket #13, `tests/pembatalan.test.ts`)**
- Admin membatalkan: status Dibatalkan, stok setiap Item penjualan kembali, siapa/kapan/alasan tercatat; total Penjualan tetap tercatat apa adanya.
- Alasan disimpan tanpa spasi di ujung; tepat 200 huruf diterima.
- Stok tetap kembali walau obatnya sudah diarsipkan.
- Penjualan Dibatalkan tetap tampil di `penjualan_hari_ini` beserta alasannya; Admin melihat nama pembatalnya, Kasir tidak.
- Ditolak dengan pesan kata per kata: alasan kosong (juga hanya spasi/baris kosong), alasan > 200 huruf, nomor tidak ada, membatalkan dua kali (stok hanya kembali sekali), Penjualan hari sebelumnya.
- **Dua Admin bersamaan**: dua sesi Admin uji membatalkan Penjualan yang sama serentak, 3 ronde; tepat satu berhasil dan stok kembali sekali.
- Kasir (juga untuk Penjualannya sendiri dan nomor yang tidak ada), Staf nonaktif, dan Pengunjung ditolak; Admin pun tidak bisa mengubah tabel `penjualan` langsung.
- Penjualan Dibatalkan tidak dihitung di Ringkasan: diuji di #11 (`tests/ringkasan.test.ts`). Untuk Laporan, **diuji di #12** saat `laporan_pendapatan` dibuat.

**Status stok dan kedaluwarsa (aturan bisnis 1–2)**
- Batas stok: 0 → Habis, 1 → Hampir habis, 20 → Hampir habis, 21 → Tersedia.
- Kedaluwarsa kemarin → Habis dan tidak bisa dijual; kedaluwarsa hari ini → masih bisa dijual.
- Segera kedaluwarsa: 90 hari lagi masuk Ringkasan, 91 hari lagi tidak.

**Ringkasan (F-09; tiket #11, `tests/ringkasan.test.ts`)**
- Daftar Hampir habis memuat stok 0, 1, dan 20; tidak memuat stok 21; urut dari stok paling sedikit; menyertakan satuan dan tanggal kedaluwarsa.
- Batas 90 hari: kedaluwarsa 90 hari lagi masuk Segera kedaluwarsa, 91 hari lagi tidak.
- Kedaluwarsa hari ini masuk Segera kedaluwarsa (bukan Sudah kedaluwarsa); kedaluwarsa kemarin sebaliknya.
- Obat yang diarsipkan tidak ikut di ketiga daftar.
- Pendapatan bertambah sebesar Penjualan yang baru dicatat, lalu berkurang lagi setelah Penjualan itu dibatalkan (diuji lewat **selisih**, karena file tes lain ikut mencatat Penjualan hari ini).
- Kasir, Staf nonaktif, dan Pengunjung ditolak.

**Laporan (F-11; tiket #12, `tests/laporan.test.ts`)**
- Total di laporan sama dengan penjumlahan manual data uji (ukuran M-04 di PRD): kemarin dibandingkan tepat; hari ini dibandingkan bila tabel tidak berubah selama pemanggilan (file tes lain berjalan bersamaan).
- Penjualan pukul 23.30 WIB terhitung hari itu, bukan hari berikutnya; rentang kemarin–hari ini terpisah tepat per tanggal WIB (penjumlahan manual memakai batas `+07:00`).
- Penjualan Dibatalkan tidak dihitung (tes membatalkan satu Penjualannya sendiri lebih dulu).
- Rincian per obat menjumlahkan jumlah terjual dan subtotal dengan benar, urut pendapatan terbesar, dan tetap menulis nama obat yang diarsipkan.
- Periode tanpa Penjualan mengembalikan 0 dan daftar kosong.
- Ditolak dengan pesan kata per kata: `dari` > `sampai`, tanggal kosong, lebih dari 366 hari (tepat 366 hari diterima); Kasir dan Staf nonaktif ditolak; Pengunjung tidak bisa memanggil (kode izin).

### 5.3 Alat dan tempat menjalankan

- **Database uji** terpisah dari database asli: project Supabase gratis kedua `apotikku-uji` (SPEC 4.12), sehingga tes bisa dijalankan dari laptop, sesi cloud, dan GitHub Actions tanpa Docker.
- **Alat tes**: Vitest (penjalan tes untuk JavaScript/TypeScript) + `supabase-js`. Tes hanya memegang kunci publik, jadi tes **tidak** membentuk ulang database. Database uji dibentuk dari migrasi yang sama dan diisi data uji yang tetap (`supabase/uji/data-uji.sql`) setiap kali ada migrasi baru, lewat connector Supabase.
- **Tanggal yang bergeser**: tes "kedaluwarsa kemarin" dan "kedaluwarsa hari ini" butuh tanggal yang selalu relatif terhadap hari ini (WIB). Project uji punya jadwal kecil (pg_cron) yang menyegarkan dua baris itu setiap menit. Jadwal ini hanya ada di project uji, tidak di project asli.
- **Tes yang mengubah data** (Penjualan, kelola obat) mulai tiket #6 dan #8 berjalan sebagai Staf uji dan membersihkan atau memakai data miliknya sendiri, supaya tes bisa diulang.
- **Tes Penjualan bisa diulang** (16 Oktober 2026, tiket #8): sebelum setiap tes, stok dan harga obat `uji-jual-*` dikembalikan ke angka awal lewat fungsi `public.uji_atur_obat`. Fungsi ini **hanya ada di project uji** (dipasang `data-uji.sql`, bukan migrasi), hanya bisa dipanggil Admin uji, dan hanya untuk slug `uji-jual-*`. Penjualan uji tidak dihapus (aturan bisnis 7); mereka menumpuk di project uji dan tidak mengganggu, karena setiap tes mencari Penjualannya sendiri lewat Nomor Penjualan. `data-uji.sql` tidak lagi menghapus obat, karena obat yang pernah terjual dirujuk Item penjualan. Ditolak: jadwal pg_cron penyetel stok (bisa bertabrakan dengan tes yang sedang berjalan); membuat obat baru per tes (Admin belum boleh menambah obat sampai #9, dan tabel menumpuk).
- **Penjualan berjam tetap** (17 Oktober 2026, tiket #10): `data-uji.sql` menyimpan empat Penjualan uji (Kasir uji pukul 00.30 dan 23.30 WIB hari ini, 23.30 WIB kemarin; Admin uji pukul 12.00 WIB hari ini). Waktunya disegarkan setiap menit oleh jadwal pg_cron, seperti tanggal kedaluwarsa. Pukul 00.30 WIB = 17.30 UTC kemarin, jadi kalau "hari ini" salah dihitung dengan UTC, tes langsung gagal. Tes #10 **tidak mencatat Penjualan baru**, supaya tidak mengganggu angka stok tes Penjualan yang berjalan bersamaan. Ditolak: mencatat Penjualan di dalam tes (waktunya selalu "sekarang", jadi batas jam tidak bisa diuji).
- **Tes Ringkasan** (4 November 2026, tiket #11): `data-uji.sql` menambah dua obat, `Uji Kedaluwarsa 90 Hari` dan `Uji Kedaluwarsa 91 Hari`, yang tanggalnya ikut disegarkan jadwal pg_cron setiap menit. Keduanya menguji batas 90 hari dari dua sisi. Stoknya sengaja 50 supaya tidak ikut masuk daftar Hampir habis. Untuk menguji pendapatan, tes ini mencatat satu Penjualan memakai obat **miliknya sendiri**, `Uji Jual Ringkasan` (stok 100.000). Memakai obat tes lain pernah membuat `pembatalan.test.ts` gagal, karena tes itu memeriksa angka stok yang tepat sementara kedua file berjalan bersamaan. Angka pendapatan **tidak** dibandingkan dengan angka tetap maupun dengan selisih sebelum/sesudah, karena file tes lain berjalan bersamaan dan ikut **menambah maupun membatalkan** Penjualan, sehingga angkanya bisa naik dan turun sendiri. Yang dipakai: angka dari `ringkasan()` dibandingkan dengan penjumlahan yang dihitung tes itu sendiri dari tampilan `penjualan_hari_ini`. Supaya adil, tabel dibaca sebelum dan sesudah memanggil fungsinya; perbandingan baru dilakukan bila kedua bacaan sama persis (tidak ada perubahan di tengah), dan diulang sampai 6 kali bila berubah. Ditolak: selisih sebelum/sesudah (gagal di CI ketika tes lain membatalkan Penjualan di tengah); menjalankan file tes satu per satu (seluruh rangkaian tes jadi jauh lebih lama).
- **Tes Pembatalan** (21 Oktober 2026, tiket #13): memakai obat khusus `uji-jual-batal-*` (A, B, Arsip), terpisah dari obat tes Penjualan, karena file tes berjalan bersamaan dan masing-masing menyetel ulang stok obatnya sendiri. Slug berawalan `uji-jual-` supaya `uji_atur_obat` bisa langsung dipakai. Setiap tes mencatat Penjualannya sendiri lalu membatalkannya; Penjualan uji berjam tetap (#10) tidak disentuh. Untuk tes obat yang diarsipkan, `data-uji.sql` menambah fungsi `uji_arsipkan_obat` dengan penjaga yang sama (hanya project uji, hanya Admin, hanya `uji-jual-*`). Ditolak: menambah parameter ke `uji_atur_obat` (perlu menghapus fungsi lama, dan perintah hapus lewat connector menunggu konfirmasi sehingga tertahan).
- **Tes dua Kasir bersamaan**: dua sesi berbeda (Kasir uji dan Admin uji) memanggil `catat_penjualan` serentak untuk obat ber-stok 1, diulang 3 ronde. Ditolak: akun Kasir uji kedua (perlu dasbor dan secret baru, padahal yang diuji adalah penguncian stoknya, bukan perannya).

> **pg_cron** = penjadwal tugas di dalam PostgreSQL. *Analogi:* alarm yang setiap menit mengingatkan petugas mengganti kertas tanggal di papan.
- **Dijalankan otomatis** setiap ada Pull Request lewat GitHub Actions (gratis untuk repo publik), supaya perubahan yang merusak aturan ketahuan sebelum digabung.

> **GitHub Actions** = layanan GitHub yang menjalankan perintah otomatis setiap ada perubahan. *Analogi:* petugas QC di pabrik yang memeriksa setiap barang sebelum masuk gudang.

### 5.4 Yang diuji manual

- **Kemudahan pakai (NF-03)**: anggota kelompok berperan sebagai Pengunjung dan Kasir, diukur dengan stopwatch: harga ditemukan ≤ 2 langkah; Penjualan 3 obat ≤ 30 detik; Kasir baru siap setelah ≤ 5 menit penjelasan.
- **Tampilan (NF-04)**: Katalog dicek di layar 360 px; layar Jual di laptop/tablet.
- **Kecepatan (NF-05)**: Katalog dibuka di HP dengan koneksi 4G, waktu muat < 3 detik.
- **Cetak (F-07, F-11)**: Struk dicek di pratinjau cetak 58 mm; Laporan di A4.

Tampilan **tidak** diuji otomatis di versi 1. Aturan pentingnya sudah dijaga di database, dan tes tampilan otomatis mudah rusak setiap kali desain berubah. Bisa ditambahkan setelah tampilan stabil.

### 5.5 Contoh sebelumnya

Belum ada. ApotikKu versi 1 tidak punya tes otomatis. Tes Penjualan menjadi contoh pertama yang diikuti tes lain.

Mulai tiket #8, contohnya adalah [`tests/penjualan.test.ts`](../tests/penjualan.test.ts): login lewat alat bersama [`tests/bantu.ts`](../tests/bantu.ts), atur data milik tes sendiri di `beforeEach`, panggil database persis seperti layar, lalu periksa perilaku yang terlihat (stok, total, pesan kata per kata), bukan isi fungsinya.

## 6. Di luar cakupan

Sama dengan PRD bagian 9:

- **Milestone 2**: stok masuk dan data supplier, kedaluwarsa per batch, impor obat dari Excel/CSV, catatan siapa mengubah harga dan stok, kelola akun Staf dari aplikasi, foto obat.
- **Tidak dikerjakan**: checkout atau pemesanan online, QRIS sungguhan, penjualan per butir, penyimpanan resep atau data pasien, platform banyak apotek, fitur AI.
- Juga tidak di versi 1: tes tampilan otomatis, mode gelap, satu obat dengan lebih dari satu Keluhan.

## 7. Catatan lanjutan

**Yang masih harus dipastikan sebelum atau saat koding**
- Data HET dan golongan setiap obat di data awal harus dicek ke sumber resmi dan dicantumkan sumbernya (validasi lewat studi pustaka). Selesai di tiket #7: [`riset/data-awal-obat.md`](riset/data-awal-obat.md).
- Nomor WhatsApp dan alamat apotek untuk Struk: pakai data contoh yang jelas bertanda contoh, karena ApotikKu bukan apotek sungguhan. Alamat selesai di tiket #10 (`lib/apotek.ts`); nomor WhatsApp di tiket #5.
- Paket gratis Supabase dijeda bila ±1 minggu tidak dipakai; buka aplikasi sebelum demo (PRD bagian 11).

**Kalau dosen bertanya…**

**"Kenapa logika Penjualan ditaruh di database, bukan di kode Next.js?"**
Karena di Supabase browser bisa tersambung langsung ke database. Kalau aturannya hanya ada di kode Next.js, orang bisa melewati kode itu dan menulis langsung ke tabel. Fungsi database adalah satu-satunya pintu untuk mencatat Penjualan, jadi aturannya tidak bisa dilewati. Bonusnya, fungsi database berjalan dalam satu transaksi, sehingga stok tidak bisa minus walau dua Kasir menjual bersamaan.

**"Kenapa uangnya disimpan sebagai bilangan bulat?"**
Rupiah tidak punya sen, dan angka desimal di komputer bisa meleset sedikit. Bilangan bulat selalu tepat.

**"Kenapa Kasir tidak bisa melihat Penjualan Kasir lain?"**
Daftar semua Penjualan hari ini sama dengan laporan pendapatan harian, dan laporan pendapatan adalah wewenang Admin. Kasir cukup melihat Penjualannya sendiri untuk mengecek dan mencetak ulang Struk.

**"Kenapa tampilan `katalog` diberi peringatan oleh Supabase, kok dibiarkan?"**
Peringatan itu mengingatkan bahwa tampilan berjalan dengan hak pemiliknya. Itu memang tujuannya: Pengunjung tidak boleh membaca tabel `obat` (karena ada angka stok dan harga acuan), tetapi perlu melihat Status stok. Tampilan ini menghitung statusnya lalu hanya memperlihatkan kolom yang aman. Ada tes yang memastikan kolom rahasia tidak pernah muncul.

**"Kenapa hanya database yang diuji otomatis?"**
Karena semua aturan yang kalau salah merugikan (hak akses, stok, harga, laporan) ada di sana. Tampilan diuji manual dengan target waktu yang terukur. Ini pilihan sadar supaya waktu kelompok dipakai untuk menguji hal yang paling berisiko.

**"Kenapa satu obat hanya satu Keluhan?"**
Data awal kami tidak membutuhkan lebih, dan satu kolom jauh lebih sederhana. Bila nanti dibutuhkan, bisa diubah lewat migrasi baru tanpa merombak aplikasi.

**"Kenapa Penjualan kemarin tidak bisa dibatalkan, padahal Admin pemilik apotek?"**
Pembatalan di ApotikKu sama dengan *void* di mesin kasir: koreksi sebelum tutup kasir. Obat Penjualan kemarin sudah dibawa pulang pembeli, jadi kalau stoknya "dikembalikan", angka di aplikasi lebih besar daripada isi rak. Uang kemarin juga sudah dihitung, dan Laporannya bisa berubah diam-diam. Pengembalian barang hari sebelumnya adalah retur, yaitu transaksi baru, dan belum dibutuhkan di versi 1 ([riset](riset/pembatalan-hari-ini.md)).

**"Kenapa `status_stok` disimpan di skema `private`, bukan `public`?"**
Karena tampilan `katalog` dibaca Pengunjung, dan PostgreSQL mengecek izin fungsi di dalam tampilan memakai hak Pengunjung. Jadi Pengunjung harus boleh menjalankan `status_stok`. Kalau fungsinya di `public`, Supabase otomatis membukanya sebagai alamat API, dan siapa pun bisa memanggilnya langsung. Di `private`, fungsi itu hanya bisa dipakai dari dalam database. Kesalahan ini justru ditemukan oleh tes otomatis pertama kami.

**"Kenapa peran tidak dicek di proxy saja, seperti rencana awal?"**
Panduan resmi Next.js 16 menyebut proxy bukan untuk mengambil data dan tidak boleh jadi satu-satunya penentu hak akses. Proxy kami hanya mengecek "sudah login atau belum" tanpa bertanya ke database, jadi cepat. Halaman memang harus membaca profil Staf untuk menampilkan nama dan menu, jadi pengecekan peran ikut di sana. Penjaga datanya tetap RLS.

**"Kenapa Keluar memuat ulang seluruh halaman? Bukankah aplikasi modern tidak perlu memuat ulang?"**
Kami menemukannya saat menguji di browser. Next.js menyimpan halaman yang baru dikunjungi dalam keadaan tersembunyi supaya tombol Kembali cepat. Setelah Keluar tanpa muat ulang, nama Kasir masih ada tersembunyi di halaman masuk. Kelak isinya bisa berupa daftar Penjualan. Di komputer kasir yang dipakai bergantian, itu kebocoran. Muat ulang penuh menghapus semua sisa itu, dan panduan Next.js sendiri menyarankan cara ini untuk logout.

**"Kalau tes cuma memegang kunci publik, bagaimana data ujinya selalu benar?"**
Data uji dipasang sekali lewat connector Supabase dan tidak bisa diubah Pengunjung (itu juga yang diuji). Dua baris yang tanggalnya harus selalu "kemarin" dan "hari ini" disegarkan oleh jadwal pg_cron setiap menit, hanya di project uji.
