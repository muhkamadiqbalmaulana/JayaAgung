const TZ = "Asia/Jakarta";

/** 12 Nov 2026 (Asia/Jakarta) */
export function formatTanggal(iso: string | Date) {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: TZ })
    .format(d)
    .replace(/\./g, "");
}

export function formatUkuran(p?: number | null, l?: number | null, t?: number | null) {
  if (!p || !l || !t) return null;
  const f = (n: number) => String(Number(n)).replace(".", ",");
  return `${f(p)} × ${f(l)} × ${f(t)} cm`;
}

/** 628123456789 -> 0812 3456 789 (tampilan) */
export function formatNoLokal(no: string) {
  const lokal = no.startsWith("62") ? "0" + no.slice(2) : no;
  return lokal.replace(/(\d{4})(\d{4})(\d+)/, "$1 $2 $3");
}

/** Pemformat saat mengetik: 0812 3456 7890 */
export function formatNoInput(v: string) {
  const d = v.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) return d.slice(0, 16);
  return d.replace(/(\d{4})(?=\d)/, "$1 ").replace(/(\d{4}) (\d{4})(?=\d)/, "$1 $2 ").slice(0, 16);
}
