"use client";

import { useRouter } from "next/navigation";
import { AlertCircle, ClipboardPaste, Loader2 } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { normalisasiKode, KODE_REGEX, PESAN_KODE } from "@/lib/validasi/kode";

export function LacakForm({ awal, pesanServer }: { awal: string; pesanServer?: string }) {
  const router = useRouter();
  const [kode, setKode] = useState(awal);
  const [galat, setGalat] = useState(pesanServer ?? "");
  const [terakhir, setTerakhir] = useState("");
  const [menunggu, mulai] = useTransition();

  useEffect(() => { setGalat(pesanServer ?? ""); }, [pesanServer]);
  useEffect(() => {
    try { setTerakhir(localStorage.getItem("jl_kode_terakhir") ?? ""); } catch {}
  }, []);

  function cari(k: string) {
    const n = normalisasiKode(k);
    if (!KODE_REGEX.test(n)) { setGalat(PESAN_KODE); document.getElementById("lk-kode")?.focus(); return; }
    setGalat("");
    setKode(n);
    mulai(() => router.push(`/lacak?kode=${n}`));
  }

  async function tempel() {
    try { setKode(normalisasiKode(await navigator.clipboard.readText())); } catch {}
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); cari(kode); }} noValidate className="space-y-4">
      <div>
        <label htmlFor="lk-kode" className="label">Kode pesanan</label>
        <div className="relative">
          <input
            id="lk-kode" className="input pr-14 uppercase" value={kode} onChange={(e) => setKode(e.target.value)}
            placeholder="JL-2611-018" autoCapitalize="characters" autoCorrect="off" spellCheck={false}
            enterKeyHint="search" aria-invalid={!!galat} aria-describedby={galat ? "lk-err" : undefined}
          />
          <button type="button" onClick={tempel} aria-label="Tempel kode" className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted hover:text-brand">
            <ClipboardPaste className="h-5 w-5" />
          </button>
        </div>
        {galat && <p id="lk-err" className="err" role="alert"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />{galat}</p>}
      </div>
      {terakhir && terakhir !== normalisasiKode(awal) && (
        <button type="button" onClick={() => cari(terakhir)} className="chip">Pesanan terakhir: {terakhir}</button>
      )}
      <button type="submit" disabled={menunggu} className="btn-brand w-full">
        {menunggu ? <><Loader2 className="h-4 w-4 animate-spin" /> Mencari…</> : "Lacak Pesanan"}
      </button>
    </form>
  );
}

export function SimpanKodeTerakhir({ kode }: { kode: string }) {
  useEffect(() => { try { localStorage.setItem("jl_kode_terakhir", kode); } catch {} }, [kode]);
  return null;
}
