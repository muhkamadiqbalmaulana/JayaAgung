import type { Kategori, Produk } from "./types";

/** Dipakai hanya bila Supabase belum dikonfigurasi (mode demo untuk pratinjau tampilan). */
export const demoKategori: Kategori[] = [
  { id: "00000000-0000-4000-8000-000000000001", nama: "Sofa & Kursi", slug: "sofa-kursi", gambar_url: "/images/kat-sofa.jpg", urutan: 1 },
  { id: "00000000-0000-4000-8000-000000000002", nama: "Meja", slug: "meja", gambar_url: "/images/kat-meja.jpg", urutan: 2 },
  { id: "00000000-0000-4000-8000-000000000003", nama: "Lemari", slug: "lemari", gambar_url: "/images/kat-lemari.jpg", urutan: 3 },
  { id: "00000000-0000-4000-8000-000000000004", nama: "Rak & Penyimpanan", slug: "rak-penyimpanan", gambar_url: "/images/kat-rak.jpg", urutan: 4 },
  { id: "00000000-0000-4000-8000-000000000005", nama: "Tempat Tidur", slug: "tempat-tidur", gambar_url: "/images/kat-tidur.jpg", urutan: 5 },
];

const k = (slug: string) => {
  const x = demoKategori.find((c) => c.slug === slug)!;
  return { id: x.id, nama: x.nama, slug: x.slug };
};
const SEMUA: Produk["finishing"] = ["natural", "teak_oil", "pelitur"];

export const demoProduk: Produk[] = [
  { id: "10000000-0000-4000-8000-000000000001", kode: "KJ-001", slug: "kursi-minimalis-jati", nama: "Kursi Minimalis Jati", deskripsi: "Kursi jati dengan desain minimalis, nyaman untuk ruang makan maupun ruang kerja. Sambungan kokoh dan finishing halus.", terlaris: true, unggulan: true, aktif: true, ukuran: { p: 45, l: 50, t: 88 }, finishing: SEMUA, kategori: k("sofa-kursi"), gambar: ["/images/p-kursi.jpg"] },
  { id: "10000000-0000-4000-8000-000000000002", kode: "MJ-002", slug: "meja-tamu-jati", nama: "Meja Tamu Jati", deskripsi: "Meja tamu kayu jati solid dengan serat alami yang hangat. Cocok untuk ruang keluarga.", terlaris: true, unggulan: true, aktif: true, ukuran: { p: 120, l: 60, t: 45 }, finishing: SEMUA, kategori: k("meja"), gambar: ["/images/p-meja-tamu.jpg"] },
  { id: "10000000-0000-4000-8000-000000000003", kode: "LP-003", slug: "lemari-pakaian-jati", nama: "Lemari Pakaian Jati", deskripsi: "Lemari pakaian dua pintu dari kayu jati pilihan. Ruang luas dengan panel pintu berukir halus.", terlaris: true, unggulan: true, aktif: true, ukuran: { p: 100, l: 50, t: 200 }, finishing: SEMUA, kategori: k("lemari"), gambar: ["/images/p-lemari.jpg"] },
  { id: "10000000-0000-4000-8000-000000000004", kode: "MJ-004", slug: "meja-makan-jati", nama: "Meja Makan Jati", deskripsi: "Meja makan jati kokoh untuk keluarga. Permukaan rata, tepi halus, tahan pemakaian harian.", terlaris: true, unggulan: true, aktif: true, ukuran: { p: 160, l: 80, t: 75 }, finishing: SEMUA, kategori: k("meja"), gambar: ["/images/p-meja-makan.jpg"] },
  { id: "10000000-0000-4000-8000-000000000005", kode: "SF-005", slug: "sofa-jati-3-dudukan", nama: "Sofa Jati 3 Dudukan", deskripsi: "Sofa rangka jati dengan bantalan lembut. Rangka kuat, awet bertahun-tahun.", terlaris: false, unggulan: false, aktif: true, ukuran: { p: 200, l: 85, t: 80 }, finishing: SEMUA, kategori: k("sofa-kursi"), gambar: ["/images/kat-sofa.jpg"] },
  { id: "10000000-0000-4000-8000-000000000006", kode: "RK-006", slug: "rak-penyimpanan-jati", nama: "Rak Penyimpanan Jati", deskripsi: "Rak serbaguna dari kayu jati untuk ruang tamu atau ruang kerja.", terlaris: false, unggulan: false, aktif: true, ukuran: { p: 120, l: 35, t: 80 }, finishing: SEMUA, kategori: k("rak-penyimpanan"), gambar: ["/images/kat-rak.jpg"] },
  { id: "10000000-0000-4000-8000-000000000007", kode: "TT-007", slug: "tempat-tidur-jati", nama: "Tempat Tidur Jati", deskripsi: "Tempat tidur rangka jati dengan kepala ranjang sederhana dan kokoh.", terlaris: false, unggulan: false, aktif: true, ukuran: { p: 200, l: 160, t: 90 }, finishing: SEMUA, kategori: k("tempat-tidur"), gambar: ["/images/kat-tidur.jpg"] },
  { id: "10000000-0000-4000-8000-000000000008", kode: "KJ-008", slug: "kursi-santai-jati", nama: "Kursi Santai Jati", deskripsi: "Kursi santai berlengan dengan dudukan empuk, pas untuk sudut baca.", terlaris: false, unggulan: false, aktif: true, ukuran: { p: 70, l: 75, t: 80 }, finishing: SEMUA, kategori: k("sofa-kursi"), gambar: ["/images/p-kursi-santai.jpg"] },
];

export interface DemoPesanan {
  kode: string; tipe: "katalog" | "custom"; produkNama: string; produkKode?: string; jenis?: string;
  ukuran?: string; finishing: string; jumlahReferensi: number; dipesan: string; status: string;
}

const g = globalThis as unknown as { __demoPesanan?: Map<string, DemoPesanan> };
export const demoPesanan = (g.__demoPesanan ??= new Map<string, DemoPesanan>());
