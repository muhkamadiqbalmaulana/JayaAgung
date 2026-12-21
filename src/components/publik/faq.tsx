"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

export function Faq({ items }: { items: { t: string; j: string }[] }) {
  const [buka, setBuka] = useState<number | null>(null);
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
      {items.map((f, i) => {
        const on = buka === i;
        return (
          <li key={f.t}>
            <h3>
              <button
                type="button" aria-expanded={on} aria-controls={`faq-${i}`}
                onClick={() => setBuka(on ? null : i)}
                className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left text-[15px] font-semibold"
              >
                {f.t}
                <ChevronDown className={`h-5 w-5 shrink-0 text-muted transition-transform ${on ? "rotate-180" : ""}`} />
              </button>
            </h3>
            <div id={`faq-${i}`} role="region" hidden={!on} className="px-4 pb-4 text-[15px] leading-relaxed text-muted">
              {f.j}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
