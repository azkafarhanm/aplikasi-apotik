-- Migrasi: Laporan pendapatan per periode untuk Admin (tiket #12)
-- Rujukan: docs/SPEC.md 4.4 (laporan_pendapatan), 4.5, 4.9; ADR 0003;
-- docs/penjelasan/11-laporan.md.
--
-- Tidak ada tabel atau izin tulis baru. Migrasi ini hanya menambah SATU fungsi
-- baca yang mengecek sendiri pemanggilnya (Admin aktif), sama polanya dengan
-- ringkasan() di tiket #11.
--
-- Aturan project: objek baru TIDAK otomatis terbuka untuk anon/authenticated,
-- jadi setiap izin (GRANT) ditulis di sini secara eksplisit.

-- ---------------------------------------------------------------------------
-- laporan_pendapatan(dari, sampai): laporan untuk satu periode (SPEC 4.4)
-- ---------------------------------------------------------------------------
-- dari, sampai : tanggal (WIB), keduanya ikut dihitung. Hari ini saja:
--                dari = sampai = hari ini.
--
-- Mengembalikan JSON berisi:
--   dari, sampai       : periode yang dihitung
--   pendapatan         : jumlah rupiah Penjualan berstatus selesai
--   jumlah_penjualan   : banyaknya Penjualan itu
--   per_hari           : [{tanggal, jumlah_penjualan, pendapatan}] untuk hari
--                        yang ada Penjualannya, urut tanggal
--   per_obat           : [{obat_id, nama, satuan_jual, jumlah, pendapatan}],
--                        urut pendapatan terbesar (lalu nama)
--
-- "Tanggal" sebuah Penjualan dihitung menurut WIB (Asia/Jakarta), bukan UTC
-- (SPEC 4.3). Contoh: Penjualan pukul 00.30 WIB tanggal 6 tercatat di server
-- sebagai 17.30 UTC tanggal 5, tetapi di Laporan masuk tanggal 6.
--
-- Penjualan Dibatalkan TIDAK dihitung, baik di total, per hari, maupun per
-- obat (F-14, aturan bisnis 7): hanya status 'selesai' yang dijumlahkan.
--
-- Pendapatan per obat memakai item_penjualan.subtotal, yaitu harga SAAT
-- TERJUAL (salinan), jadi perubahan harga di halaman Obat (#9) tidak mengubah
-- Laporan lama (NF-06, user story 56). Nama obat tetap terbaca walaupun obatnya
-- sudah diarsipkan.
--
-- Periode paling panjang 366 hari, supaya satu permintaan tidak membuat
-- database menghitung bertahun-tahun data sekaligus; satu tahun cukup untuk
-- laporan apotek kecil.
--
-- security definer + search_path kosong: sama dengan ringkasan() (lihat
-- penjelasan di migrasi …_ringkasan.sql).
create function public.laporan_pendapatan(dari date, sampai date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  mulai        timestamptz;
  akhir        timestamptz;
  pendapatan_  bigint;
  jumlah_      bigint;
begin
  if private.peran_saya() is distinct from 'admin' then
    raise exception 'Hanya Admin yang bisa melihat Laporan.';
  end if;

  if dari is null or sampai is null then
    raise exception 'Pilih tanggal awal dan tanggal akhir Laporan.';
  end if;

  if dari > sampai then
    raise exception 'Tanggal awal tidak boleh setelah tanggal akhir.';
  end if;

  if sampai - dari > 365 then
    raise exception 'Periode Laporan paling panjang 366 hari.';
  end if;

  -- Batas waktu dalam WIB: dari pukul 00.00 WIB tanggal awal sampai sebelum
  -- pukul 00.00 WIB hari sesudah tanggal akhir.
  mulai := (dari::timestamp at time zone 'Asia/Jakarta');
  akhir := ((sampai + 1)::timestamp at time zone 'Asia/Jakarta');

  select coalesce(sum(p.total), 0), count(*)
    into pendapatan_, jumlah_
    from public.penjualan p
   where p.status = 'selesai'
     and p.waktu >= mulai
     and p.waktu <  akhir;

  return jsonb_build_object(
    'dari',             dari,
    'sampai',           sampai,
    'pendapatan',       pendapatan_,
    'jumlah_penjualan', jumlah_,

    'per_hari', coalesce((
      select jsonb_agg(
               jsonb_build_object(
                 'tanggal',          h.tanggal,
                 'jumlah_penjualan', h.jumlah,
                 'pendapatan',       h.pendapatan
               )
               order by h.tanggal
             )
        from (
          select (p.waktu at time zone 'Asia/Jakarta')::date as tanggal,
                 count(*)                                     as jumlah,
                 sum(p.total)                                 as pendapatan
            from public.penjualan p
           where p.status = 'selesai'
             and p.waktu >= mulai
             and p.waktu <  akhir
           group by 1
        ) h
    ), '[]'::jsonb),

    'per_obat', coalesce((
      select jsonb_agg(
               jsonb_build_object(
                 'obat_id',     o.obat_id,
                 'nama',        o.nama,
                 'satuan_jual', o.satuan_jual,
                 'jumlah',      o.jumlah,
                 'pendapatan',  o.pendapatan
               )
               order by o.pendapatan desc, o.nama
             )
        from (
          select i.obat_id,
                 ob.nama,
                 ob.satuan_jual,
                 sum(i.jumlah)   as jumlah,
                 sum(i.subtotal) as pendapatan
            from public.item_penjualan i
            join public.penjualan p on p.id = i.penjualan_id
            join public.obat ob     on ob.id = i.obat_id
           where p.status = 'selesai'
             and p.waktu >= mulai
             and p.waktu <  akhir
           group by i.obat_id, ob.nama, ob.satuan_jual
        ) o
    ), '[]'::jsonb)
  );
end;
$$;

comment on function public.laporan_pendapatan(date, date) is
  'Laporan pendapatan Admin untuk periode (tanggal WIB, kedua ujung ikut): total, jumlah Penjualan, rincian per hari dan per obat. Penjualan Dibatalkan tidak dihitung.';

-- Pengunjung (anon) tidak boleh memanggil; hanya akun yang login. Siapa yang
-- boleh di antara mereka (Admin aktif) dicek di dalam fungsi. Peringatan
-- pemeriksa keamanan Supabase "Signed-In Users Can Execute SECURITY DEFINER
-- Function" disengaja, sama dengan ringkasan(), dan dijaga
-- tests/laporan.test.ts (Kasir, Staf nonaktif, dan Pengunjung ditolak).
revoke all on function public.laporan_pendapatan(date, date) from public, anon;
grant execute on function public.laporan_pendapatan(date, date) to authenticated;
