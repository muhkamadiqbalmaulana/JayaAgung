import Image from "next/image";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { StatusBadge } from "@/components/admin/status-badge";
import { StatusPanel } from "@/components/admin/status-panel";
import { Timeline } from "@/components/publik/timeline";
import { WhatsAppIcon } from "@/components/ui/icons";
import { finishingLabel } from "@/lib/config";
import { detailPesanan } from "@/lib/admin-data";
import { formatNoLokal, formatTanggal, formatUkuran } from "@/lib/format";
import { pesanAdminKePelanggan, waUrl } from "@/lib/wa";

export const metadata = { title: "Detail Pesanan" };

export default async function DetailPesananAdmin({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const d = await detailPesanan(id);
  if (!d) notFound();

  const baris: [string, string][] = [
    ["Pelanggan", d.nama],
    ["WhatsApp", formatNoLokal(d.noWa)],
    ["Produk", d.produkNama + (d.produkKode ? ` (${d.produkKode})` : "")],
  ];
  if (d.tipe === "custom") {
    baris.push(["Jenis", d.jenis ?? "-"]);
    if (d.metodeUkur === "survei") {
      baris.push(["Ukuran", "Tukang datang ke rumah (survei)"], ["Alamat survei", d.alamatSurvei ?? "-"]);
    } else {
      baris.push(["Ukuran", formatUkuran(d.p, d.l, d.t) ?? "-"]);
    }
  }
  baris.push(["Finishing", finishingLabel[d.finishing]], ["Jumlah", String(d.jumlah)]);
  if (d.catatan) baris.push(["Catatan", d.catatan]);
  baris.push(["Dipesan", formatTanggal(d.dipesan)], ["Diperbarui", formatTanggal(d.diperbarui)]);

  const catatanTerbaru = [...d.riwayat].reverse().find((r) => r.catatan && r.status === d.status)?.catatan ?? undefined;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px] lg:gap-8">
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] text-muted">Kode pesanan</p>
            <h1 className="text-[28px] font-bold leading-9 tracking-wide lg:text-[32px]">{d.kode}</h1>
          </div>
          <StatusBadge status={d.status} />
        </div>

        <dl className="card divide-y divide-line px-4 text-[15px]">
          {baris.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-3">
              <dt className="shrink-0 text-muted">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>

        {d.referensiUrl && (
          <div className="card p-4">
            <p className="mb-2 text-sm font-semibold">Gambar referensi</p>
            <a href={d.referensiUrl} target="_blank" rel="noopener noreferrer" className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-tile">
              <Image src={d.referensiUrl} alt="Gambar referensi dari pelanggan" fill unoptimized sizes="(min-width:1024px) 600px, 100vw" className="object-contain" />
            </a>
            <a href={d.referensiUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex h-11 items-center gap-1.5 text-sm font-semibold text-brand underline">
              Buka / unduh <ExternalLink className="h-4 w-4" />
            </a>
            <p className="text-xs text-muted">Tautan berlaku 10 menit.</p>
          </div>
        )}

        <section className="card hidden p-5 lg:block" aria-labelledby="h-tahap">
          <h2 id="h-tahap" className="mb-4 text-[17px] font-bold">Tahap pesanan</h2>
          <Timeline status={d.status} catatan={catatanTerbaru} />
        </section>
      </div>

      <div className="space-y-4 lg:self-start">
        <section className="card p-5" aria-label="Ubah status">
          <StatusPanel key={`${d.id}-${d.status}`} id={d.id} status={d.status} denganCatatan />
        </section>
        <a href={waUrl(d.noWa, pesanAdminKePelanggan(d.nama, d.kode, d.produkNama))} target="_blank" rel="noopener noreferrer" className="btn-wa w-full">
          <WhatsAppIcon /> Hubungi via WhatsApp
        </a>
      </div>
    </div>
  );
}