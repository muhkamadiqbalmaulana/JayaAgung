"use client";

import Link from "next/link";
import { useState } from "react";
import { formatTanggal } from "@/lib/format";
import { StatusBadge } from "./status-badge";
import { StatusPanel } from "./status-panel";
import type { PesananRingkas } from "@/lib/types";

export function Dashboard({
  stat, terbaru,
}: { stat: { masuk: number; proses: number; selesai: number; belum: number }; terbaru: PesananRingkas[] }) {
  const [pilih, setPilih] = useState(terbaru[0]?.id);
  const aktif = terbaru.find((p) => p.id === pilih);

  const kartu = [
    { l: "Masuk", n: stat.masuk, k: stat.belum > 0 ? `${stat.belum} belum diproses` : undefined },
    { l: "Proses", n: stat.proses },
    { l: "Selesai", n: stat.selesai },
  ];

  return (
    <div className="space-y-5">
      <h1 className="hidden text-[30px] font-bold lg:block">Ringkasan</h1>
      <div className="grid grid-cols-3 gap-3 lg:gap-5">
        {kartu.map((k) => (
          <div key={k.l} className="card flex flex-col items-center justify-center p-4 text-center lg:p-6">
            <p className="text-[13px] text-muted lg:text-[15px]">{k.l}</p>
            <p className="mt-1 text-[28px] font-semibold leading-9 lg:text-[32px]">{k.n}</p>
            {k.k && <p className="mt-0.5 text-[11px] text-muted lg:text-xs">{k.k}</p>}
          </div>
        ))}
      </div>

      <div className="card lg:grid lg:grid-cols-[1fr_340px] lg:gap-6 lg:border-0 lg:bg-transparent">
        <section aria-labelledby="h-terbaru" className="lg:card">
          <div className="flex items-center justify-between p-4">
            <h2 id="h-terbaru" className="text-[17px] font-bold">Pesanan terbaru</h2>
            <Link href="/admin/pesanan" className="text-sm font-semibold text-brand underline">Lihat semua pesanan</Link>
          </div>
          {terbaru.length === 0 ? (
            <p className="px-4 pb-8 pt-2 text-center text-muted">Belum ada pesanan. Bagikan tautan JatiLiving ke pelanggan.</p>
          ) : (
            <ul className="divide-y divide-line border-t border-line">
              {terbaru.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => setPilih(p.id)} aria-pressed={p.id === pilih}
                    className={`flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition ${p.id === pilih ? "bg-tile" : "hover:bg-tile/50"}`}>
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-semibold">{p.kode} · {p.nama_pelanggan}</span>
                      <span className="block truncate text-[13px] text-muted">
                        {p.produk_nama}{p.jumlah > 1 ? ` × ${p.jumlah}` : ""} · {formatTanggal(p.dipesan_pada)}
                      </span>
                    </span>
                    <StatusBadge status={p.status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {aktif && (
          <section aria-label="Ubah status pesanan" className="border-t border-line p-4 lg:card lg:self-start lg:border lg:p-5">
            <p className="mb-3 text-[13px] text-muted">Pesanan terpilih: <span className="font-semibold text-ink">{aktif.kode}</span></p>
            <StatusPanel key={`${aktif.id}-${aktif.status}`} id={aktif.id} status={aktif.status} linkDetail />
          </section>
        )}
      </div>
    </div>
  );
}