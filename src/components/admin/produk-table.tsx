"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { hapusProduk, ubahTampil } from "@/actions/admin";
import { Sheet } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import type { Kategori, Produk } from "@/lib/types";

function Foto({ p }: { p: Produk }) {
  return (
    <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-tile">
      {p.gambar[0] && <Image src={p.gambar[0]} alt="" fill sizes="48px" className="object-cover" />}
    </span>
  );
}

export function ProdukTable({ produk, kategori }: { produk: Produk[]; kategori: Pick<Kategori, "id" | "nama" | "slug">[] }) {
  const router = useRouter();
  const { show } = useToast();
  const [q, setQ] = useState("");
  const [kat, setKat] = useState("");
  const [aktif, setAktif] = useState<Record<string, boolean>>(() => Object.fromEntries(produk.map((p) => [p.id, p.aktif])));
  const [hapus, setHapus] = useState<Produk | null>(null);
  const [galat, setGalat] = useState("");

  const daftar = useMemo(() => {
    const s = q.trim().toLowerCase();
    return produk.filter((p) => (!kat || p.kategori.slug === kat) && (!s || p.nama.toLowerCase().includes(s) || p.kode.toLowerCase().includes(s)));
  }, [produk, q, kat]);

  async function toggle(p: Produk, v: boolean) {
    setAktif((a) => ({ ...a, [p.id]: v }));
    const r = await ubahTampil({ id: p.id, aktif: v });
    if (!r.ok) { setAktif((a) => ({ ...a, [p.id]: !v })); show("Gagal menyimpan. Coba lagi."); }
  }

  async function konfirmasiHapus() {
    if (!hapus) return;
    const r = await hapusProduk(hapus.id);
    if (!r.ok) { setGalat(r.galat.pesan); return; }
    show("Produk dihapus");
    setHapus(null); setGalat("");
    router.refresh();
  }

  return (
    <div>
      <div className="relative lg:max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input type="search" className="input pl-12" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Cari nama atau kode…" aria-label="Cari produk" />
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
        <button type="button" onClick={() => setKat("")} className={`chip ${!kat ? "chip-on" : ""}`}>Semua</button>
        {kategori.map((k) => (
          <button key={k.id} type="button" onClick={() => setKat(k.slug)} className={`chip ${kat === k.slug ? "chip-on" : ""}`}>{k.nama}</button>
        ))}
      </div>

      {daftar.length === 0 && <p className="mt-8 text-center text-muted">Tidak ada produk yang cocok.</p>}

      <ul className="mt-4 space-y-2.5 lg:hidden">
        {daftar.map((p) => (
          <li key={p.id} className="card flex items-center gap-3 p-3">
            <Foto p={p} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold">{p.nama}</p>
              <p className="truncate text-[13px] text-muted">{p.kode} · {p.kategori.nama}</p>
            </div>
            <Switch checked={aktif[p.id]} onChange={(v) => toggle(p, v)} label={`Tampilkan ${p.nama}`} />
            <Link href={`/admin/produk/${p.id}`} aria-label={`Ubah ${p.nama}`} className="ml-1 flex h-11 w-11 items-center justify-center rounded-full text-brand hover:bg-tile">
              <Pencil className="h-5 w-5" />
            </Link>
          </li>
        ))}
      </ul>

      <div className="card mt-5 hidden overflow-hidden lg:block">
        <table className="w-full text-left text-[15px]">
          <thead>
            <tr className="border-b border-line text-xs font-semibold uppercase tracking-wide text-muted">
              <th className="px-5 py-3">Produk</th><th className="px-3 py-3">Kode</th><th className="px-3 py-3">Kategori</th>
              <th className="px-3 py-3">Tampil</th><th className="px-5 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {daftar.map((p) => (
              <tr key={p.id} className="h-[64px]">
                <td className="px-5"><span className="flex items-center gap-3"><Foto p={p} /><span className="font-semibold">{p.nama}</span></span></td>
                <td className="px-3 text-muted">{p.kode}</td>
                <td className="px-3 text-muted">{p.kategori.nama}</td>
                <td className="px-3"><Switch checked={aktif[p.id]} onChange={(v) => toggle(p, v)} label={`Tampilkan ${p.nama}`} /></td>
                <td className="px-5">
                  <span className="flex justify-end gap-1">
                    <Link href={`/admin/produk/${p.id}`} aria-label={`Ubah ${p.nama}`} className="flex h-11 w-11 items-center justify-center rounded-full text-brand hover:bg-tile"><Pencil className="h-5 w-5" /></Link>
                    <button type="button" aria-label={`Hapus ${p.nama}`} onClick={() => { setGalat(""); setHapus(p); }} className="flex h-11 w-11 items-center justify-center rounded-full text-danger hover:bg-tile"><Trash2 className="h-5 w-5" /></button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Sheet open={!!hapus} onClose={() => setHapus(null)} title="Hapus produk?">
        <p className="text-muted">{hapus?.nama} ({hapus?.kode}) akan dihapus permanen. Produk yang pernah dipesan tidak dapat dihapus.</p>
        {galat && <p className="err" role="alert">{galat}</p>}
        <div className="mt-5 flex gap-3">
          <button className="btn-ghost flex-1" onClick={() => setHapus(null)}>Batal</button>
          <button className="btn-danger flex-1" onClick={konfirmasiHapus}>Hapus</button>
        </div>
      </Sheet>
    </div>
  );
}
