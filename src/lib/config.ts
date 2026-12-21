export const siteConfig = {
  nama: "JayaAgung",
  tagline: "Desain Rumah, Hidup Lebih Nyaman",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  waNumber: process.env.NEXT_PUBLIC_WA_NUMBER ?? "6288989744060",
  telepon: "0889 8974 4060",
  email: "order@jatiliving.id",
  jamLayanan: "Senin–Minggu, 08.00–17.00",
  jamLayananPendek: "Sen–Min, 08.00–17.00",
  workshop: "RT.04/RW.04, Plumpung, Sumurcinde, Kec. Soko, Kabupaten Tuban, Jawa Timur 62372",
  lokasi: "Sumurcinde, Soko, Tuban, Jawa Timur",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Kastum+Furniture&query_place_id=ChIJj0VyOACFdy4RobZz55SnLFo",
  mapsEmbedUrl: "https://www.google.com/maps?q=-7.0937411,111.9696119&z=17&hl=id&output=embed",
  sosial: {
    instagram: "https://instagram.com/jatiliving",
    youtube: "https://youtube.com/@jatiliving",
    facebook: "https://facebook.com/jatiliving",
    tiktok: "https://tiktok.com/@jatiliving",
  },
};

export const navItems = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/custom", label: "Custom" },
  { href: "/lacak", label: "Lacak" },
  { href: "/kontak", label: "Kontak" },
] as const;

/** Teks hero tetap diam; hanya foto latar yang berganti saat digeser. */
export const heroConfig = {
  judul: "Furniture Jati Premium untuk Rumah Impian Anda",
  judulPendek: "Furniture Jati Premium",
  sub: "Kualitas terbaik, desain elegan, dan tahan lama.",
  tombol: "Lihat Katalog",
  slides: [
    { src: "/images/hero-kursi.jpg", alt: "Kursi jati berjok kulit, bufet jati, dan tanaman monstera", pos: "90% 0%" },
    { src: "/images/hero-1.jpg", alt: "Sofa krem dan meja tamu kayu jati di ruang keluarga", pos: "50% 90%" },
    { src: "/images/hero-2.jpg", alt: "Kursi jati berlengan di sudut ruangan dengan tanaman", pos: "75% 50%" },
    { src: "/images/hero-3.jpg", alt: "…", pos: "50% 50%", posHp: "90% 50%" },,
  ],
};

export const fiturConfig = [
  { ikon: "hammer", baris1: "Kayu Jati", baris2: "Berkualitas" },
  { ikon: "sparkles", baris1: "Desain Modern", baris2: "dan Elegan" },
  { ikon: "truck", baris1: "Pengiriman", baris2: "Seluruh Indonesia" },
  { ikon: "shield", baris1: "Garansi", baris2: "Produk" },
] as const;

/** Blok banner di bawah kategori (HOM-06). Harga & diskon tidak ditampilkan (PRD 7.5). */
export const promoConfig = {
  baris1: "Punya ukuran",
  baris2: "sendiri?",
  besar: "Custom",
  sub: "Pesan furniture jati dengan ukuran dan finishing pilihanmu.",
  tombol: "Pesan Custom",
  href: "/custom",
  gambar: "/images/promo-custom.jpg",
};

export const faqKontak = [
  {
    t: "Berapa lama pengerjaan?",
    j: "Produk katalog umumnya 2–4 minggu, pesanan custom 3–6 minggu tergantung ukuran dan jumlah. Estimasi pasti kami kabari lewat WhatsApp setelah spesifikasi disepakati.",
  },
  {
    t: "Bagaimana cara pembayaran?",
    j: "Pembayaran dilakukan di luar website. Harga dan skema pembayaran (uang muka dan pelunasan) disepakati langsung dengan pemilik lewat WhatsApp.",
  },
  {
    t: "Apakah bisa dikirim ke luar kota?",
    j: "Bisa. Kami melayani pengiriman ke seluruh Indonesia. Ongkos kirim dihitung sesuai tujuan dan ukuran barang, lalu diinformasikan lewat WhatsApp.",
  },
];

/** Awalan kode produk per slug kategori (APR-03) */
export const prefixKodeKategori: Record<string, string> = {
  "sofa-kursi": "KJ",
  meja: "MJ",
  lemari: "LP",
  "rak-penyimpanan": "RK",
  "tempat-tidur": "TT",
  pintu: "PT",
  jendela: "JD",
};

/** Jenis furniture pada form Pesan Custom (CUS-03) */
export const jenisFurniture = [
  "Kursi", "Meja makan", "Meja kerja", "Meja kopi", "Lemari pakaian",
  "Rak TV", "Pintu", "Jendela", "Sofa", "Tempat tidur", "Lainnya",
] as const;

export const jenisDefaultKategori: Record<string, (typeof jenisFurniture)[number]> = {
  "sofa-kursi": "Kursi",
  meja: "Meja makan",
  lemari: "Lemari pakaian",
  "rak-penyimpanan": "Rak TV",
  "tempat-tidur": "Tempat tidur",
  pintu: "Pintu",
  jendela: "Jendela",
};

export const STATUS_URUT = [
  "diterima", "menunggu_konfirmasi", "produksi", "finishing", "siap_dikirim", "selesai",
] as const;

export const statusLabel: Record<(typeof STATUS_URUT)[number], string> = {
  diterima: "Pesanan Diterima",
  menunggu_konfirmasi: "Menunggu Konfirmasi",
  produksi: "Proses Produksi",
  finishing: "Proses Finishing",
  siap_dikirim: "Siap Dikirim",
  selesai: "Selesai",
};

export const statusRingkas: Record<(typeof STATUS_URUT)[number], string> = {
  diterima: "Menunggu",
  menunggu_konfirmasi: "Menunggu",
  produksi: "Produksi",
  finishing: "Finishing",
  siap_dikirim: "Siap Dikirim",
  selesai: "Selesai",
};

export const finishingLabel = { natural: "Natural", teak_oil: "Teak Oil", pelitur: "Pelitur" } as const;
export const SEMUA_FINISHING = ["natural", "teak_oil", "pelitur"] as const;