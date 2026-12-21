"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

const slides = [
  { src: "/images/login-foto-1.jpg", alt: "Ruang tamu dengan sofa krem dan panel kayu jati", pos: "50% 50%" },
  { src: "/images/hero-1.jpg", alt: "Sofa krem dan meja tamu kayu jati di ruang keluarga", pos: "50% 80%" },
  { src: "/images/hero-2.jpg", alt: "Kursi jati berlengan di sudut ruangan dengan tanaman", pos: "75% 50%" },
];

const maskPohon = {
  WebkitMaskImage: "url(/images/logo-tree.png)",
  maskImage: "url(/images/logo-tree.png)",
  WebkitMaskSize: "contain",
  maskSize: "contain",
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
  WebkitMaskPosition: "center",
  maskPosition: "center",
} as const;

export function LoginSlider() {
  const track = useRef<HTMLDivElement>(null);
  const anim = useRef(0);
  const [i, setI] = useState(0);
  const [jeda, setJeda] = useState(false);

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
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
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

  // Otomatis tiap 6 detik; berhenti saat disentuh/hover; mati bila reduced motion
  useEffect(() => {
    if (jeda || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => ke(i + 1), 6000);
    return () => clearTimeout(t);
  }, [i, jeda, ke]);

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="Foto ruangan JatiLiving"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") ke(i - 1);
        if (e.key === "ArrowRight") ke(i + 1);
      }}
      onMouseEnter={() => setJeda(true)}
      onMouseLeave={() => setJeda(false)}
      onTouchStart={() => { hentikan(); setJeda(true); }}
      onTouchEnd={() => setTimeout(() => setJeda(false), 4000)}
      className="relative hidden overflow-hidden bg-[#7E3C14] [container-type:inline-size] lg:block"
    >
      {/* Foto yang bisa digeser */}
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          setI(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="no-scrollbar absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {slides.map((s, idx) => (
          <div
            key={s.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} dari ${slides.length}`}
            className="relative h-full min-w-full snap-center"
          >
            <Image
              src={s.src} alt={s.alt} fill priority={idx === 0}
              sizes="50vw"
              quality={90}
              className="object-cover"
              style={{ objectPosition: s.pos }}
            />
          </div>
        ))}
      </div>

      {/* Gradasi agar tulisan terbaca di semua foto */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[22%] bg-gradient-to-b from-black/30 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#1C0D05]/80 via-[#1C0D05]/35 to-transparent" />

      {/* Logo (kiri atas) */}
      <div className="pointer-events-none absolute left-[5.2cqw] top-[5.2cqw] flex items-center gap-[1.6cqw]">
        <span aria-hidden="true" className="flex h-[4.6cqw] w-[4.6cqw] items-center justify-center rounded-full bg-[#F8EBDD]">
          <span className="block h-[3cqw] w-[3cqw] bg-[#502310]" style={maskPohon} />
        </span>
        <span className="font-display text-[2.6cqw] font-semibold text-white">JatiLiving</span>
      </div>

      {/* Teks tetap diam; hanya foto yang berganti */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[5.2cqw] left-[5.2cqw] right-[5.2cqw]">
        <h2 className="font-display max-w-[11em] text-[4.9cqw] font-semibold leading-[1.12] tracking-tight text-white">
          Kelola produk dan pesanan JatiLiving
        </h2>
        <p className="mt-[1.8cqw] text-[2cqw] text-white/90">Sistem Manajemen Admin · JatiLiving Premium Woodcraft</p>
        <div className="pointer-events-auto mt-[3cqw] flex items-center gap-2" role="tablist" aria-label="Pilih foto">
          {slides.map((s, idx) => (
            <button
              key={s.src} type="button" role="tab" aria-selected={idx === i} aria-label={`Foto ${idx + 1}`}
              onClick={() => ke(idx)}
              className={`h-2 rounded-full bg-white transition-all duration-300 ${idx === i ? "w-8" : "w-2 opacity-55 hover:opacity-80"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}