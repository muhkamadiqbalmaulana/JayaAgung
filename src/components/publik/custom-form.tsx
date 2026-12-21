"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ChevronDown, ImagePlus, Loader2, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buatPermintaanCustom, mintaUploadReferensi } from "@/actions/publik";
import { Field } from "@/components/ui/field";
import { WhatsAppIcon } from "@/components/ui/icons";
import { finishingLabel, jenisFurniture, SEMUA_FINISHING } from "@/lib/config";
import { formatNoInput } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { pesananCustomSchema } from "@/lib/validasi/pesanan";
import type { Finishing } from "@/lib/types";

type Metode = "sendiri" | "survei";
interface Nilai {
  nama: string; no: string; jenis: string; metode: Metode; p: string; l: string; t: string; alamat: string;
  finishing: Finishing | ""; catatan: string;
}
export interface AwalCustom { jenis?: string; finishing?: Finishing }

const KUNCI_SS = "jl_custom_draf";
const KOSONG: Nilai = { nama: "", no: "", jenis: "", metode: "sendiri", p: "", l: "", t: "", alamat: "", finishing: "", catatan: "" };

const OPSI_UKUR: { k: Metode; judul: string; sub: string }[] = [
  { k: "survei", judul: "Tukang datang ke rumah", sub: "Kami survei dan mengukur langsung di lokasimu. Jadwal disepakati lewat WhatsApp." },
  { k: "sendiri", judul: "Isi ukuran sendiri", sub: "Masukkan panjang, lebar, dan tinggi dalam cm." },
];

async function kompres(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const skala = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * skala);
    c.height = Math.round(bmp.height * skala);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
    return blob ?? file;
  } catch {
    return file;
  }
}

export function CustomForm({ awal }: { awal: AwalCustom }) {
  const router = useRouter();
  const [v, setV] = useState<Nilai>({ ...KOSONG, jenis: awal.jenis ?? "", finishing: awal.finishing ?? "" });
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [ringkas, setRingkas] = useState("");
  const [website, setWebsite] = useState("");
  const [berkas, setBerkas] = useState<{ blob: Blob; nama: string; ukuran: number; pratinjau: string } | null>(null);
  const [path, setPath] = useState<string | null>(null);
  const [unggah, setUnggah] = useState<"idle" | "proses" | "gagal">("idle");
  const [galatBerkas, setGalatBerkas] = useState("");
  const [proses, setProses] = useState(false);
  const [galatUmum, setGalatUmum] = useState("");
  const kunci = useRef("");
  const inputFile = useRef<HTMLInputElement>(null);

  // Pulihkan isian dari sessionStorage (CUS-09)
  useEffect(() => {
    kunci.current = crypto.randomUUID();
    try {
      const s = sessionStorage.getItem(KUNCI_SS);
      if (s) {
        const d = JSON.parse(s) as Nilai;
        setV((a) => ({ ...a, ...d, jenis: awal.jenis ?? d.jenis, finishing: (awal.finishing ?? d.finishing) as Nilai["finishing"] }));
      } else {
        const p = JSON.parse(localStorage.getItem("jl_pemesan") ?? "null");
        if (p) setV((a) => ({ ...a, nama: p.nama ?? "", no: p.no ?? "" }));
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try { sessionStorage.setItem(KUNCI_SS, JSON.stringify(v)); } catch {}
  }, [v]);

  // Mengubah isian sekaligus menghapus pesan galat milik kolom itu (agar tidak "menempel" setelah diperbaiki)
  const set = <K extends keyof Nilai>(k: K, val: Nilai[K]) => {
    setV((a) => ({ ...a, [k]: val }));
    setGalat((g) => (g[k] ? Object.fromEntries(Object.entries(g).filter(([x]) => x !== k)) : g));
  };

  function pilihMetode(m: Metode) {
    set("metode", m);
    setGalat((g) => Object.fromEntries(Object.entries(g).filter(([x]) => !["p", "l", "t", "alamat"].includes(x))));
  }

  async function pilihBerkas(f: File | undefined) {
    setGalatBerkas("");
    if (!f) return;
    if (!["image/jpeg", "image/png"].includes(f.type)) {
      setGalatBerkas("Gambar harus JPG atau PNG, maksimal 5 MB");
      return;
    }
    const blob = await kompres(f);
    if (blob.size > 5 * 1024 * 1024) {
      setGalatBerkas("Gambar harus JPG atau PNG, maksimal 5 MB");
      return;
    }
    if (berkas) URL.revokeObjectURL(berkas.pratinjau);
    setBerkas({ blob, nama: f.name, ukuran: blob.size, pratinjau: URL.createObjectURL(blob) });
    setPath(null);
    setUnggah("idle");
  }

  function hapusBerkas() {
    if (berkas) URL.revokeObjectURL(berkas.pratinjau);
    setBerkas(null); setPath(null); setUnggah("idle"); setGalatBerkas("");
    if (inputFile.current) inputFile.current.value = "";
  }

  async function unggahReferensi(): Promise<string | null> {
    if (!berkas) return null;
    if (path) return path;
    setUnggah("proses");
    try {
      const tipe = berkas.blob.type === "image/png" ? "image/png" : "image/jpeg";
      const m = await mintaUploadReferensi({ tipe, ukuran: berkas.blob.size });
      if (!m.ok) { setGalatBerkas(m.galat.pesan); setUnggah("gagal"); return null; }
      const { error } = await createClient().storage
        .from("referensi").uploadToSignedUrl(m.data.path, m.data.tokenUnggah, berkas.blob, { contentType: tipe });
      if (error) { setGalatBerkas("Gambar gagal diunggah."); setUnggah("gagal"); return null; }
      setPath(m.data.path); setUnggah("idle");
      return m.data.path;
    } catch {
      setGalatBerkas("Gambar gagal diunggah."); setUnggah("gagal");
      return null;
    }
  }

  async function kirim(e: React.FormEvent, tanpaGambar = false) {
    e.preventDefault();
    if (proses) return;
    setGalatUmum("");
    const hasil = pesananCustomSchema.safeParse({
      nama: v.nama, noWhatsapp: v.no, jenis: v.jenis, metodeUkur: v.metode, panjang: v.p, lebar: v.l, tinggi: v.t,
      alamatSurvei: v.alamat, finishing: v.finishing, catatan: v.catatan, kunciIdempoten: kunci.current || crypto.randomUUID(),
    });
    if (!hasil.success) {
      const g: Record<string, string> = {};
      for (const i of hasil.error.issues) {
        const k = String(i.path[0]);
        const peta: Record<string, string> = { noWhatsapp: "no", panjang: "p", lebar: "l", tinggi: "t", alamatSurvei: "alamat" };
        g[peta[k] ?? k] ??= i.message;
      }
      setGalat(g);
      const n = Object.keys(g).length;
      setRingkas(`Ada ${n} isian yang perlu diperbaiki`);
      const urut = ["nama", "no", "jenis", "p", "l", "t", "alamat", "finishing", "catatan"];
      const pertama = urut.find((k) => g[k]);
      setTimeout(() => {
        const el = document.getElementById(`cf-${pertama}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        el?.focus({ preventScroll: true });
      }, 30);
      return;
    }
    setGalat({}); setRingkas("");

    setProses(true);
    let ref: string | null = null;
    if (berkas && !tanpaGambar) {
      ref = await unggahReferensi();
      if (!ref) { setProses(false); return; }
    }
    try {
      const r = await buatPermintaanCustom({
        nama: v.nama, noWhatsapp: v.no, jenis: v.jenis, metodeUkur: v.metode, panjang: v.p, lebar: v.l, tinggi: v.t,
        alamatSurvei: v.alamat || undefined, finishing: v.finishing, catatan: v.catatan || undefined, referensiPath: ref ?? undefined,
        kunciIdempoten: kunci.current, website,
      });
      if (!r.ok) {
        setGalatUmum(r.galat.pesan);
        if (r.galat.kolom === "referensi") setGalatBerkas(r.galat.pesan);
        setProses(false);
        return;
      }
      try {
        localStorage.setItem("jl_pemesan", JSON.stringify({ nama: v.nama, no: v.no }));
        localStorage.setItem("jl_kode_terakhir", r.data.kode);
        sessionStorage.removeItem(KUNCI_SS);
      } catch {}
      router.push(`/custom/terkirim/${r.data.kode}`);
    } catch {
      setGalatUmum("Tidak ada koneksi. Isianmu aman.");
      setProses(false);
    }
  }

  const err = (k: string) => (galat[k] ? { "aria-invalid": true as const, "aria-describedby": `cf-${k}-err` } : {});

  return (
    <form onSubmit={kirim} noValidate className="pb-28 md:pb-0">
      <p role="status" className="sr-only">{ringkas}</p>
      <div className="grid gap-x-10 gap-y-5 md:grid-cols-2">
        {/* Kiri: identitas dan ukuran */}
        <div className="space-y-5">
          <Field id="cf-nama" label="Nama" error={galat.nama}>
            <input id="cf-nama" className="input" value={v.nama} onChange={(e) => set("nama", e.target.value)} placeholder="Nama lengkap"
              autoComplete="name" autoCapitalize="words" enterKeyHint="next" {...err("nama")} />
          </Field>
          <Field id="cf-no" label="Nomor WhatsApp" error={galat.no}>
            <input id="cf-no" className="input" value={v.no} onChange={(e) => set("no", formatNoInput(e.target.value))} placeholder="08xx xxxx xxxx"
              type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" {...err("no")} />
          </Field>
          <Field id="cf-jenis" label="Jenis furniture" error={galat.jenis}>
            <div className="relative">
              <select id="cf-jenis" className="input appearance-none pr-11"
                value={v.jenis} onChange={(e) => set("jenis", e.target.value)} {...err("jenis")}>
                <option value="">Pilih jenis</option>
                {jenisFurniture.map((j) => <option key={j} value={j}>{j}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            </div>
          </Field>
          <fieldset>
            <legend className="label">Ukuran</legend>
            <div className="grid gap-2.5" role="radiogroup" aria-label="Cara menentukan ukuran">
              {OPSI_UKUR.map(({ k, judul, sub }) => {
                const on = v.metode === k;
                return (
                  <button
                    key={k} type="button" role="radio" aria-checked={on} onClick={() => pilihMetode(k)}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${on ? "border-brand bg-tile" : "border-line bg-white hover:bg-tile/50"}`}
                  >
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${on ? "border-brand" : "border-line"}`} aria-hidden="true">
                      {on && <span className="h-2.5 w-2.5 rounded-full bg-brand" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold">{judul}</span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-muted">{sub}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {v.metode === "sendiri" ? (
              <div className="mt-4">
                <div className="grid grid-cols-3 gap-3 max-[340px]:grid-cols-1">
                  {([["p", "Panjang"], ["l", "Lebar"], ["t", "Tinggi"]] as const).map(([k, lbl]) => (
                    <div key={k}>
                      <label htmlFor={`cf-${k}`} className="mb-1 block text-xs font-medium text-muted">{lbl}</label>
                      <div className="relative">
                        <input id={`cf-${k}`} className="input pr-10" value={v[k]} onChange={(e) => set(k, e.target.value)} inputMode="decimal"
                          enterKeyHint="next" placeholder="0" {...err(k)} />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">cm</span>
                      </div>
                    </div>
                  ))}
                </div>
                {(galat.p || galat.l || galat.t) && (
                  <p id="cf-p-err" className="err" role="alert"><AlertCircle className="h-4 w-4" aria-hidden="true" />{galat.p || galat.l || galat.t}</p>
                )}
              </div>
            ) : (
              <div className="mt-4">
                <Field id="cf-alamat" label="Alamat lokasi survei" error={galat.alamat}>
                  <textarea id="cf-alamat" className="input" rows={3} value={v.alamat} onChange={(e) => set("alamat", e.target.value)}
                    placeholder="Jalan, kecamatan, kota" maxLength={220} autoComplete="street-address" {...err("alamat")} />
                </Field>
              </div>
            )}
          </fieldset>
          <fieldset>
            <legend className="label">Finishing</legend>
            <div className="flex flex-wrap gap-2" role="radiogroup">
              {SEMUA_FINISHING.map((f, i) => (
                <button key={f} id={i === 0 ? "cf-finishing" : undefined} type="button" role="radio" aria-checked={v.finishing === f}
                  onClick={() => set("finishing", f)} className={`chip ${v.finishing === f ? "chip-on" : ""}`}>
                  {finishingLabel[f]}
                </button>
              ))}
            </div>
            {galat.finishing && <p id="cf-finishing-err" className="err" role="alert"><AlertCircle className="h-4 w-4" aria-hidden="true" />{galat.finishing}</p>}
          </fieldset>
        </div>

        {/* Kanan: unggah, catatan */}
        <div className="space-y-5">
          <div>
            <span className="label">Gambar referensi <span className="font-normal text-muted">(opsional)</span></span>
            <input ref={inputFile} type="file" accept="image/jpeg,image/png" className="sr-only" id="cf-file" onChange={(e) => pilihBerkas(e.target.files?.[0])} />
            {!berkas ? (
              <label htmlFor="cf-file" className="flex min-h-[104px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-line bg-white px-4 py-5 text-center text-[15px] text-muted transition hover:bg-tile">
                <ImagePlus className="h-6 w-6 text-brand" aria-hidden="true" />
                <span><span className="md:hidden">Unggah gambar referensi</span><span className="hidden md:inline">Tarik gambar ke sini</span> · JPG/PNG, maks. 5 MB</span>
              </label>
            ) : (
              <div className="rounded-xl border border-line bg-white p-3">
                <div className="flex items-center gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-tile">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={berkas.pratinjau} alt="Pratinjau gambar referensi" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-medium">{berkas.nama}</p>
                    <p className="text-muted">{(berkas.ukuran / 1024).toFixed(0)} KB</p>
                  </div>
                  <button type="button" onClick={hapusBerkas} aria-label="Hapus gambar" className="flex h-11 w-11 items-center justify-center rounded-full text-danger hover:bg-tile">
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
                {unggah === "proses" && (
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-tile" role="progressbar" aria-label="Mengunggah gambar">
                    <div className="h-full w-1/3 animate-pulse rounded-full bg-brand" />
                  </div>
                )}
              </div>
            )}
            {galatBerkas && (
              <p className="err" role="alert">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />{galatBerkas}
                {unggah === "gagal" && (
                  <button type="button" onClick={() => unggahReferensi()} className="ml-2 inline-flex items-center gap-1 font-semibold underline">
                    <RotateCcw className="h-3.5 w-3.5" /> Coba lagi
                  </button>
                )}
              </p>
            )}
          </div>

          <Field id="cf-catatan" label="Catatan tambahan" error={galat.catatan}>
            <textarea id="cf-catatan" className="input" rows={4} value={v.catatan} onChange={(e) => set("catatan", e.target.value)}
              placeholder="Model, warna, kebutuhan khusus" enterKeyHint="done" maxLength={520} {...err("catatan")} />
            {v.catatan.length > 400 && <p className="mt-1 text-right text-xs text-muted">{v.catatan.length}/500</p>}
          </Field>

          <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
            <label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
          </div>

          <p className="text-[13px] text-muted">
            Dengan mengirim, kamu setuju datamu dipakai untuk memproses pesanan. Lihat{" "}
            <Link href="/kebijakan-privasi" className="font-medium text-brand underline">Kebijakan Privasi</Link>.
          </p>
          {galatUmum && <p className="err" role="alert"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />{galatUmum}</p>}

          {/* Tombol kirim: menempel di bawah pada mobile */}
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-cream/95 p-3 pb-safe backdrop-blur [@media(max-height:500px)]:static [@media(max-height:500px)]:border-0 md:static md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
            <button type="submit" disabled={proses} className="btn-wa w-full">
              {proses
                ? <><Loader2 className="h-4 w-4 animate-spin" /> Menyimpan…</>
                : <><WhatsAppIcon /> Kirim &amp; Lanjut ke WhatsApp</>}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}