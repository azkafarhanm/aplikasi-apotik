-- Migrasi 7: Kelola obat untuk Admin (tiket #9)
-- Rujukan: docs/SPEC.md 4.3 (tabel obat), 4.5 (RLS), 4.10; ADR 0003;
-- docs/penjelasan/10-kelola-obat.md.
--
-- Isi migrasi ini:
--   1. Izin TAMBAH dan UBAH tabel obat, hanya untuk Admin aktif (lewat RLS).
--   2. Tampilan obat_kelola: daftar SEMUA obat untuk halaman /staf/obat,
--      lengkap dengan Status stok yang dihitung fungsi yang sama dengan
--      Katalog dan layar Jual.
--
-- Tetap TIDAK ADA izin hapus (DELETE) untuk siapa pun (aturan bisnis 7): obat
-- yang tidak dijual lagi diarsipkan, supaya riwayat Penjualannya tetap utuh.
--
-- Aturan project: objek baru TIDAK otomatis terbuka untuk anon/authenticated,
-- jadi setiap izin (GRANT) ditulis di sini secara eksplisit.

-- ---------------------------------------------------------------------------
-- 1. Izin tambah dan ubah obat (SPEC 4.5)
-- ---------------------------------------------------------------------------
-- Izin ditulis PER KOLOM. Kolom yang diisi otomatis tidak bisa dikirim dari
-- aplikasi sama sekali:
--   id           : nomor urut otomatis
--   slug         : dibuat pemicu obat_atur_slug dari nama, dan tidak pernah
--                  berubah walau nama diubah (SPEC 4.2)
--   dibuat_pada  : waktu otomatis
--   diubah_pada  : diisi pemicu obat_atur_slug setiap kali obat diubah
-- `diarsipkan` hanya boleh diubah (Arsipkan / Kembalikan), tidak diisi saat
-- menambah obat: obat baru selalu aktif.
--
-- Izin tabel di sini baru "pintu"; siapa yang boleh lewat ditentukan aturan
-- RLS di bawahnya (Admin aktif saja). Kasir tetap tidak bisa mengubah obat:
-- stok hanya berkurang lewat catat_penjualan (SPEC 4.4).
grant insert (
  nama, bentuk, keluhan, golongan, satuan_jual, isi_per_satuan, kegunaan,
  harga_jual, harga_acuan, stok, tanggal_kedaluwarsa
) on table public.obat to authenticated;

grant update (
  nama, bentuk, keluhan, golongan, satuan_jual, isi_per_satuan, kegunaan,
  harga_jual, harga_acuan, stok, tanggal_kedaluwarsa, diarsipkan
) on table public.obat to authenticated;

create policy "Admin menambah obat"
  on public.obat
  for insert
  to authenticated
  with check ((select private.peran_saya()) = 'admin');

-- using = baris mana yang boleh diubah; with check = hasil ubahannya juga
-- harus tetap memenuhi aturan (Admin aktif).
create policy "Admin mengubah obat"
  on public.obat
  for update
  to authenticated
  using ((select private.peran_saya()) = 'admin')
  with check ((select private.peran_saya()) = 'admin');

-- ---------------------------------------------------------------------------
-- 2. Tampilan obat_kelola: daftar obat untuk halaman Obat (Admin)
-- ---------------------------------------------------------------------------
-- security_invoker = true: tampilan membaca tabel obat dengan hak SI PEMBACA,
-- jadi aturan RLS obat tetap berlaku. Admin melihat semua obat, termasuk yang
-- diarsipkan; Pengunjung dan Staf nonaktif mendapat daftar kosong.
--
-- Status stok TIDAK dihitung di layar, tetapi dengan private.status_stok, sama
-- dengan Katalog, layar Jual, dan Ringkasan (SPEC 4.3: satu tempat).
create view public.obat_kelola
with (security_invoker = true)
as
select
  id,
  slug,
  nama,
  bentuk,
  keluhan,
  golongan,
  satuan_jual,
  isi_per_satuan,
  kegunaan,
  harga_jual,
  harga_acuan,
  stok,
  tanggal_kedaluwarsa,
  diarsipkan,
  diubah_pada,
  private.status_stok(stok, tanggal_kedaluwarsa)   as status_stok,
  private.sudah_kedaluwarsa(tanggal_kedaluwarsa)   as sudah_kedaluwarsa
from public.obat;

comment on view public.obat_kelola is
  'Semua obat (termasuk yang diarsipkan) untuk halaman Obat Admin, dengan Status stok. Mengikuti RLS tabel obat.';

revoke all on table public.obat_kelola from anon, authenticated;
grant select on table public.obat_kelola to authenticated;
