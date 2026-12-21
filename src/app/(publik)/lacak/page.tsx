import type { Metadata } from "next";
import { lacakPesanan } from "@/actions/publik";
import { LacakForm, SimpanKodeTerakhir } from "@/components/publik/lacak-form";
import { Timeline } from "@/components/publik/timeline";
import { CopyButton } from "@/components/ui/copy-button";
import { formatTanggal } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Lacak Pesanan",
  description: "Pantau tahap pengerjaan furniture jatimu dengan kode pesanan.",
  robots: { index: false },
};

export default async function Lacak({ searchParams }: { searchParams: Promise<{ kode?: string }> }) {
  const { kode } = await searchParams;
  const r = kode ? await lacakPesanan(kode) : null;

  return (
    <div className="mx-auto max-w-[560px] px-4 pt-2 md:pt-12">
      <h1 className="hidden text-[32px] font-bold md:block">Lacak Pesanan</h1>
      <p className="mb-5 text-[15px] text-muted md:mt-2 md:mb-7">Masukkan kode pesanan</p>
      <LacakForm awal={kode ?? ""} pesanServer={r && !r.ok ? r.pesan : undefined} />

      {r?.ok && (
        <section aria-label="Hasil pelacakan" className="card mt-8 p-5 md:p-6">
          <SimpanKodeTerakhir kode={r.data.kode} />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-muted">Kode pesanan</p>
              <p className="text-[24px] font-bold leading-8 tracking-wide">{r.data.kode}</p>
            </div>
            <CopyButton teks={r.data.kode} label="Salin" className="btn-ghost h-11 px-4" />
          </div>
          <p className="mt-3 font-semibold">
            {r.data.produkNama}
            {r.data.produkKode && <span className="font-normal text-muted"> · {r.data.produkKode}</span>}
          </p>
          <p className="mt-0.5 text-[14px] text-muted">
            Dipesan {formatTanggal(r.data.dipesan)} · Diperbarui {formatTanggal(r.data.diperbarui)}
          </p>
          <hr className="my-5 border-line" />
          <Timeline status={r.data.status} catatan={r.data.catatanTerbaru} />
        </section>
      )}
    </div>
  );
}
