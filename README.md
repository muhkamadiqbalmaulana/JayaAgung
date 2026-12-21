# JatiLiving

Website katalog, pesanan custom, dan pelacakan pengerjaan furniture kayu jati.
**Next.js 15 (App Router) · TypeScript · Tailwind CSS · Supabase** — mengikuti PRD JatiLiving v1.1.

## Menjalankan

```bash
npm install
cp .env.example .env.local     # isi nilainya (lihat di bawah)
npm run dev                    # http://localhost:3000
```

### Mode demo (tanpa Supabase)
Bila `.env.local` belum diisi, halaman publik (Beranda, Katalog, Detail, Custom, Terkirim, Lacak, Kontak)
tetap jalan memakai data contoh dari `src/lib/demo-data.ts`; pesanan disimpan sementara di memori server.
Panel admin membutuhkan Supabase.

## Setup Supabase
1. Buat proyek di supabase.com. Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY` (server saja), `NEXT_PUBLIC_WA_NUMBER` (mis. `6281234567890`),
   `NEXT_PUBLIC_SITE_URL`, dan `IP_HASH_SALT` di `.env.local`.
2. Di **SQL Editor**, jalankan berurutan: `supabase/migrations/0001_init.sql` lalu `supabase/seed.sql`
   (skema, trigger status, RLS, bucket `produk` & `referensi`, data awal).
3. Buat akun admin pertama (pendaftaran mandiri dimatikan, PRD AUT-06):
   - Dashboard → **Authentication → Users → Add user** (email + kata sandi).
   - Lalu di SQL Editor:
     ```sql
     insert into admin (id, nama) select id, 'Pemilik JatiLiving' from auth.users where email = 'admin@jatiliving.id';
     ```
4. Di **Authentication → URL Configuration**, tambahkan `NEXT_PUBLIC_SITE_URL/admin/auth/callback` ke Redirect URLs (untuk lupa kata sandi).
5. Masuk di `/admin/login`.

## Peta rute
Publik: `/`, `/katalog`, `/katalog/[slug]`, `/custom`, `/custom/terkirim/[kode]`, `/lacak`, `/kontak`, `/kebijakan-privasi`  
Admin: `/admin/login`, `/admin/lupa-sandi`, `/admin/atur-sandi`, `/admin`, `/admin/produk(/baru|/[id])`, `/admin/kategori`, `/admin/pesanan(/[id])`

## Struktur
```
src/app/(publik)/…    halaman publik          src/actions/publik.ts   Server Actions publik
src/app/admin/…       login + panel admin     src/actions/admin.ts    Server Actions admin
src/components/       ui, publik, admin       src/lib/config.ts       teks, nomor WA, FAQ, banner, hero
src/lib/validasi/     skema Zod (klien+server) src/lib/data.ts         query katalog (fallback demo)
supabase/             migrasi SQL + seed      public/images/          foto (dipotong dari referensi)
```

## Yang perlu kamu ganti
- **Foto**: `public/images/*` dipotong dari gambar referensi (resolusi rendah). Ganti dengan foto asli; foto produk
  baru diunggah lewat Admin → Produk.
- **`src/lib/config.ts`**: nomor/jam/alamat, teks hero, banner, FAQ (jawaban FAQ hanya contoh), tautan sosial.
- Peta di Kontak berupa ilustrasi + tautan Google Maps (PRD C7); tinggal ganti `mapsUrl`.

## Catatan keputusan
- Tampilan mengikuti gambar referensi; **alur dan aturan bisnis mengikuti PRD**. Karena PRD melarang harga dan
  keranjang, kartu produk menampilkan "Harga sesuai permintaan" (bukan angka), tombol bulat cokelat membuka detail produk,
  dan banner promo memuat ajakan "Pesan Custom" (bukan diskon 50%).
- Hero: teks tetap diam, hanya foto latar yang berganti (swipe/panah/titik, otomatis 6 dtk, mati saat reduced-motion);
  mobile rasio 16:9.
- Tab bar bawah (mobile) disembunyikan di Detail Produk, Pesan Custom, dan Permintaan Terkirim.
- Header HTTP keamanan sudah ada; CSP ketat belum dipasang (perlu disetel bersama nonce Next.js).
- Analitik (PRD bagian 18) dan tes otomatis (Vitest/Playwright) belum disertakan.
