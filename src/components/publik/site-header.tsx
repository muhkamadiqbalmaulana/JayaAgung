"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, Menu, Search } from "lucide-react";
import { useState } from "react";
import { navItems } from "@/lib/config";
import { konsultasiUrl } from "@/lib/wa";
import { WhatsAppIcon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";

function judulMobile(path: string) {
  if (path.startsWith("/katalog/")) return "Detail Produk";
  if (path.startsWith("/custom/terkirim")) return "Permintaan Terkirim";
  if (path.startsWith("/katalog")) return "Katalog";
  if (path.startsWith("/custom")) return "Pesan Custom";
  if (path.startsWith("/lacak")) return "Lacak Pesanan";
  if (path.startsWith("/kontak")) return "Kontak";
  if (path.startsWith("/kebijakan-privasi")) return "Kebijakan Privasi";
  return "JatiLiving";
}

const aktif = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

export function SiteHeader() {
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const beranda = path === "/";

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md pt-safe">
        {/* ===== Desktop / tablet ===== */}
        <div className={`mx-auto hidden h-[80px] max-w-[1920px] grid-cols-[1fr_auto_1fr] items-center md:grid ${beranda ? "px-5" : "px-8 xl:px-16"}`}>
          <Link href="/" aria-label="JatiLiving, ke beranda" className="shrink-0 justify-self-start">
            <Image src="/images/logo.png" alt="JatiLiving" width={205} height={66} priority className="h-[46px] w-auto mix-blend-multiply" />
          </Link>
          <nav aria-label="Navigasi utama" className="flex items-center gap-7 lg:gap-10">
            {navItems.map((n) => {
              const on = aktif(path, n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={on ? "page" : undefined}
                  className={`font-display border-b-2 pb-1 text-[15px] transition hover:text-brand ${
                    on ? "border-brand font-semibold text-brand-dark" : "border-transparent font-medium text-ink/80"
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <a
            href={konsultasiUrl()}
            className="font-display inline-flex h-[46px] items-center gap-2.5 justify-self-end rounded-full bg-brand px-6 text-[14px] font-semibold text-white shadow-card transition hover:bg-brand-dark"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Konsultasi via WhatsApp
          </a>
        </div>

        {/* ===== Mobile ===== */}
        <div className="flex h-16 items-center px-3 md:hidden">
          {beranda ? (
            <>
              <Link href="/" aria-label="JatiLiving, ke beranda" className="pl-1">
                <Image src="/images/logo.png" alt="JatiLiving" width={205} height={66} priority className="h-10 w-auto mix-blend-multiply" />
              </Link>
              <div className="ml-auto flex items-center">
                <Link href="/katalog?cari=1" aria-label="Cari produk" className="flex h-11 w-11 items-center justify-center rounded-full text-brand-dark">
                  <Search className="h-[22px] w-[22px]" />
                </Link>
                <button type="button" aria-label="Buka menu" onClick={() => setMenu(true)} className="flex h-11 w-11 items-center justify-center rounded-full text-brand-dark">
                  <Menu className="h-[24px] w-[24px]" />
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                aria-label="Kembali"
                onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
                className="flex h-11 w-11 items-center justify-center rounded-full text-brand-dark"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <h1 className="flex-1 pr-11 text-center text-[17px] font-bold">{judulMobile(path)}</h1>
            </>
          )}
        </div>
      </header>

      {/* Di luar <header>: backdrop-blur pada header mengurung elemen fixed di dalamnya */}
      <Sheet open={menu} onClose={() => setMenu(false)} title="Menu">
        <nav aria-label="Menu seluler" className="flex flex-col">
          {navItems.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setMenu(false)} className="flex h-12 items-center border-b border-line text-[16px] font-medium">
              {n.label}
            </Link>
          ))}
        </nav>
        <a href={konsultasiUrl()} className="btn-wa mt-5 w-full">
          <WhatsAppIcon /> Konsultasi via WhatsApp
        </a>
      </Sheet>
    </>
  );
}