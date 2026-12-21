import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import type { Produk } from "@/lib/types";

export function ProductCard({
  p, tampilKode = false, prioritas = false,
}: { p: Produk; tampilKode?: boolean; prioritas?: boolean }) {
  return (
    <Link
      href={`/katalog/${p.slug}`}
      className="group block overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line/60 transition duration-150 hover:-translate-y-0.5 hover:shadow-sheet"
    >
      <div className="relative aspect-[5/4] w-full bg-white">
        {p.gambar[0] && (
          <Image
            src={p.gambar[0]} alt={p.nama} fill priority={prioritas}
            sizes="(min-width: 1024px) 280px, (min-width: 768px) 33vw, 50vw"
            className="object-contain p-2"
          />
        )}
        {p.terlaris && (
          <span className="absolute left-2.5 top-2.5 rounded-md bg-gold px-2 py-1 text-[11px] font-semibold leading-none text-white">
            Terlaris
          </span>
        )}
      </div>
      <div className="flex items-end justify-between gap-2 px-3.5 pb-3.5 pt-3">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-semibold text-ink md:text-[16px]">{p.nama}</h3>
          {tampilKode && <p className="mt-0.5 text-[13px] text-muted">{p.kode}</p>}
          <p className="mt-1 text-[13px] font-semibold text-brand md:text-[14px]">Harga sesuai permintaan</p>
        </div>
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-white transition group-hover:bg-brand-dark"
          aria-hidden="true"
        >
          <ShoppingCart className="h-[17px] w-[17px]" />
        </span>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-line/60">
      <div className="skeleton aspect-[5/4] w-full" />
      <div className="space-y-2 p-3.5">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
      </div>
    </div>
  );
}