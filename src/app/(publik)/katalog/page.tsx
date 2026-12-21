import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { CatalogSearch } from "@/components/publik/catalog-search";
import { ProductCard } from "@/components/publik/product-card";
import { getKategori, getProduk } from "@/lib/data";

export const metadata: Metadata = {
  title: "Katalog",
  description: "Telusuri katalog furniture kayu jati: sofa, kursi, meja, lemari, rak, dan tempat tidur.",
};

type SP = { q?: string; kategori?: string; hal?: string; cari?: string };

const POR_MUAT = 12;

function url(p: { q?: string; kategori?: string; hal?: number }) {
  const s = new URLSearchParams();
  if (p.q) s.set("q", p.q);
  if (p.kategori) s.set("kategori", p.kategori);
  if (p.hal && p.hal > 1) s.set("hal", String(p.hal));
  const t = s.toString();
  return t ? `/katalog?${t}` : "/katalog";
}

export default async function Katalog({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const hal = Math.min(20, Math.max(1, parseInt(sp.hal ?? "1", 10) || 1));
  const q = (sp.q ?? "").slice(0, 60);
  const [kategori, { items, total }] = await Promise.all([
    getKategori(),
    getProduk({ q, kategori: sp.kategori, limit: hal * POR_MUAT }),
  ]);

  return (
    <div className="mx-auto max-w-[1920px] px-4 pt-2 md:px-8 xl:px-16 md:pt-6">
      <div className="mb-5 md:mb-7">
        <h1 className="hidden text-[32px] font-bold md:block">Katalog</h1>
        <p className="text-[14px] text-muted md:mt-1 md:text-[15px]" aria-live="polite">{total} desain ditampilkan</p>
      </div>

      <div className="md:max-w-xl"><CatalogSearch awal={q} fokus={sp.cari === "1"} /></div>

      <nav aria-label="Filter kategori" className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        <Link href={url({ q })} className={`chip ${!sp.kategori ? "chip-on" : ""}`} aria-current={!sp.kategori ? "true" : undefined}>Semua</Link>
        {kategori.map((k) => (
          <Link key={k.id} href={url({ q, kategori: k.slug })} className={`chip ${sp.kategori === k.slug ? "chip-on" : ""}`} aria-current={sp.kategori === k.slug ? "true" : undefined}>
            {k.nama}
          </Link>
        ))}
      </nav>

      {items.length > 0 ? (
        <>
          <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6 xl:grid-cols-4">
            {items.map((p, i) => (
              <li key={p.id}><ProductCard p={p} tampilKode prioritas={i < 2} /></li>
            ))}
          </ul>
          {items.length < total && (
            <div className="mt-8 text-center">
              <Link href={url({ q, kategori: sp.kategori, hal: hal + 1 })} scroll={false} className="btn-ghost px-8">
                Muat lebih banyak
              </Link>
            </div>
          )}
        </>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-line bg-white/60 px-6 py-14 text-center">
          <SearchX className="mx-auto h-12 w-12 text-brand/60" strokeWidth={1.4} aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold">Belum ada desain yang cocok</h2>
          <p className="mx-auto mt-1 max-w-sm text-muted">Coba kata kunci lain, atau pesan furniture dengan ukuran dan desain sendiri.</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/katalog" className="btn-ghost">Reset filter</Link>
            <Link href="/custom" className="btn-brand">Pesan Custom</Link>
          </div>
        </div>
      )}
    </div>
  );
}