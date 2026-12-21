import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { ambilRingkasanTerkirim } from "@/actions/publik";
import { TerkirimActions } from "@/components/publik/terkirim-actions";
import { CopyButton } from "@/components/ui/copy-button";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Permintaan Terkirim", robots: { index: false } };

export default async function Terkirim({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params;
  const r = await ambilRingkasanTerkirim(kode);
  if (!r) notFound();

  const baris: [string, string][] = [
    ["Jenis", r.jenis],
    ["Ukuran", r.ukuran],
    ["Finishing", r.finishing],
    ["Referensi", r.jumlahReferensi > 0 ? `${r.jumlahReferensi} gambar` : "Tidak ada"],
  ];

  return (
    <div className="mx-auto max-w-[520px] px-4 pb-44 pt-4 md:pb-10 md:pt-14">
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-wa text-white">
          <Check className="h-8 w-8" strokeWidth={3} aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-[26px] font-bold md:text-[30px]">Permintaanmu sudah tersimpan</h1>
        <p className="mt-2 text-muted">Lanjutkan ke WhatsApp agar pemilik bisa memberi estimasi harga.</p>
      </div>

      <div className="card mt-7 divide-y divide-line">
        <div className="flex items-center justify-between gap-3 p-4">
          <div>
            <p className="text-xs text-muted">Kode permintaan</p>
            <p className="mt-0.5 text-[24px] font-bold uppercase leading-8 tracking-wide">{r.kode}</p>
          </div>
          <CopyButton teks={r.kode} label="Salin" className="btn-ghost h-11 px-4" />
        </div>
        <dl className="px-4">
          {baris.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-line py-3 text-[15px] last:border-0">
              <dt className="text-muted">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-3 text-center text-[13px] text-muted">Simpan kode ini untuk melacak pesananmu.</p>

      <TerkirimActions r={r} />
    </div>
  );
}
