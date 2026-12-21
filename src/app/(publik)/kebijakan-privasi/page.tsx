import type { Metadata } from "next";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = { title: "Kebijakan Privasi" };

const bagian = [
  { t: "Data yang kami kumpulkan", d: "Nama, nomor WhatsApp, catatan, dan gambar referensi yang kamu kirim lewat formulir pemesanan. Kami tidak meminta data pembayaran di website ini." },
  { t: "Tujuan penggunaan", d: "Data hanya dipakai untuk memproses pesananmu: menghubungimu lewat WhatsApp, menyepakati harga dan spesifikasi, serta mengerjakan dan mengirim furniture." },
  { t: "Siapa yang dapat melihat", d: "Hanya admin JatiLiving. Halaman publik, termasuk halaman Lacak Pesanan, tidak pernah menampilkan nama, nomor, catatan, atau gambar referensimu." },
  { t: "Penyimpanan dan keamanan", d: "Data disimpan di basis data terlindungi dengan pembatasan akses. Gambar referensi disimpan privat dan hanya dibuka admin lewat tautan berumur pendek." },
  { t: "Retensi dan penghapusan", d: "Data pesanan dapat dianonimkan setelah pesanan selesai dalam jangka waktu tertentu. Kamu dapat meminta penghapusan datamu kapan saja lewat WhatsApp." },
  { t: "Kontak", d: `Pertanyaan tentang data pribadi dapat dikirim ke ${siteConfig.email} atau lewat WhatsApp.` },
];

export default function Privasi() {
  return (
    <div className="mx-auto max-w-[720px] px-4 pt-2 md:pt-10">
      <h1 className="text-[28px] font-bold md:text-[34px]">Kebijakan Privasi</h1>
      <p className="mt-2 text-muted">Berlaku sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.</p>
      <div className="mt-6 space-y-6">
        {bagian.map((b) => (
          <section key={b.t}>
            <h2 className="text-[18px] font-bold">{b.t}</h2>
            <p className="mt-1 leading-relaxed text-ink/90">{b.d}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
