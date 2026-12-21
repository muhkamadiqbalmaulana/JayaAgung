"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import { simpanProduk } from "@/actions/admin";
import { Field } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { finishingLabel, prefixKodeKategori, SEMUA_FINISHING } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import { produkSchema } from "@/lib/validasi/produk";
import type { Finishing, Kategori, Produk } from "@/lib/types";

export function ProdukForm({
  produk, kategori, nomorTerbesar,
}: { produk?: Produk; kategori: Pick<Kategori, "id" | "nama" | "slug">[]; nomorTerbesar: number }) {
  const router = useRouter();
  const { show } = useToast();
  const baru = !produk;
  const saran = (slug?: string) => `${prefixKodeKategori[slug ?? ""] ?? "PJ"}-${String(nomorTerbesar + 1).padStart(3, "0")}`;

  const [nama, setNama] = useState(produk?.nama ?? "");
  const [kode, setKode] = useState(produk?.kode ?? "");
  const [kodeSentuh, setKodeSentuh] = useState(!baru);
  const [kat, setKat] = useState(produk?.kategori.id ?? "");
  const [desk, setDesk] = useState(produk?.deskripsi ?? "");
  const [uk, setUk] = useState({ p: String(produk?.ukuran?.p ?? ""), l: String(produk?.ukuran?.l ?? ""), t: String(produk?.ukuran?.t ?? "") });
  const [fin, setFin] = useState<Finishing[]>(produk?.finishing ?? ["natural", "teak_oil", "pelitur"]);
  const [aktif, setAktif] = useState(produk?.aktif ?? true);
  const [terlaris, setTerlaris] = useState(produk?.terlaris ?? false);
  const [unggulan, setUnggulan] = useState(produk?.unggulan ?? false);
  const [foto, setFoto] = useState<string[]>(produk?.gambar ?? []);
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [galatFoto, setGalatFoto] = useState("");
  const [unggah, setUnggah] = useState(false);
  const [proses, setProses] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  function pilihKategori(id: string) {
    setKat(id);
    if (!kodeSentuh) setKode(saran(kategori.find((k) => k.id === id)?.slug));
  }

  async function tambahFoto(files: FileList | null) {
    if (!files?.length) return;
    setGalatFoto(""); setUnggah(true);
    const sb = createClient();
    const baruUrl: string[] = [];
    for (const f of Array.from(files)) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type) || f.size > 5 * 1024 * 1024) {
        setGalatFoto("Foto harus JPG, PNG, atau WebP, maksimal 5 MB per berkas.");
        continue;
      }
      const ext = f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from("produk").upload(path, f, { contentType: f.type });
      if (error) { setGalatFoto("Foto gagal diunggah. Coba lagi."); continue; }
      baruUrl.push(sb.storage.from("produk").getPublicUrl(path).data.publicUrl);
    }
    setFoto((a) => [...a, ...baruUrl].slice(0, 10));
    setUnggah(false);
    if (file.current) file.current.value = "";
  }

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (proses) return;
    const data = {
      id: produk?.id, nama, kode, kategoriId: kat, deskripsi: desk,
      ukuranP: uk.p, ukuranL: uk.l, ukuranT: uk.t, finishing: fin, aktif, terlaris, unggulan, foto,
    };
    const v = produkSchema.safeParse(data);
    if (!v.success) {
      const g: Record<string, string> = {};
      for (const i of v.error.issues) g[String(i.path[0])] ??= i.message;
      setGalat(g);
      return;
    }
    setGalat({}); setProses(true);
    const r = await simpanProduk(data);
    setProses(false);
    if (!r.ok) { setGalat({ [r.galat.kolom || "umum"]: r.galat.pesan }); return; }
    show(baru ? "Produk ditambahkan" : "Produk disimpan");
    router.push("/admin/produk");
    router.refresh();
  }

  const err = (k: string) => (galat[k] ? { "aria-invalid": true as const } : {});

  const kolomFoto = (
    <div>
      <span className="label">Foto produk</span>
      <ul className="grid grid-cols-3 gap-2.5">
        {foto.map((u, i) => (
          <li key={u} className="relative aspect-square overflow-hidden rounded-xl bg-tile">
            <Image src={u} alt={`Foto ${i + 1}`} fill sizes="120px" className="object-cover" />
            {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-brand px-1.5 py-0.5 text-[10px] font-semibold text-white">Utama</span>}
            <button type="button" aria-label={`Hapus foto ${i + 1}`} onClick={() => setFoto((a) => a.filter((_, j) => j !== i))}
              className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white"><X className="h-4 w-4" /></button>
            {i > 0 && (
              <button type="button" onClick={() => setFoto((a) => [a[i], ...a.filter((_, j) => j !== i)])}
                className="absolute inset-x-1 bottom-1 rounded bg-black/55 py-1 text-[11px] font-semibold text-white">Jadikan utama</button>
            )}
          </li>
        ))}
        <li>
          <label className="flex aspect-square cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-line bg-white text-brand hover:bg-tile">
            {unggah ? <Loader2 className="h-6 w-6 animate-spin" /> : <Plus className="h-7 w-7" aria-label="Tambah foto" />}
            <input ref={file} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => tambahFoto(e.target.files)} />
          </label>
        </li>
      </ul>
      {galatFoto && <p className="err" role="alert"><AlertCircle className="h-4 w-4 shrink-0" />{galatFoto}</p>}
      <p className="mt-1.5 text-xs text-muted">JPG/PNG/WebP, maks. 5 MB per berkas. Foto pertama menjadi foto utama.</p>
    </div>
  );

  const sakelar = (
    <div className="space-y-1">
      {[
        { l: "Tampilkan di katalog", v: aktif, s: setAktif },
        { l: "Tandai Terlaris", v: terlaris, s: setTerlaris },
        { l: "Tampilkan di Produk Unggulan", v: unggulan, s: setUnggulan },
      ].map((x) => (
        <div key={x.l} className="flex items-center justify-between rounded-xl border border-line bg-white pl-4 pr-1">
          <span className="text-[15px] font-medium">{x.l}</span>
          <Switch checked={x.v} onChange={x.s} label={x.l} />
        </div>
      ))}
    </div>
  );

  return (
    <form onSubmit={simpan} noValidate className="pb-28 lg:pb-0">
      <div className="mb-6 hidden lg:block">
        <h1 className="text-[30px] font-bold">{baru ? "Tambah Produk" : "Edit Produk"}</h1>
        {!baru && <p className="text-muted">{produk.kode} · {produk.nama}</p>}
      </div>
      {!baru && <p className="mb-4 text-sm text-muted lg:hidden">{produk.kode} · {produk.nama}</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <div className="lg:hidden">{kolomFoto}</div>
          <Field id="pf-nama" label="Nama produk" error={galat.nama}>
            <input id="pf-nama" className="input" value={nama} onChange={(e) => setNama(e.target.value)} {...err("nama")} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field id="pf-kode" label="Kode" error={galat.kode}>
              <input id="pf-kode" className="input uppercase" value={kode} onChange={(e) => { setKode(e.target.value.toUpperCase()); setKodeSentuh(true); }} placeholder="KJ-001" autoCapitalize="characters" {...err("kode")} />
            </Field>
            <Field id="pf-kat" label="Kategori" error={galat.kategoriId}>
              <select id="pf-kat" className="input" value={kat} onChange={(e) => pilihKategori(e.target.value)} {...err("kategoriId")}>
                <option value="">Pilih</option>
                {kategori.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
              </select>
            </Field>
          </div>
          <Field id="pf-desk" label="Deskripsi" error={galat.deskripsi}>
            <textarea id="pf-desk" className="input" rows={4} value={desk} onChange={(e) => setDesk(e.target.value)} />
          </Field>
          <fieldset>
            <legend className="label">Ukuran referensi (cm)</legend>
            <div className="grid grid-cols-3 gap-3">
              {([["p", "Panjang"], ["l", "Lebar"], ["t", "Tinggi"]] as const).map(([k, lbl]) => (
                <div key={k}>
                  <label htmlFor={`pf-${k}`} className="mb-1 block text-xs font-medium text-muted">{lbl}</label>
                  <input id={`pf-${k}`} className="input" inputMode="decimal" value={uk[k]} onChange={(e) => setUk((a) => ({ ...a, [k]: e.target.value }))} placeholder="cm" />
                </div>
              ))}
            </div>
            {galat.ukuranP && <p className="err" role="alert"><AlertCircle className="h-4 w-4 shrink-0" />{galat.ukuranP}</p>}
          </fieldset>
          <fieldset>
            <legend className="label">Finishing tersedia</legend>
            <div className="flex flex-wrap gap-2">
              {SEMUA_FINISHING.map((f) => {
                const on = fin.includes(f);
                return (
                  <button key={f} type="button" aria-pressed={on} onClick={() => setFin((a) => (on ? a.filter((x) => x !== f) : [...a, f]))}
                    className={`chip ${on ? "chip-on" : ""}`}>{finishingLabel[f]}</button>
                );
              })}
            </div>
            {galat.finishing && <p className="err" role="alert"><AlertCircle className="h-4 w-4 shrink-0" />{galat.finishing}</p>}
          </fieldset>
        </div>

        <div className="space-y-5">
          <div className="hidden lg:block">{kolomFoto}</div>
          {sakelar}
        </div>
      </div>

      {galat.umum && <p className="err mt-4" role="alert"><AlertCircle className="h-4 w-4 shrink-0" />{galat.umum}</p>}

      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-line bg-white p-3 pb-safe lg:static lg:mt-8 lg:justify-end lg:border-0 lg:bg-transparent lg:p-0">
        <button type="button" onClick={() => router.back()} className="btn-ghost flex-1 lg:flex-none lg:px-8">Batal</button>
        <button type="submit" disabled={proses || unggah} className="btn-brand flex-[2] lg:flex-none lg:px-10">
          {proses ? <><Loader2 className="h-4 w-4 animate-spin" /> Menyimpan…</> : "Simpan Produk"}
        </button>
      </div>
    </form>
  );
}
