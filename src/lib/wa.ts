import { siteConfig } from "./config";

export const waUrl = (nomor: string, teks: string) =>
  `https://wa.me/${nomor}?text=${encodeURIComponent(teks)}`;

export const konsultasiUrl = () =>
  waUrl(siteConfig.waNumber, "Halo JayaAgung, saya ingin konsultasi tentang furniture kayu jati.");

export function pesanKatalog(p: {
  kode: string; produk: string; kodeProduk: string; finishing: string; jumlah: number; nama: string; slug?: string;
}) {
  return [
    "Halo JayaAgung, saya ingin memesan:",
    "",
    `Kode pesanan: ${p.kode}`,
    `Produk: ${p.produk} (${p.kodeProduk})`,
    // Link produk diletakkan sebelum link lacak: WhatsApp membuat pratinjau (foto) dari link pertama
    ...(p.slug ? [`Lihat produk: ${siteConfig.url}/katalog/${p.slug}`] : []),
    `Finishing: ${p.finishing}`,
    `Jumlah: ${p.jumlah}`,
    `Nama: ${p.nama}`,
    "",
    "Mohon info estimasi harga dan waktu pengerjaannya. Terima kasih.",
    `Pantau pesanan: ${siteConfig.url}/lacak?kode=${p.kode}`,
  ].join("\n");
}

export function pesanCustom(p: {
  kode: string; jenis: string; ukuran: string; finishing: string; jumlahReferensi: number; catatan?: string; nama?: string;
}) {
  const baris = [
    "Halo JayaAgung, saya ingin pesan furniture custom:",
    "",
    `Kode permintaan: ${p.kode}`,
    `Jenis: ${p.jenis}`,
    `Ukuran: ${p.ukuran}`,
    `Finishing: ${p.finishing}`,
    `Gambar referensi: ${p.jumlahReferensi > 0 ? `${p.jumlahReferensi} gambar (sudah diunggah di website)` : "tidak ada"}`,
  ];
  if (p.catatan) baris.push(`Catatan: ${p.catatan}`);
  if (p.nama) baris.push(`Nama: ${p.nama}`);
  baris.push("", "Mohon estimasi harganya. Terima kasih.", `Pantau pesanan: ${siteConfig.url}/lacak?kode=${p.kode}`);
  return baris.join("\n");
}

export const pesanAdminKePelanggan = (nama: string, kode: string, produk: string) =>
  `Halo ${nama}, ini JayaAgung. Kami menindaklanjuti pesananmu ${kode} (${produk}).`;