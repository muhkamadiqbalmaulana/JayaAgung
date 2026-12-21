"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { WhatsAppIcon } from "@/components/ui/icons";
import { siteConfig } from "@/lib/config";
import { pesanCustom, waUrl } from "@/lib/wa";
import type { RingkasanTerkirim } from "@/actions/publik";

export function TerkirimActions({ r }: { r: RingkasanTerkirim }) {
  const [nama, setNama] = useState<string | undefined>();
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("jl_pemesan") ?? "null");
      if (s?.nama) setNama(s.nama);
      localStorage.setItem("jl_kode_terakhir", r.kode);
    } catch {}
  }, [r.kode]);

  const url = waUrl(
    siteConfig.waNumber,
    pesanCustom({ kode: r.kode, jenis: r.jenis, ukuran: r.ukuran, finishing: r.finishing, jumlahReferensi: r.jumlahReferensi, catatan: r.catatan, nama }),
  );

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-30 space-y-2 border-t border-line bg-cream/95 p-3 pb-safe backdrop-blur md:static md:mt-6 md:space-y-3 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <a href={url} className="btn-wa w-full"><WhatsAppIcon /> Lanjut ke WhatsApp</a>
        <Link href="/" className="btn-ghost w-full">Kembali ke Beranda</Link>
      </div>
      <div className="mt-4 flex items-center justify-center gap-4 text-sm">
        <CopyButton teks={r.kode} label="Salin kode" className="inline-flex h-11 items-center gap-1.5 font-semibold text-brand-dark underline" />
        <Link href={`/lacak?kode=${r.kode}`} className="inline-flex h-11 items-center font-semibold text-brand-dark underline">Pantau pesanan</Link>
      </div>
      <p className="mt-1 text-center text-xs text-muted">Tidak terbuka? Salin kodemu: {r.kode}</p>
    </>
  );
}
