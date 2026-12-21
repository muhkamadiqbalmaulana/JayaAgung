import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductDetail } from "@/components/publik/product-detail";
import { siteConfig } from "@/lib/config";
import { getProdukBySlug } from "@/lib/data";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProdukBySlug(slug);
  if (!p) return { title: "Produk tidak ditemukan" };
  const desc = p.deskripsi?.slice(0, 150) ?? `${p.nama} dari kayu jati 100%. Harga sesuai permintaan.`;
  return {
    title: p.nama,
    description: desc,
    alternates: { canonical: `/katalog/${p.slug}` },
    openGraph: { title: `${p.nama} | JatiLiving`, description: desc, images: p.gambar[0] ? [{ url: p.gambar[0] }] : undefined },
  };
}

export default async function DetailProduk({ params }: Props) {
  const { slug } = await params;
  const p = await getProdukBySlug(slug);
  if (!p) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.nama,
    sku: p.kode,
    description: p.deskripsi ?? undefined,
    image: p.gambar.map((g) => (g.startsWith("http") ? g : `${siteConfig.url}${g}`)),
    material: "Kayu jati",
    brand: { "@type": "Brand", name: "JatiLiving" },
  };

  return (
    <div className="mx-auto max-w-[1920px] px-4 pb-44 pt-1 md:px-8 xl:px-16 md:pb-10 md:pt-6">
      <nav aria-label="Remah roti" className="mb-5 hidden items-center gap-1.5 text-[14px] text-muted md:flex">
        <Link href="/katalog" className="hover:underline">Katalog</Link>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
        <Link href={`/katalog?kategori=${p.kategori.slug}`} className="hover:underline">{p.kategori.nama}</Link>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
        <span className="font-medium text-ink" aria-current="page">{p.nama}</span>
      </nav>
      <ProductDetail p={p} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </div>
  );
}