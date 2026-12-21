"use client";

import { Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function CatalogSearch({ awal, fokus }: { awal: string; fokus?: boolean }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [v, setV] = useState(awal);
  const first = useRef(true);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (fokus) ref.current?.focus();
  }, [fokus]);

  // Debounce 300 ms, tersimpan di URL (?q=)
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => {
      const p = new URLSearchParams(sp.toString());
      p.delete("hal");
      p.delete("cari");
      if (v.trim()) p.set("q", v.trim()); else p.delete("q");
      const s = p.toString();
      router.replace(s ? `/katalog?${s}` : "/katalog", { scroll: false });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v]);

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        ref={ref} type="search" value={v} onChange={(e) => setV(e.target.value)}
        placeholder="Cari kursi, meja, lemari…" aria-label="Cari produk" enterKeyHint="search"
        className="input pl-12 pr-12"
      />
      {v && (
        <button type="button" aria-label="Hapus pencarian" onClick={() => setV("")}
          className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted">
          <X className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
