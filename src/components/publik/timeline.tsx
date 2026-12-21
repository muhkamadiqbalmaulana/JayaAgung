import { Check } from "lucide-react";
import { STATUS_URUT, statusLabel } from "@/lib/config";
import type { StatusPesanan } from "@/lib/types";

const KETERANGAN: Record<StatusPesanan, string> = {
  diterima: "Pesananmu sudah tercatat.",
  menunggu_konfirmasi: "Menunggu kesepakatan harga dan spesifikasi.",
  produksi: "Furniture sedang dibuat.",
  finishing: "Pengamplasan, pewarnaan, dan pelapisan.",
  siap_dikirim: "Selesai dibuat, menunggu pengiriman atau pengambilan.",
  selesai: "Pesanan sudah diterima pelanggan.",
};

export function Timeline({ status, catatan }: { status: StatusPesanan; catatan?: string }) {
  const idx = STATUS_URUT.indexOf(status);
  return (
    <ol className="relative">
      {STATUS_URUT.map((s, i) => {
        const lewat = i < idx || (status === "selesai" && i === idx);
        const kini = i === idx && status !== "selesai";
        const nanti = i > idx;
        return (
          <li key={s} aria-current={kini ? "step" : undefined} className={`relative flex gap-4 pb-8 last:pb-0 ${nanti ? "opacity-45" : ""}`}>
            {i < STATUS_URUT.length - 1 && (
              <span aria-hidden="true" className={`absolute left-[11px] top-6 h-[calc(100%-1.5rem)] w-0.5 ${i < idx ? "bg-brand" : "bg-line"}`} />
            )}
            <span aria-hidden="true" className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
              lewat ? "bg-brand text-white" : kini ? "bg-white ring-[5px] ring-brand" : "border-2 border-line bg-white"}`}>
              {lewat && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className={`text-[16px] ${kini || (status === "selesai" && i === idx) ? "font-bold" : "font-medium"}`}>{statusLabel[s]}</p>
                {kini && <span className="rounded-full bg-badge px-2.5 py-0.5 text-xs font-semibold text-badge-text">Saat ini</span>}
              </div>
              <p className="mt-0.5 text-[14px] text-muted">{KETERANGAN[s]}</p>
              {kini && catatan && (
                <p className="mt-2 rounded-lg bg-tile px-3 py-2 text-[13px] text-ink">Catatan: {catatan}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
