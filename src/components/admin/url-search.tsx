"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function UrlSearch({ placeholder, awal }: { placeholder: string; awal: string }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [v, setV] = useState(awal);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => {
      const p = new URLSearchParams(sp.toString());
      p.delete("hal");
      if (v.trim()) p.set("q", v.trim()); else p.delete("q");
      router.replace(`/admin/pesanan${p.toString() ? `?${p}` : ""}`, { scroll: false });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v]);
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input type="search" className="input pl-12" value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </div>
  );
}
