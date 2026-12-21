-- JatiLiving: skema, fungsi, trigger, RLS, dan storage (PRD Bagian 12)
create extension if not exists pgcrypto;

-- ========== TIPE ==========
create type status_pesanan as enum
  ('diterima','menunggu_konfirmasi','produksi','finishing','siap_dikirim','selesai');
create type tipe_pesanan as enum ('katalog','custom');
create type finishing_jenis as enum ('natural','teak_oil','pelitur');

-- ========== TABEL ==========
create table admin (
  id          uuid primary key references auth.users(id) on delete cascade,
  nama        text not null,
  status      text not null default 'aktif' check (status in ('aktif','nonaktif')),
  dibuat_pada timestamptz not null default now()
);

create table kategori (
  id         uuid primary key default gen_random_uuid(),
  nama       text not null unique,
  slug       text not null unique,
  gambar_url text,
  urutan     int  not null default 0
);

create table produk (
  id                 uuid primary key default gen_random_uuid(),
  kode               text not null unique,
  slug               text not null unique,
  nama               text not null,
  kategori_id        uuid not null references kategori(id) on delete restrict,
  deskripsi          text,
  material           text not null default 'Kayu jati 100%',
  ukuran_p           numeric(6,1),
  ukuran_l           numeric(6,1),
  ukuran_t           numeric(6,1),
  finishing_tersedia finishing_jenis[] not null default '{natural,teak_oil,pelitur}'
                     check (cardinality(finishing_tersedia) >= 1),
  terlaris           boolean not null default false,
  unggulan           boolean not null default false,
  aktif              boolean not null default true,
  dibuat_pada        timestamptz not null default now(),
  diperbarui_pada    timestamptz not null default now()
);

create table produk_gambar (
  id        uuid primary key default gen_random_uuid(),
  produk_id uuid not null references produk(id) on delete cascade,
  url       text not null,
  alt       text,
  urutan    int  not null default 0
);
create index on produk_gambar (produk_id, urutan);

create table pesanan (
  id                    uuid primary key default gen_random_uuid(),
  kode                  text not null unique default '',
  kunci_idempoten       uuid unique,
  tipe                  tipe_pesanan not null,
  produk_id             uuid references produk(id) on delete restrict,
  nama_pelanggan        text not null,
  no_whatsapp           text not null,
  jenis_furniture       text,
  panjang_cm            numeric(7,1),
  lebar_cm              numeric(7,1),
  tinggi_cm             numeric(7,1),
  finishing             finishing_jenis not null default 'natural',
  jumlah                int not null default 1 check (jumlah between 1 and 99),
  gambar_referensi_path text,
  catatan               text check (char_length(catatan) <= 500),
  status                status_pesanan not null default 'diterima',
  dipesan_pada          timestamptz not null default now(),
  diperbarui_pada       timestamptz not null default now(),
  constraint pesanan_tipe_ok check (
    (tipe = 'katalog' and produk_id is not null)
    or (tipe = 'custom' and jenis_furniture is not null
        and panjang_cm > 0 and lebar_cm > 0 and tinggi_cm > 0)
  )
);
create index on pesanan (status, dipesan_pada desc);
create index on pesanan (dipesan_pada desc);

create table riwayat_status (
  id         uuid primary key default gen_random_uuid(),
  pesanan_id uuid not null references pesanan(id) on delete cascade,
  admin_id   uuid references admin(id),
  status     status_pesanan not null,
  waktu      timestamptz not null default now(),
  catatan    text check (char_length(catatan) <= 200)
);
create index on riwayat_status (pesanan_id, waktu);

create table kode_counter (
  prefix text not null, periode text not null, terakhir int not null,
  primary key (prefix, periode)
);
create table rate_limit (
  kunci text primary key, jumlah int not null default 0,
  mulai timestamptz not null default now()
);

-- ========== FUNGSI & TRIGGER ==========
create or replace function buat_kode(p_prefix text) returns text
language plpgsql security definer set search_path = public as $$
declare v_periode text := to_char(now() at time zone 'Asia/Jakarta','YYMM'); v_n int;
begin
  insert into kode_counter(prefix, periode, terakhir) values (p_prefix, v_periode, 1)
  on conflict (prefix, periode) do update set terakhir = kode_counter.terakhir + 1
  returning terakhir into v_n;
  return p_prefix || '-' || v_periode || '-' || lpad(v_n::text, 3, '0');
end $$;

create or replace function pesanan_isi_kode() returns trigger
language plpgsql as $$
begin
  if new.kode is null or new.kode = '' then
    new.kode := buat_kode(case new.tipe when 'katalog' then 'JL' else 'CR' end);
  end if;
  return new;
end $$;
create trigger t_pesanan_kode before insert on pesanan
  for each row execute function pesanan_isi_kode();

create or replace function jaga_urutan_status() returns trigger
language plpgsql as $$
declare urut status_pesanan[] := enum_range(null::status_pesanan);
begin
  if new.status <> old.status then
    if old.status = 'selesai'
       or array_position(urut, new.status) <> array_position(urut, old.status) + 1 then
      raise exception 'Status harus maju satu tahap dan pesanan selesai tidak dapat diubah';
    end if;
    new.diperbarui_pada := now();
  end if;
  return new;
end $$;
create trigger t_pesanan_urutan before update on pesanan
  for each row execute function jaga_urutan_status();

create or replace function catat_riwayat() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or new.status <> old.status then
    insert into riwayat_status(pesanan_id, admin_id, status, catatan)
    values (new.id, auth.uid(), new.status,
            nullif(current_setting('app.catatan_status', true), ''));
  end if;
  return new;
end $$;
create trigger t_pesanan_riwayat after insert or update on pesanan
  for each row execute function catat_riwayat();

create or replace function produk_sentuh() returns trigger
language plpgsql as $$
begin new.diperbarui_pada := now(); return new; end $$;
create trigger t_produk_sentuh before update on produk
  for each row execute function produk_sentuh();

create or replace function is_admin_aktif() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from admin where id = auth.uid() and status = 'aktif')
$$;

create or replace function ubah_status_pesanan(
  p_id uuid, p_status status_pesanan, p_catatan text default null)
returns pesanan language plpgsql security invoker set search_path = public as $$
declare r pesanan;
begin
  perform set_config('app.catatan_status', coalesce(left(p_catatan, 200), ''), true);
  update pesanan set status = p_status where id = p_id returning * into r;
  if not found then raise exception 'Pesanan tidak ditemukan atau akses ditolak'; end if;
  return r;
end $$;

create or replace function cek_rate_limit(p_kunci text, p_maks int, p_detik int)
returns boolean language plpgsql security definer set search_path = public as $$
declare v int;
begin
  insert into rate_limit(kunci, jumlah, mulai) values (p_kunci, 1, now())
  on conflict (kunci) do update set
    jumlah = case when rate_limit.mulai < now() - make_interval(secs => p_detik)
                  then 1 else rate_limit.jumlah + 1 end,
    mulai  = case when rate_limit.mulai < now() - make_interval(secs => p_detik)
                  then now() else rate_limit.mulai end
  returning jumlah into v;
  return v <= p_maks;
end $$;

-- Fungsi internal tidak boleh dipanggil klien; service role tetap boleh
revoke execute on function buat_kode(text), cek_rate_limit(text,int,int)
  from public, anon, authenticated;
grant execute on function buat_kode(text), cek_rate_limit(text,int,int) to service_role;
grant execute on function ubah_status_pesanan(uuid, status_pesanan, text) to authenticated;

-- ========== RLS ==========
alter table admin          enable row level security;
alter table kategori       enable row level security;
alter table produk         enable row level security;
alter table produk_gambar  enable row level security;
alter table pesanan        enable row level security;
alter table riwayat_status enable row level security;
alter table kode_counter   enable row level security;
alter table rate_limit     enable row level security;

create policy kategori_baca on kategori for select using (true);
create policy kategori_tulis on kategori for all
  using (is_admin_aktif()) with check (is_admin_aktif());

create policy produk_baca on produk for select using (aktif or is_admin_aktif());
create policy produk_tulis on produk for all
  using (is_admin_aktif()) with check (is_admin_aktif());

create policy gambar_baca on produk_gambar for select using (
  exists (select 1 from produk p where p.id = produk_id and (p.aktif or is_admin_aktif())));
create policy gambar_tulis on produk_gambar for all
  using (is_admin_aktif()) with check (is_admin_aktif());

create policy pesanan_baca on pesanan for select using (is_admin_aktif());
create policy pesanan_ubah on pesanan for update
  using (is_admin_aktif()) with check (is_admin_aktif());
create policy riwayat_baca on riwayat_status for select using (is_admin_aktif());

create policy admin_baca on admin for select
  using (id = auth.uid() or is_admin_aktif());

-- ========== STORAGE ==========
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('produk', 'produk', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('referensi', 'referensi', false, 5242880, array['image/jpeg','image/png'])
on conflict (id) do nothing;

create policy produk_foto_baca on storage.objects for select
  using (bucket_id = 'produk');
create policy produk_foto_tulis on storage.objects for insert
  with check (bucket_id = 'produk' and public.is_admin_aktif());
create policy produk_foto_ubah on storage.objects for update
  using (bucket_id = 'produk' and public.is_admin_aktif());
create policy produk_foto_hapus on storage.objects for delete
  using (bucket_id = 'produk' and public.is_admin_aktif());
-- Bucket "referensi": tanpa kebijakan klien. Unggah memakai signed upload URL,
-- pembacaan oleh admin memakai signed URL dari server (service role).
