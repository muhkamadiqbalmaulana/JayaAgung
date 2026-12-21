export type Finishing = "natural" | "teak_oil" | "pelitur";
export type StatusPesanan =
  | "diterima"
  | "menunggu_konfirmasi"
  | "produksi"
  | "finishing"
  | "siap_dikirim"
  | "selesai";
export type TipePesanan = "katalog" | "custom";

export type Result<T> = { ok: true; data: T } | { ok: false; galat: { kolom?: string; pesan: string } };

export interface Kategori {
  id: string;
  nama: string;
  slug: string;
  gambar_url: string | null;
  urutan: number;
  jumlah?: number;
}

export interface Produk {
  id: string;
  kode: string;
  slug: string;
  nama: string;
  deskripsi: string | null;
  terlaris: boolean;
  unggulan: boolean;
  aktif: boolean;
  ukuran: { p: number; l: number; t: number } | null;
  finishing: Finishing[];
  kategori: { id?: string; nama: string; slug: string };
  gambar: string[];
}

export interface PesananRingkas {
  id: string;
  kode: string;
  tipe: TipePesanan;
  nama_pelanggan: string;
  produk_nama: string;
  jumlah: number;
  status: StatusPesanan;
  dipesan_pada: string;
}
