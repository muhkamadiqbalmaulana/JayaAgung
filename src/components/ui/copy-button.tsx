"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useToast } from "./toast";

export function CopyButton({
  teks, label = "Salin kode", className = "btn-ghost",
}: { teks: string; label?: string; className?: string }) {
  const [ok, setOk] = useState(false);
  const { show } = useToast();
  async function salin() {
    try {
      await navigator.clipboard.writeText(teks);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = teks;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setOk(true);
    show("Kode disalin");
    setTimeout(() => setOk(false), 2000);
  }
  return (
    <button type="button" onClick={salin} className={className}>
      {ok ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {label}
    </button>
  );
}
