"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { heroConfig } from "@/lib/config";

const slides = heroConfig.slides;

// Warna dasar di bawah gambar gelombang (terlihat saat gambar belum termuat)
const heroBg = "linear-gradient(to right, #7E3C14 0%, #A85A22 40%, #B8712F 100%)";

export function Hero() {
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [jeda, setJeda] = useState(false);

  const anim = useRef(0);

  const hentikan = useCallback(() => {
    cancelAnimationFrame(anim.current);
    const el = track.current;
    if (el) el.style.scrollSnapType = "";
  }, []);

  // Geser dengan easing sendiri (lebih lembut daripada scroll "smooth" bawaan browser)
  const ke = useCallback((k: number) => {
    const el = track.current;
    if (!el) return;
    const idx = (k + slides.length) % slides.length;
    const target = idx * el.clientWidth;
    const from = el.scrollLeft;
    const jarak = target - from;
    hentikan();
    if (Math.abs(jarak) < 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.scrollLeft = target;
      return;
    }
    const dur = Math.abs(jarak) > el.clientWidth * 1.5 ? 1300 : 950;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // easeInOutCubic
    el.style.scrollSnapType = "none";
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      el.scrollLeft = from + jarak * ease(p);
      if (p < 1) anim.current = requestAnimationFrame(step);
      else el.style.scrollSnapType = "";
    };
    anim.current = requestAnimationFrame(step);
  }, [hentikan]);

  useEffect(() => hentikan, [hentikan]);

  // Otomatis tiap 6 detik; berhenti saat disentuh/hover; mati bila reduced motion (HOM-02)
  useEffect(() => {
    if (jeda || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => ke(i + 1), 6000);
    return () => clearTimeout(t);
  }, [i, jeda, ke]);

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="Banner furniture jati"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") ke(i - 1);
        if (e.key === "ArrowRight") ke(i + 1);
      }}
      onMouseEnter={() => setJeda(true)}
      onMouseLeave={() => setJeda(false)}
      onTouchStart={() => { hentikan(); setJeda(true); }}
      onTouchEnd={() => setTimeout(() => setJeda(false), 4000)}
      className="relative aspect-video overflow-hidden rounded-[20px] [container-type:inline-size] md:aspect-auto md:h-[clamp(400px,29.25vw,560px)] md:rounded-hero"
      style={{ background: heroBg }}
    >
      {/* Foto yang bisa digeser (hanya area kanan). Di HP tepi kirinya memudar agar menyatu dengan gradasi */}
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          setI(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="no-scrollbar absolute inset-y-0 right-0 flex w-[50%] snap-x snap-mandatory overflow-x-auto overscroll-x-contain [mask-image:linear-gradient(to_right,transparent_0%,#000_45%)] md:w-[53.7%] md:[mask-image:none]"
      >
        {slides.map((s, idx) => {
          const slide = s as { src: string; alt: string; pos: string; posHp?: string };
          const posHp = slide.posHp ?? slide.pos;
          return (
            <div
              key={slide.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} dari ${slides.length}`}
              className="relative h-full min-w-full snap-center"
            >
              <Image
                src={slide.src} alt={slide.alt} fill priority={idx === 0}
                sizes="(min-width: 768px) 54vw, 50vw"
                quality={90}
                className="object-cover [object-position:var(--ph)] md:[object-position:var(--pd)]"
                style={{ "--pd": slide.pos, "--ph": posHp } as React.CSSProperties}
              />
            </div>
          );
        })}
      </div>

      {/* Gradasi bergelombang tetap diam; tepi kanannya transparan sehingga menyatu dengan foto */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-[66%] md:w-[57.2%]">
        <Image src="/images/hero-wave.webp" alt="" fill priority unoptimized sizes="57vw" />
      </div>

      {/* Teks tetap diam; hanya foto latar yang berganti */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-start pl-[6cqw] pr-[46%] pt-[4.5cqw] md:pl-[3.4cqw] md:pr-0 md:pt-[5.2cqw]">
        <span className="font-display mb-[1.8cqw] inline-flex w-fit rounded-full border border-white/35 bg-white/10 px-[2.6cqw] py-[0.8cqw] text-[2.4cqw] font-medium uppercase tracking-wider text-white md:mb-[1cqw] md:px-4 md:py-1.5 md:text-[clamp(11px,0.9cqw,16px)]">
          New Collection
        </span>
        <h1 className="font-display font-bold leading-[1.1] tracking-tight text-white text-[4.6cqw] md:max-w-[12.6em] md:text-[clamp(30px,2.85cqw,56px)] md:leading-[1.08]">
          <span className="md:hidden">{heroConfig.judulPendek}</span>
          <span className="hidden md:inline">{heroConfig.judul}</span>
        </h1>
        <p className="mt-[1.4cqw] text-[2.8cqw] leading-snug text-white/90 md:mt-[1cqw] md:text-[clamp(15px,1.12cqw,22px)]">
          <span className="md:hidden">Desain elegan, tahan lama.</span>
          <span className="hidden md:inline">{heroConfig.sub}</span>
        </p>
        <div className="mt-[3cqw] md:mt-[1.7cqw]">
          <Link
            href="/katalog"
            className="font-display pointer-events-auto inline-flex h-[8.5cqw] items-center gap-1.5 rounded-full bg-[#F8C9A0] px-[3.8cqw] text-[3cqw] font-semibold text-brand-dark transition hover:bg-[#FBD7B8] md:h-[clamp(42px,2.9cqw,56px)] md:gap-2 md:px-[1.6cqw] md:text-[clamp(14px,1.05cqw,20px)]"
          >
            {heroConfig.tombol} <ArrowRight className="h-3 w-3 md:h-5 md:w-5" />
          </Link>
        </div>
      </div>

      {/* Panah bulat, di atas bar fitur */}
      <div className="absolute bottom-10 right-[3.5cqw] flex gap-1.5 md:bottom-[62px] md:right-[2cqw] md:gap-3">
        <button type="button" aria-label="Banner sebelumnya" onClick={() => ke(i - 1)}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/45 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/25 md:h-10 md:w-10">
          <ChevronLeft className="h-3.5 w-3.5 md:h-5 md:w-5" />
        </button>
        <button type="button" aria-label="Banner berikutnya" onClick={() => ke(i + 1)}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/45 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/25 md:h-10 md:w-10">
          <ChevronRight className="h-3.5 w-3.5 md:h-5 md:w-5" />
        </button>
      </div>

      {/* Indikator: titik aktif memanjang */}
      <div
        className="absolute bottom-11 left-[6cqw] flex items-center justify-start gap-1.5 md:bottom-[68px] md:left-[3.4cqw] md:gap-2"
        role="tablist"
        aria-label="Pilih banner"
      >
        {slides.map((s, idx) => {
          const slide = s as { src: string; alt: string; pos: string; posHp?: string };
          return (
            <button
              key={slide.src} type="button" role="tab" aria-selected={idx === i} aria-label={`Banner ${idx + 1}`}
              onClick={() => ke(idx)}
              className={`h-1.5 rounded-full bg-white transition-all duration-300 md:h-2 ${idx === i ? "w-5 md:w-6" : "w-1.5 opacity-50 hover:opacity-80 md:w-2"}`}
            />
          );
        })}
      </div>
    </section>
  );
}