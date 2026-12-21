"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Mail, MapPin, Phone } from "lucide-react";
import { IkonInstagram, IkonYoutube, IkonFacebook, IkonTiktok } from "@/components/ui/brand-icons";
import { WhatsAppIcon } from "@/components/ui/icons";
import { navItems, siteConfig } from "@/lib/config";
import { konsultasiUrl } from "@/lib/wa";

const sosial = [
  { href: siteConfig.sosial.instagram, label: "Instagram", Icon: IkonInstagram },
  { href: siteConfig.sosial.youtube, label: "YouTube", Icon: IkonYoutube },
  { href: siteConfig.sosial.facebook, label: "Facebook", Icon: IkonFacebook },
  { href: siteConfig.sosial.tiktok, label: "TikTok", Icon: IkonTiktok },
];

export function SiteFooter() {
  // Lebar disamakan dengan konten halaman: beranda lebih lebar (18px), halaman lain 32px / 64px.
  const beranda = usePathname() === "/";
  return (
    <footer className={`mx-auto mb-[calc(76px+env(safe-area-inset-bottom,0px))] mt-8 w-full max-w-[1920px] px-4 md:mb-6 md:mt-20 ${beranda ? "md:px-[18px]" : "md:px-8 xl:px-16"}`}>
      <div className="overflow-hidden rounded-[22px] bg-[#2B150D] px-4 pb-4 pt-5 text-white md:rounded-hero md:px-[3.5%] md:pb-8 md:pt-14">
        <div className="grid grid-cols-[36fr_26fr_38fr] gap-3 md:grid-cols-[808fr_636fr_579fr] md:gap-0">
          {/* Kolom 1: merek */}
          <div>
            <Link href="/" className="flex items-center gap-2 md:gap-3.5" aria-label="JayaAgung — Beranda">
              <Image src="/images/logo-tree.png" alt="" width={84} height={84} className="h-6 w-6 md:h-16 md:w-16 xl:h-[76px] xl:w-[76px]" />
              <span className="leading-none">
                <span className="font-display block text-[14px] font-semibold tracking-tight text-[#F3D5BE] md:text-[40px] xl:text-[48px]">JayaAgung</span>
                <span className="mt-2 hidden text-[15px] text-white/70 md:block xl:text-[17px]">{siteConfig.tagline}</span>
              </span>
            </Link>
            <p className="mt-6 hidden max-w-[420px] text-[18px] leading-[1.6] text-white/85 md:block xl:max-w-[520px] xl:text-[21px]">
              Penyedia furniture kayu jati premium pilihan untuk hunian modern, elegan, dan tahan lama.
            </p>
            <div className="mt-3 flex gap-1 md:mt-7 md:gap-3.5">
              {sosial.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-white/[.06] bg-[#432B21] text-[#F3D5BE] transition hover:bg-[#563a2d] md:h-[50px] md:w-[50px] xl:h-14 xl:w-14"
                >
                  <Icon className="h-[11px] w-[11px] md:h-[22px] md:w-[22px] xl:h-[26px] xl:w-[26px]" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Kolom 2: navigasi */}
          <div>
            <h2 className="font-display text-[11px] font-semibold md:text-[23px] xl:text-[27px]">Navigasi</h2>
            <ul className="mt-2.5 space-y-2 md:mt-6 md:space-y-4 xl:space-y-[18px]">
              {navItems.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="inline-flex items-center gap-1 text-[9.5px] text-white/90 transition hover:text-white md:gap-2.5 md:text-[19px] xl:text-[22px]">
                    {n.label}
                    <ChevronRight className="h-2.5 w-2.5 text-white/60 md:h-4 md:w-4 xl:h-5 xl:w-5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: kontak */}
          <div>
            <h2 className="font-display text-[11px] font-semibold md:text-[23px] xl:text-[27px]">Kontak Kami</h2>
            <ul className="mt-2.5 space-y-2 md:mt-6 md:space-y-4 xl:space-y-5">
              <li className="flex items-start gap-1.5 md:gap-3.5">
                <Phone className="mt-px h-3 w-3 shrink-0 text-white/90 md:mt-0.5 md:h-6 md:w-6 xl:h-7 xl:w-7" aria-hidden="true" />
                <span className="min-w-0 leading-tight">
                  <span className="block text-[9px] text-white/95 md:text-[19px] xl:text-[22px]">{siteConfig.telepon}</span>
                  <span className="mt-0.5 hidden text-[14px] text-white/60 md:block xl:text-[16px]">Layanan Pelanggan &amp; WhatsApp</span>
                </span>
              </li>
              <li className="flex items-start gap-1.5 md:gap-3.5">
                <Mail className="mt-px h-3 w-3 shrink-0 text-white/90 md:mt-0.5 md:h-6 md:w-6 xl:h-7 xl:w-7" aria-hidden="true" />
                <span className="min-w-0 leading-tight">
                  <span className="block break-all text-[9px] text-white/95 md:break-normal md:text-[19px] xl:text-[22px]">{siteConfig.email}</span>
                  <span className="mt-0.5 hidden text-[14px] text-white/60 md:block xl:text-[16px]">Hubungi via Email</span>
                </span>
              </li>
              <li className="flex items-start gap-1.5 md:gap-3.5">
                <MapPin className="mt-px h-3 w-3 shrink-0 text-white/90 md:mt-0.5 md:h-6 md:w-6 xl:h-7 xl:w-7" aria-hidden="true" />
                <span className="min-w-0 leading-tight">
                  <span className="block text-[9px] text-white/95 md:hidden md:text-[19px] xl:text-[22px]">{siteConfig.lokasi}</span>
                  <span className="hidden text-[9px] text-white/95 md:block md:text-[19px] xl:text-[22px]">{siteConfig.workshop}</span>
                  <span className="mt-0.5 hidden text-[14px] text-white/60 md:block xl:text-[16px]">Workshop &amp; Showroom</span>
                </span>
              </li>
            </ul>
            <a
              href={konsultasiUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 hidden h-10 items-center gap-2 rounded-full border border-white/15 bg-[#36221B] px-4 text-[14px] text-white transition hover:bg-[#44291f] md:inline-flex xl:h-12 xl:px-5 xl:text-[17px]"
            >
              <WhatsAppIcon className="h-[17px] w-[17px] xl:h-5 xl:w-5" />
              Konsultasi Sekarang
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#442C22] pt-3 text-[7.5px] text-white/75 md:mt-10 md:pt-5 md:text-[16px] xl:text-[18px]">
          <p className="flex items-center gap-x-2 md:gap-x-4">
            <span>© {new Date().getFullYear()} JayaAgung<span className="hidden md:inline">. Semua Hak Dilindungi.</span></span>
            <span aria-hidden="true" className="h-0.5 w-0.5 rounded-full bg-white/30 md:h-1.5 md:w-1.5" />
            <Link href="/admin/login" className="text-white/50 transition hover:text-white">Admin</Link>
          </p>
          <p className="flex items-center gap-x-2 md:gap-x-4">
            <Link href="/kebijakan-privasi" className="transition hover:text-white">Syarat &amp; Ketentuan</Link>
            <span aria-hidden="true" className="h-0.5 w-0.5 rounded-full bg-white/30 md:h-1.5 md:w-1.5" />
            <Link href="/kebijakan-privasi" className="transition hover:text-white">Kebijakan Privasi</Link>
            <span aria-hidden="true" className="hidden h-1.5 w-1.5 rounded-full bg-white/30 md:block" />
            <Link href="/kontak" className="hidden transition hover:text-white md:inline">FAQ</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}