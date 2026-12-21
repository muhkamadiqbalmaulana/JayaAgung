/**
 * Ikon keunggulan: garis tegas berujung membulat dengan bagian dalam putih.
 * Warna garis mengikuti `text-*` (currentColor).
 */
type P = { className?: string };

const dasar = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};
const putih = { fill: "#fff" };

/** Kayu Jati Berkualitas: pohon jati */
export function IkonKayu({ className = "h-9 w-9" }: P) {
  return (
    <svg {...dasar} className={className}>
      <path d="M12 21v-5" />
      <path
        d="M12 3C9.2 3 7 5.1 7 7.6c0 .5.1.9.2 1.3C5.3 9.5 4 11.1 4 12.9c0 2.4 2 4.1 4.4 4.1h7.2c2.4 0 4.4-1.7 4.4-4.1 0-1.8-1.3-3.4-3.2-4 .1-.4.2-.8.2-1.3C17 5.1 14.8 3 12 3Z"
        {...putih}
      />
      <path d="M12 16v-4.5M12 13.5l-2.2-2.2M12 12l2.2-2.2" />
    </svg>
  );
}

/** Desain Modern & Elegan: kursi */
export function IkonDesain({ className = "h-9 w-9" }: P) {
  return (
    <svg {...dasar} className={className}>
      <path d="M7 11V8a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v3" {...putih} />
      <path
        d="M3.8 11.5a1.6 1.6 0 0 1 3.2 0V14h10v-2.5a1.6 1.6 0 0 1 3.2 0V17a1 1 0 0 1-1 1H4.8a1 1 0 0 1-1-1v-5.5Z"
        {...putih}
      />
      <path d="M6.5 18v2.5M17.5 18v2.5" />
    </svg>
  );
}

/** Pengiriman Seluruh Indonesia: truk */
export function IkonPengiriman({ className = "h-9 w-9" }: P) {
  return (
    <svg {...dasar} className={className}>
      <rect x="2" y="6" width="11.5" height="10" rx="1.6" {...putih} />
      <path d="M13.5 9.5h4.2l3.3 3.6V16h-7.5" {...putih} />
      <circle cx="6.5" cy="17.5" r="1.9" {...putih} />
      <circle cx="17" cy="17.5" r="1.9" {...putih} />
    </svg>
  );
}

/** Garansi Produk: perisai centang */
export function IkonGaransi({ className = "h-9 w-9" }: P) {
  return (
    <svg {...dasar} className={className}>
      <path d="M12 3 19.5 6v5.5c0 4.4-3.1 7.8-7.5 9.5-4.4-1.7-7.5-5.1-7.5-9.5V6L12 3Z" {...putih} />
      <path d="m8.6 12.2 2.4 2.4 4.4-4.8" />
    </svg>
  );
}