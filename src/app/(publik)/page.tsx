import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/publik/hero";
import { ProductCard } from "@/components/publik/product-card";
import { Testimoni } from "@/components/publik/testimoni";
import { WaFab } from "@/components/publik/wa-fab";
import { IkonDesain, IkonGaransi, IkonKayu, IkonPengiriman } from "@/components/ui/feature-icons";
import { promoConfig } from "@/lib/config";
import { getKategori, getUnggulan } from "@/lib/data";

export const revalidate = 60;

// judulHp: dua baris pendek khusus HP agar semua kolom sama tinggi dan rapi
const fitur = [
  { Icon: IkonKayu, judul: "Kayu Jati Berkualitas", judulHp: ["Kayu Jati", "Berkualitas"], sub: "100% Kayu Jati Pilihan" },
  { Icon: IkonDesain, judul: "Desain Modern & Elegan", judulHp: ["Desain", "Modern"], sub: "Estetik & Ergonomis" },
  { Icon: IkonPengiriman, judul: "Pengiriman Seluruh Indonesia", judulHp: ["Pengiriman", "Nasional"], sub: "Aman & Bergaransi" },
  { Icon: IkonGaransi, judul: "Kualitas Terbaik", judulHp: ["Kualitas", "Terbaik"], sub: "Pengerjaan Teliti & Rapi" },
];

export default async function Beranda() {
  const [kategori, unggulan] = await Promise.all([getKategori(), getUnggulan()]);

  return (
    <>
      <div className="mx-auto max-w-[1920px] px-4 md:px-[18px]">
        <Hero />

        {/* Keunggulan: kartu putih menumpuk di tepi bawah hero */}
        <ul className="relative z-10 -mt-6 mx-3 grid grid-cols-4 rounded-2xl border border-line/60 bg-white shadow-[0_14px_36px_rgba(98,48,15,.12)] md:-mt-[42px] md:mx-[22px] md:rounded-[22px]">
          {fitur.map(({ Icon, judul, judulHp, sub }, i) => (
            <li key={judul} className="relative flex flex-col items-center gap-2 px-1.5 py-3.5 text-center md:flex-row md:justify-center md:gap-3.5 md:px-4 md:py-5 md:text-left">
              {i > 0 && <span aria-hidden="true" className="absolute left-0 top-1/2 h-10 w-px -translate-y-1/2 bg-line" />}
              <Icon className="h-[26px] w-[26px] shrink-0 text-brand md:h-12 md:w-12" />
              <span>
                <span className="font-display block text-[clamp(9.5px,2.7vw,11px)] font-semibold leading-[1.3] text-ink md:text-[16px] md:leading-snug">
                  <span className="whitespace-nowrap md:hidden">{judulHp[0]}<br />{judulHp[1]}</span>
                  <span className="hidden md:inline">{judul}</span>
                </span>
                <span className="hidden text-[14px] text-muted md:block">{sub}</span>
              </span>
            </li>
          ))}
        </ul>

        {/* Kategori Produk */}
        <section className="mt-9 md:mt-14" aria-labelledby="h-kategori">
          <div className="mb-4 flex items-end justify-between gap-4 md:mb-6">
            <div>
              <h2 id="h-kategori" className="font-display text-[22px] font-bold leading-tight md:text-[32px]">Kategori Produk</h2>
            </div>
            <Link href="/katalog" className="font-display group inline-flex shrink-0 items-center gap-1.5 py-2 text-[13px] font-semibold text-brand-dark transition hover:text-brand md:text-[15px]">
              Lihat Semua <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
          <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:grid-cols-5 md:gap-5 md:overflow-visible md:px-0 md:pb-0">
            {kategori.map((k) => (
              <li key={k.id} className="w-[160px] shrink-0 snap-start md:w-auto">
                <Link
                  href={`/katalog?kategori=${k.slug}`}
                  className="group block rounded-[20px] border border-line/60 bg-white p-2.5 shadow-card transition hover:-translate-y-0.5 hover:shadow-sheet md:rounded-[24px] md:p-4"
                >
                  <div className="relative aspect-[10/7] overflow-hidden rounded-xl bg-tile md:rounded-2xl">
                    {k.gambar_url && (
                      <Image src={k.gambar_url} alt="" fill sizes="(min-width: 768px) 20vw, 160px" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
                    )}
                  </div>
                  <div className="mt-3 text-center md:mt-4">
                    <span className="font-display inline-block px-3 py-1 text-[13px] font-semibold text-ink md:px-4 md:text-[16px]">{k.nama}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Banner (HOM-06) */}
        <section aria-label="Pesan custom" className="mt-4 md:mt-14">
          {/* Versi mobile: teks asli (terbaca) + ilustrasi dari banner */}
          <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-b from-[#7A4A2E] via-[#5A2E18] to-[#3A1C0F] md:hidden">
            <div className="relative aspect-[720/467] w-full [mask-image:linear-gradient(to_bottom,#000_55%,transparent_100%)]">
              <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent_0%,#000_14%,#000_86%,transparent_100%)]">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-no-repeat"
                  style={{ backgroundImage: `url(${promoConfig.gambar})`, backgroundSize: "250.55% auto", backgroundPosition: "77.31% 0" }}
                />
              </div>
            </div>
            <div className="relative -mt-10 px-5 pb-6">
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[12px] text-white/90">Layanan Khusus</span>
              <p className="mt-3 text-[16px] font-medium text-white/90">Punya ukuran sendiri?</p>
              <h2 className="font-display text-[32px] font-bold leading-tight text-white">Custom Furniture</h2>
              <p className="mt-1.5 max-w-[300px] text-[14px] leading-snug text-white/75">
                Wujudkan furnitur idaman sesuai ukuran &amp; kebutuhan ruangan Anda.
              </p>
              <Link
                href={promoConfig.href}
                className="font-display mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-[#FFF7F0] px-6 text-[15px] font-semibold text-[#2B150D] transition active:scale-[.98]"
              >
                {promoConfig.tombol} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="relative hidden overflow-hidden md:block" style={{ borderRadius: "2.2% / 8.6%", aspectRatio: "1804 / 467" }}>
            <Image
              src={promoConfig.gambar}
              alt="Layanan khusus: punya ukuran sendiri? Custom Furniture. Wujudkan furnitur idaman sesuai ukuran dan kebutuhan ruangan Anda."
              fill
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="object-cover"
            />
            {/* Area tombol "Pesan Custom" pada gambar */}
            <Link
              href={promoConfig.href}
              aria-label={promoConfig.tombol}
              className="absolute rounded-full outline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              style={{ left: "4.99%", top: "72.8%", width: "14.47%", height: "12.4%" }}
            />
          </div>
        </section>

        {/* Produk Terlaris */}
        <section className="mt-9 md:mt-14" aria-labelledby="h-terlaris">
          <div className="mb-4 flex items-end justify-between gap-4 md:mb-6">
            <h2 id="h-terlaris" className="font-display text-[22px] font-bold leading-tight md:text-[32px]">Produk Terlaris</h2>
            <Link href="/katalog" className="font-display group inline-flex shrink-0 items-center gap-1.5 py-2 text-[13px] font-semibold text-brand-dark transition hover:text-brand md:text-[15px]">
              Lihat Semua <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {unggulan.map((p) => (
              <li key={p.id}><ProductCard p={p} /></li>
            ))}
          </ul>
          {unggulan.length === 0 && (
            <p className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">Produk akan segera hadir.</p>
          )}
        </section>

        {/* Testimoni pelanggan */}
        <Testimoni />
      </div>
      <WaFab />
    </>
  );
}