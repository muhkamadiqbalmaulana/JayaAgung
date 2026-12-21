"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { ubahStatus } from "@/actions/admin";
import { useToast } from "@/components/ui/toast";
import { STATUS_URUT, statusLabel } from "@/lib/config";
import type { StatusPesanan } from "@/lib/types";

export function StatusPanel({
  id, status, denganCatatan = false, linkDetail = false,
}: { id: string; status: StatusPesanan; denganCatatan?: boolean; linkDetail?: boolean }) {
  const router = useRouter();
  const { show } = useToast();
  const idx = STATUS_URUT.indexOf(status);
  const berikut = STATUS_URUT[idx + 1] as StatusPesanan | undefined;
  const [pilih, setPilih] = useState<string>(berikut ?? status);
  const [catatan, setCatatan] = useState("");
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState("");
  const kunci = status === "selesai";

  async function simpan() {
    if (proses || kunci || !berikut) return;
    setProses(true); setGalat("");
    const r = await ubahStatus({ id, status: pilih, catatan: catatan.trim() || undefined });
    setProses(false);
    if (!r.ok) { setGalat(r.galat.pesan); router.refresh(); return; }
    show("Status diperbarui");
    setCatatan("");
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div>
        <label htmlFor={`st-${id}`} className="label">Ubah status</label>
        <select id={`st-${id}`} className="input" value={pilih} disabled={kunci || proses} onChange={(e) => setPilih(e.target.value)}>
          {STATUS_URUT.map((s, i) => (
            <option key={s} value={s} disabled={s !== berikut && i !== idx}>
              {statusLabel[s]}{i === idx ? " (saat ini)" : ""}
            </option>
          ))}
        </select>
        {kunci && <p className="mt-1.5 text-xs text-muted">Pesanan selesai terkunci dan tidak dapat diubah.</p>}
      </div>
      {denganCatatan && (
        <div>
          <label htmlFor={`cat-${id}`} className="label">Catatan untuk pelanggan (opsional)</label>
          <textarea id={`cat-${id}`} className="input" rows={3} maxLength={200} value={catatan} disabled={kunci || proses}
            onChange={(e) => setCatatan(e.target.value)} placeholder="Tulis catatan singkat…" enterKeyHint="done" />
          <p className="mt-1.5 text-xs text-muted">
            Terlihat oleh pemegang kode di halaman Lacak. Jangan tulis data pribadi.
            {catatan.length > 160 && <span className="ml-1 font-semibold">{catatan.length}/200</span>}
          </p>
        </div>
      )}
      {galat && <p className="err" role="alert">{galat}</p>}
      <button type="button" onClick={simpan} disabled={kunci || proses || pilih === status} className="btn-brand w-full">
        {proses ? <><Loader2 className="h-4 w-4 animate-spin" /> Menyimpan…</> : "Simpan Status"}
      </button>
      {linkDetail && (
        <Link href={`/admin/pesanan/${id}`} className="block text-center text-sm font-semibold text-brand underline">Lihat detail</Link>
      )}
    </div>
  );
}
