"use client";

import { Quote, Star } from "lucide-react";
import { useRef, useState } from "react";

// CONTOH — ganti dengan ulasan pelanggan asli sebelum situs dipublikasikan.
const testimoni = [
  {
    nama: "Sari Wulandari",
    teks: "Kualitas dan desainnya luar biasa. Pas banget untuk ruang keluarga saya.",
  },
  {
    nama: "Budi Santoso",
    teks: "Pengiriman cepat, pelayanan ramah, dan furniturnya lebih bagus dari aslinya.",
  },
  {
    nama: "Rina Maharani",
    teks: "Desainnya modern dan tahan lama. Sangat recommended!",
  },
];

const inisial = (nama: string) =>
  nama.split(" ").map((k) => k[0]).slice(0, 2).join("").toUpperCase();

export function Testimoni() {
  const track = useRef<HTMLUListElement>(null);
  const [aktif, setAktif] = useState(0);

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const maks = el.scrollWidth - el.clientWidth;
    if (maks <= 0) return;
    setAktif(Math.round((el.scrollLeft / maks) * (testimoni.length - 1)));
  };

  const ke = (idx: number) => {
    track.current?.children[idx]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  return (
    <section className="mt-9 md:mt-14" aria-labelledby="h-testimoni">
      <h2 id="h-testimoni" className="font-display mb-5 text-center text-[22px] font-bold leading-tight md:mb-8 md:text-[32px]">
        Apa Kata Pelanggan Kami
      </h2>

      <ul
        ref={track}
        onScroll={onScroll}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0"
      >
        {testimoni.map((t) => (
          <li key={t.nama} className="w-[82%] shrink-0 snap-center md:w-auto">
            <figure className="flex h-full flex-col rounded-2xl border border-line/60 bg-white p-5 shadow-card md:p-7">
              <Quote className="h-7 w-7 fill-current text-brand md:h-9 md:w-9" aria-hidden="true" />
              <blockquote className="mt-3 flex-1 text-[14px] leading-relaxed text-ink md:mt-4 md:text-[17px]">
                {t.teks}
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-circle text-[13px] font-bold text-brand-dark md:h-10 md:w-10"
                >
                  {inisial(t.nama)}
                </span>
                <span className="leading-tight">
                  <span className="font-display block text-[13px] font-semibold text-ink md:text-[14px]">{t.nama}</span>
                  <span className="mt-1 flex gap-0.5" role="img" aria-label="Bintang 5 dari 5">
                    {[0, 1, 2, 3, 4].map((n) => (
                      <Star key={n} className="h-3.5 w-3.5 fill-[#F5B301] text-[#F5B301]" aria-hidden="true" />
                    ))}
                  </span>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      {/* Titik indikator (hanya HP; di desktop ketiga kartu sudah terlihat) */}
      <div className="mt-4 flex items-center justify-center gap-1.5 md:hidden" role="tablist" aria-label="Pilih ulasan">
        {testimoni.map((t, idx) => (
          <button
            key={t.nama}
            type="button"
            role="tab"
            aria-selected={idx === aktif}
            aria-label={`Ulasan ${idx + 1}`}
            onClick={() => ke(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 ${idx === aktif ? "w-5 bg-brand" : "w-1.5 bg-line"}`}
          />
        ))}
      </div>
    </section>
  );
}