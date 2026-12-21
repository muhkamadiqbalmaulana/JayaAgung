"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { hapusKategori, simpanKategori } from "@/actions/admin";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";

interface Item { id: string; nama: string; slug: string; gambar: string | null; jumlah: number }

export function KategoriManager({ items }: { items: Item[] }) {
  const router = useRouter();
  const sp = useSearchParams();
  const { show } = useToast();
  const [edit, setEdit] = useState<Item | null>(null);
  const [nama, setNama] = useState("");
  const [galat, setGalat] = useState("");
  const [hapus, setHapus] = useState<Item | null>(null);
  const [galatHapus, setGalatHapus] = useState("");
  const [proses, setProses] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => { if (sp.get("baru") === "1") ref.current?.focus(); }, [sp]);

  const totalDesain = items.reduce((a, k) => a + k.jumlah, 0);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (proses) return;
    setProses(true); setGalat("");
    const r = await simpanKategori({ id: edit?.id, nama });
    setProses(false);
    if (!r.ok) { setGalat(r.galat.pesan); return; }
    show(edit ? "Kategori diperbarui" : "Kategori ditambahkan");
    setEdit(null); setNama("");
    router.refresh();
  }

  async function konfirmasiHapus() {
    if (!hapus) return;
    const r = await hapusKategori(hapus.id);
    if (!r.ok) { setGalatHapus(r.galat.pesan); return; }
    show("Kategori dihapus");
    setHapus(null); setGalatHapus("");
    router.refresh();
  }

  return (
    <div>
      <h1 className="hidden text-[30px] font-bold lg:block">Kategori</h1>
      <p className="text-[14px] text-muted lg:mt-1">{items.length} kategori · {totalDesain} desain</p>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_340px]">
        <ul className="card divide-y divide-line">
          {items.map((k) => (
            <li key={k.id} className="flex items-center gap-3 p-3 lg:px-5">
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-tile">
                {k.gambar && <Image src={k.gambar} alt="" fill sizes="48px" className="object-cover" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold">{k.nama}</p>
                <p className="text-[13px] text-muted">{k.jumlah} desain</p>
              </div>
              <button type="button" aria-label={`Ubah ${k.nama}`} onClick={() => { setEdit(k); setNama(k.nama); setGalat(""); ref.current?.focus(); }}
                className="flex h-11 w-11 items-center justify-center rounded-full text-brand hover:bg-tile"><Pencil className="h-5 w-5" /></button>
              <button type="button" aria-label={`Hapus ${k.nama}`} onClick={() => { setHapus(k); setGalatHapus(""); }}
                className="flex h-11 w-11 items-center justify-center rounded-full text-danger hover:bg-tile"><Trash2 className="h-5 w-5" /></button>
            </li>
          ))}
          {items.length === 0 && <li className="p-8 text-center text-muted">Belum ada kategori.</li>}
        </ul>

        <form onSubmit={simpan} className="card space-y-4 self-start p-5" noValidate>
          <h2 className="text-[17px] font-bold">{edit ? "Ubah kategori" : "Tambah kategori"}</h2>
          <div>
            <label htmlFor="nama-kategori" className="label">Nama kategori</label>
            <input id="nama-kategori" ref={ref} className="input" value={nama} onChange={(e) => setNama(e.target.value)} aria-invalid={!!galat} placeholder="Contoh: Pintu" />
            {galat && <p className="err" role="alert">{galat}</p>}
          </div>
          <div className="flex gap-3">
            {edit && <button type="button" className="btn-ghost flex-1" onClick={() => { setEdit(null); setNama(""); setGalat(""); }}>Batal</button>}
            <button type="submit" disabled={proses} className="btn-brand flex-1">Simpan Kategori</button>
          </div>
        </form>
      </div>

      <Sheet open={!!hapus} onClose={() => setHapus(null)} title="Hapus kategori?">
        <p className="text-muted">Kategori “{hapus?.nama}” akan dihapus.</p>
        {galatHapus && <p className="err" role="alert">{galatHapus}</p>}
        <div className="mt-5 flex gap-3">
          <button className="btn-ghost flex-1" onClick={() => setHapus(null)}>Batal</button>
          <button className="btn-danger flex-1" onClick={konfirmasiHapus}>Hapus</button>
        </div>
      </Sheet>
    </div>
  );
}
