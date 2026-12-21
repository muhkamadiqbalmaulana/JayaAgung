import type { Metadata } from "next";
import { ArrowRight, ChevronRight, Clock, ExternalLink, MapPin } from "lucide-react";
import { Faq } from "@/components/publik/faq";
import { WhatsAppIcon } from "@/components/ui/icons";
import { faqKontak, promoConfig, siteConfig } from "@/lib/config";
import { konsultasiUrl } from "@/lib/wa";

export const metadata: Metadata = {
  title: "Kontak",
  description: "Konsultasi langsung dengan pemilik JayaAgung lewat WhatsApp. Jam layanan dan lokasi workshop.",
};

export default function Kontak() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FurnitureStore",
    name: "JayaAgung",
    telephone: siteConfig.telepon,
    address: {
      "@type": "PostalAddress",
      streetAddress: "RT.04/RW.04, Plumpung, Sumurcinde",
      addressLocality: "Soko, Kabupaten Tuban",
      addressRegion: "Jawa Timur",
      postalCode: "62372",
      addressCountry: "ID",
    },
    openingHours: "Mo-Su 08:00-17:00",
  };
  return (
    <div className="mx-auto max-w-[1200px] px-4 md:px-8 lg:py-10">
      <h1 className="mb-6 hidden text-[32px] font-bold md:block">Kontak</h1>
      
      {/* Desktop grid */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Kolom kiri: kartu konsultasi */}
        <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-b from-[#7A4A2E] via-[#5A2E18] to-[#3A1C0F] lg:col-span-5 lg:h-full lg:flex lg:flex-col">
          <div className="relative aspect-[720/467] w-full [mask-image:linear-gradient(to_bottom,#000_55%,transparent_100%)]">
            <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent_0%,#000_14%,#000_86%,transparent_100%)]">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-no-repeat"
                style={{ backgroundImage: `url(${promoConfig.gambar})`, backgroundSize: "250.55% auto", backgroundPosition: "77.31% 0" }}
              />
            </div>
          </div>
          <div className="relative -mt-10 px-5 pb-6 md:px-8 md:pb-8 lg:mt-auto lg:px-8 lg:pb-8">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[12px] text-white/90">
              Layanan Khusus
            </span>
            <p className="mt-3 text-[16px] font-medium text-white/90 lg:text-lg">Konsultasi langsung</p>
            <h2 className="font-display text-[32px] font-bold leading-tight text-white lg:text-[40px]">Dengan Pemilik</h2>
            <p className="mt-1.5 max-w-[300px] text-[14px] leading-snug text-white/75 lg:text-base lg:max-w-[360px]">
              Tanya desain, ukuran, dan estimasi harga lewat WhatsApp.
            </p>
            <a
              href={konsultasiUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="font-display mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-[#FFF7F0] px-6 text-[15px] font-semibold text-[#2B150D] transition active:scale-[.98] lg:h-12 lg:text-base lg:px-6"
            >
              <WhatsAppIcon /> Chat via WhatsApp <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Kolom kanan: kartu info + peta */}
        <div className="lg:col-span-7 lg:flex lg:flex-col lg:gap-6">
          {/* Kartu informasi */}
          <ul className="card divide-y divide-line">
            {/* Jam Layanan */}
            <li className="flex items-start gap-4 p-5 lg:p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-circle text-brand"><Clock className="h-5 w-5" aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted lg:text-[13px]">Jam layanan</p>
                <p className="mt-1 text-[15px] font-medium leading-relaxed text-ink lg:text-base">Setiap hari (Senin–Minggu)</p>
                <p className="text-[15px] font-medium leading-relaxed text-muted lg:text-base">08.00–17.00 WIB</p>
              </div>
            </li>

            {/* Alamat Workshop */}
            <li>
              <a href={siteConfig.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-4 p-5 hover:bg-tile/60 transition focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 rounded-sm lg:p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-circle text-brand"><MapPin className="h-5 w-5" aria-hidden="true" /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted lg:text-[13px]">Alamat workshop</p>
                  <p className="mt-1 text-[15px] font-medium leading-relaxed text-ink lg:text-base">RT.04/RW.04, Plumpung, Sumurcinde</p>
                  <p className="text-[15px] font-medium leading-relaxed text-ink lg:text-base">Kec. Soko, Kabupaten Tuban</p>
                  <p className="text-[15px] font-medium leading-relaxed text-ink lg:text-base">Jawa Timur 62372</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 self-center text-muted" aria-hidden="true" />
              </a>
            </li>
          </ul>

          {/* Peta */}
          <div className="relative overflow-hidden rounded-2xl border border-line h-[240px] md:h-[320px] lg:min-h-[280px] lg:flex-1">
            <iframe
              src={siteConfig.mapsEmbedUrl}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Peta lokasi Kastum Furniture"
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>
          <a href={siteConfig.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex h-11 items-center gap-1.5 text-sm font-semibold text-brand-dark underline">
            Buka di Google Maps <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* FAQ */}
      <div className="mx-auto mt-12 w-full max-w-[800px]">
        <h2 className="mb-3 text-[20px] font-bold">Pertanyaan umum</h2>
        <Faq items={faqKontak} />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </div>
  );
}