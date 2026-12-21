import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/admin/status-badge";
import { UrlSearch } from "@/components/admin/url-search";
import { daftarPesanan, POR_HALAMAN } from "@/lib/admin-data";
import { formatTanggal } from "@/lib/format";

export const metadata = { title: "Pesanan" };

const chip = [
  ["", "Semua"], ["menunggu", "Menunggu"], ["produksi", "Produksi"], ["finishing", "Finishing"], ["siap_dikirim", "Siap Dikirim"], ["selesai", "Selesai"],
] as const;

type SP = { status?: string; q?: string; hal?: string };

export default async function PesananAdmin({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const hal = Math.max(1, parseInt(sp.hal ?? "1", 10) || 1);
  const { items, total } = await daftarPesanan({ status: sp.status, q: sp.q, halaman: hal });
  const href = (o: { status?: string; hal?: number }) => {
    const p = new URLSearchParams();
    if (o.status) p.set("status", o.status);
    if (sp.q) p.set("q", sp.q);
    if (o.hal && o.hal > 1) p.set("hal", String(o.hal));
    return `/admin/pesanan${p.toString() ? `?${p}` : ""}`;
  };
  const ket = (p: (typeof items)[number]) => `${p.produk_nama}${p.jumlah > 1 ? ` × ${p.jumlah}` : ""}`;

  return (
    <div>
      <h1 className="mb-4 hidden text-[30px] font-bold lg:block">Pesanan</h1>
      <div className="lg:max-w-md"><UrlSearch placeholder="Cari kode atau nama…" awal={sp.q ?? ""} /></div>
      <nav aria-label="Filter status" className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
        {chip.map(([v, l]) => (
          <Link key={v} href={href({ status: v })} className={`chip ${(sp.status ?? "") === v ? "chip-on" : ""}`}>{l}</Link>
        ))}
      </nav>

      {items.length === 0 && <p className="mt-10 text-center text-muted">Belum ada pesanan. Bagikan tautan JatiLiving ke pelanggan.</p>}

      <ul className="mt-4 space-y-2.5 lg:hidden">
        {items.map((p) => (
          <li key={p.id}>
            <Link href={`/admin/pesanan/${p.id}`} className="card flex min-h-[64px] items-center justify-between gap-3 p-4">
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-semibold">{p.kode} · {p.nama_pelanggan}</span>
                <span className="block truncate text-[13px] text-muted">{ket(p)}</span>
                <span className="block text-[12px] text-muted">Dipesan {formatTanggal(p.dipesan_pada)}</span>
              </span>
              <StatusBadge status={p.status} />
            </Link>
          </li>
        ))}
      </ul>

      {items.length > 0 && (
        <div className="card mt-5 hidden overflow-hidden lg:block">
          <table className="w-full text-left text-[15px]">
            <thead>
              <tr className="border-b border-line text-xs font-semibold uppercase tracking-wide text-muted">
                <th className="px-5 py-3">Kode</th><th className="px-3 py-3">Pelanggan</th><th className="px-3 py-3">Produk</th>
                <th className="px-3 py-3">Status</th><th className="px-3 py-3">Tanggal</th><th className="w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((p) => (
                <tr key={p.id} className="relative h-[60px] transition hover:bg-tile/50">
                  <td className="px-5 font-semibold"><Link href={`/admin/pesanan/${p.id}`} className="after:absolute after:inset-0 hover:underline">{p.kode}</Link></td>
                  <td className="px-3">{p.nama_pelanggan}</td>
                  <td className="px-3 text-muted">{ket(p)}</td>
                  <td className="px-3"><StatusBadge status={p.status} /></td>
                  <td className="px-3 text-muted">{formatTanggal(p.dipesan_pada)}</td>
                  <td className="pr-4 text-muted"><ChevronRight className="h-5 w-5" aria-hidden="true" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > hal * POR_HALAMAN && (
        <div className="mt-6 text-center"><Link href={href({ status: sp.status, hal: hal + 1 })} className="btn-ghost px-8" scroll={false}>Muat lebih banyak</Link></div>
      )}
    </div>
  );
}
