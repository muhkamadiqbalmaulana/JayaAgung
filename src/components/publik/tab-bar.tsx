"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, PencilRuler, Sofa } from "lucide-react";

type IkonProps = { className?: string; strokeWidth?: number };

/** Truk dengan garis kecepatan */
function TrukCepat({ className, strokeWidth = 1.7 }: IkonProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <g transform="translate(5 3.4) scale(.78)">
        <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
        <path d="M15 18H9" />
        <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
        <circle cx="17" cy="18" r="2" />
        <circle cx="7" cy="18" r="2" />
      </g>
      <path d="M1.5 8h3.5M1 11h3M2 14h2.500" />
    </svg>
  );
}

/** Telepon dengan gelembung chat */
function TeleponChat({ className, strokeWidth = 1.7 }: IkonProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <g transform="translate(0 4.2) scale(.78)">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </g>
      <circle cx="17.2" cy="6.8" r="3.7" />
      <path d="M14.800 9.400 14 11.500l2.100-.800" />
    </svg>
  );
}

const kiri = [
  { href: "/", label: "Beranda", Icon: Home },
  { href: "/katalog", label: "Katalog", Icon: Sofa },
];
const kanan = [
  { href: "/lacak", label: "Lacak", Icon: TrukCepat },
  { href: "/kontak", label: "Kontak", Icon: TeleponChat },
];

const WARNA_BAR = "#141414";

export function TabBar() {
  const path = usePathname();
  // Disembunyikan di Detail Produk, Pesan Custom, dan Permintaan Terkirim
  if (path.startsWith("/katalog/") || path.startsWith("/custom")) return null;
  const aktif = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  const Item = ({ href, label, Icon }: { href: string; label: string; Icon: (p: IkonProps) => React.ReactNode }) => {
    const on = aktif(href);
    return (
      <li>
        <Link
          href={href}
          aria-current={on ? "page" : undefined}
          className={`flex h-full flex-col items-center justify-center gap-1 pt-1.5 text-[11px] font-medium ${on ? "text-[#D07A30]" : "text-[#D9D9D9]"}`}
        >
          <Icon className="h-6 w-6" strokeWidth={1.7} />
          {label}
        </Link>
      </li>
    );
  };

  return (
    <nav
      aria-label="Navigasi bawah"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-2.5 pb-[calc(8px+env(safe-area-inset-bottom,0px))] md:hidden"
    >
      <div className="pointer-events-auto relative mx-auto flex h-[66px] max-w-lg items-stretch drop-shadow-[0_10px_24px_rgba(0,0,0,.25)]">
        {/* Blok kiri */}
        <ul className="grid flex-1 grid-cols-2 rounded-l-[26px] pl-2" style={{ background: WARNA_BAR }}>
          {kiri.map((t) => <Item key={t.href} {...t} />)}
        </ul>

        {/* Lekuk melengkung di tengah (tempat tombol Custom) */}
        <svg
          aria-hidden="true"
          width="107.34"
          height="66"
          viewBox="0 0 107.34 66"
          className="-mx-px shrink-0"
        >
          <path
            fill={WARNA_BAR}
            d="M0 0 A16 16 0 0 1 15.9 14.22 A38 38 0 0 0 91.44 14.22 A16 16 0 0 1 107.34 0 V66 H0 Z"
          />
        </svg>

        {/* Blok kanan */}
        <ul className="grid flex-1 grid-cols-2 rounded-r-[26px] pr-2" style={{ background: WARNA_BAR }}>
          {kanan.map((t) => <Item key={t.href} {...t} />)}
        </ul>

        {/* Tombol Custom di tengah */}
        <Link
          href="/custom"
          aria-label="Custom"
          className="absolute left-1/2 top-[-19px] flex h-[58px] w-[58px] -translate-x-1/2 flex-col items-center justify-center gap-0.5 rounded-full bg-gradient-to-br from-[#C2621F] to-[#A44F2B] text-white shadow-[0_6px_20px_rgba(194,98,31,.5)]"
        >
          <PencilRuler className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" />
          <span className="text-[10.5px] font-medium leading-none">Custom</span>
        </Link>
      </div>
    </nav>
  );
}