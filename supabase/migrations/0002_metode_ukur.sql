-- Pilihan cara menentukan ukuran pada pesanan custom:
--   'sendiri' = pelanggan mengisi panjang x lebar x tinggi
--   'survei'  = tukang datang ke rumah untuk mengukur (ukuran boleh kosong, alamat diisi)
alter table pesanan
  add column if not exists metode_ukur text not null default 'sendiri'
    check (metode_ukur in ('sendiri', 'survei')),
  add column if not exists alamat_survei text
    check (char_length(alamat_survei) <= 200);

alter table pesanan drop constraint if exists pesanan_tipe_ok;
alter table pesanan add constraint pesanan_tipe_ok check (
  (tipe = 'katalog' and produk_id is not null)
  or (
    tipe = 'custom' and jenis_furniture is not null
    and (
      (metode_ukur = 'survei' and alamat_survei is not null)
      or (metode_ukur = 'sendiri' and panjang_cm > 0 and lebar_cm > 0 and tinggi_cm > 0)
    )
  )
);