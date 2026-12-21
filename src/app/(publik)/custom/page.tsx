import type { Metadata } from "next";
import { CustomForm, type AwalCustom } from "@/components/publik/custom-form";
import { jenisDefaultKategori, SEMUA_FINISHING } from "@/lib/config";
import { getProdukBySlug } from "@/lib/data";
import type { Finishing } from "@/lib/types";

export const metadata: Metadata = {
  title: "Pesan Custom",
  description: "Isi spesifikasi furniture jati sesuai ukuran ruangmu. Harga disepakati lewat WhatsApp.",
};

type SP = { produk?: string; finishing?: string };

export default async function Custom({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const awal: AwalCustom = {};
  if (sp.produk) {
    const p = await getProdukBySlug(sp.produk);
    if (p) awal.jenis = jenisDefaultKategori[p.kategori.slug];
  }
  if (sp.finishing && (SEMUA_FINISHING as readonly string[]).includes(sp.finishing)) awal.finishing = sp.finishing as Finishing;

  return (
    <div className="mx-auto max-w-[1000px] px-4 pt-2 md:px-8 md:pt-8">
      <h1 className="hidden text-[32px] font-bold md:block">Pesan Custom</h1>
      <p className="mb-6 text-[15px] text-muted md:mt-2 md:mb-8">Isi spesifikasi furniture. Harga disepakati lewat WhatsApp.</p>
      <CustomForm awal={awal} />
    </div>
  );
}
