"use client";

import Image from "next/image";
import Link from "next/link";
import { Loader2, Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buatPesananKatalog } from "@/actions/publik";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { WhatsAppIcon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { finishingLabel } from "@/lib/config";
import { formatNoInput, formatUkuran } from "@/lib/format";
import { namaSchema, waSchema } from "@/lib/validasi/pesanan";
import type { Finishing, Produk } from "@/lib/types";

export function ProductDetail({ p }: { p: Produk }) {
  const [foto, setFoto] = useState(0);
  const [finishing, setFinishing] = useState<Finishing>(p.finishing[0] ?? "natural");
  const [jumlah, setJumlah] = useState(1);
  const [buka, setBuka] = useState(false);
  const galeri = useRef<HTMLDivElement>(null);
  const ukuran = p.ukuran ? formatUkuran(p.ukuran.p, p.ukuran.l, p.ukuran.t) : null;

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 md:gap-12">
        {/* ===== Galeri ===== */}
        <div>
          {/* Mobile: geser */}
          <div className="relative md:hidden">
            <div
              ref={galeri}
              onScroll={(e) => setFoto(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
              className="no-scrollbar -mx-4 flex snap-x snap-mandatory overflow-x-auto"
            >
              {p.gambar.map((g, i) => (
                <div key={g + i} className="relative aspect-[5/4] w-full shrink-0 snap-center bg-white">
                  <Image src={g} alt={`${p.nama}, foto ${i + 1}`} fill priority={i === 0} sizes="100vw" className="object-contain p-2" />
                </div>
              ))}
            </div>
            {p.gambar.length > 1 && (
              <div className="absolute bottom-3 right-3 flex gap-1.5 rounded-full bg-black/25 px-2 py-1.5" aria-hidden="true">
                {p.gambar.map((_, i) => (
                  <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === foto ? "bg-white" : "bg-white/50"}`} />
                ))}
              </div>
            )}
          </div>
          {/* Desktop: foto utama + thumbnail */}
          <div className="hidden md:block">
            <div className="relative aspect-[5/4] overflow-hidden rounded-2xl border border-line bg-white">
              {p.gambar[foto] && <Image src={p.gambar[foto]} alt={p.nama} fill priority sizes="560px" className="object-contain p-3" />}
              {p.terlaris && <span className="absolute left-3 top-3 rounded-md bg-gold px-2.5 py-1.5 text-xs font-semibold text-white">Terlaris</span>}
            </div>
            {p.gambar.length > 1 && (
              <ul className="mt-3 flex gap-3">
                {p.gambar.map((g, i) => (
                  <li key={g + i}>
                    <button
                      type="button" onClick={() => setFoto(i)} aria-label={`Lihat foto ${i + 1}`} aria-current={i === foto}
                      className={`relative block h-[72px] w-[90px] overflow-hidden rounded-xl border-2 bg-white ${i === foto ? "border-brand" : "border-transparent"}`}
                    >
                      <Image src={g} alt="" fill sizes="90px" className="object-contain p-1" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* ===== Informasi ===== */}
        <div>
          <p className="text-[14px] text-muted">{p.kode} · {p.kategori.nama}</p>
          <h1 className="mt-1 text-[26px] font-bold leading-tight md:text-[34px]">{p.nama}</h1>
          {p.terlaris && <span className="mt-2 inline-block rounded-md bg-gold px-2 py-1 text-[11px] font-semibold text-white md:hidden">Terlaris</span>}
          {p.deskripsi && <p className="mt-3 text-[16px] leading-relaxed text-ink/90">{p.deskripsi}</p>}

          <dl className="mt-5 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white text-[15px]">
            <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">Material</dt><dd className="font-medium">Kayu jati 100%</dd></div>
            {ukuran && <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">Ukuran referensi</dt><dd className="font-medium">{ukuran}</dd></div>}
            <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">Harga</dt><dd className="font-semibold text-brand">Sesuai permintaan</dd></div>
          </dl>

          <fieldset className="mt-5">
            <legend className="label">Finishing</legend>
            <div className="flex flex-wrap gap-2">
              {p.finishing.map((f) => (
                <button
                  key={f} type="button" aria-pressed={finishing === f} onClick={() => setFinishing(f)}
                  className={`chip ${finishing === f ? "chip-on" : ""}`}
                >
                  {finishingLabel[f]}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-5">
            <span className="label" id="lbl-jumlah">Jumlah</span>
            <div className="flex items-center gap-4" role="group" aria-labelledby="lbl-jumlah">
              <button type="button" aria-label="Kurangi jumlah" disabled={jumlah <= 1} onClick={() => setJumlah((j) => Math.max(1, j - 1))}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white disabled:opacity-40">
                <Minus className="h-4 w-4" />
              </button>
              <output className="w-8 text-center text-[18px] font-semibold" aria-live="polite">{jumlah}</output>
              <button type="button" aria-label="Tambah jumlah" disabled={jumlah >= 99} onClick={() => setJumlah((j) => Math.min(99, j + 1))}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white disabled:opacity-40">
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Bar aksi: menempel di bawah pada mobile */}
          <div className="fixed inset-x-0 bottom-0 z-30 space-y-2 border-t border-line bg-cream/95 p-3 pb-safe backdrop-blur md:static md:z-auto md:mt-7 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
            <button type="button" onClick={() => setBuka(true)} className="btn-wa w-full">
              <WhatsAppIcon /> Pesan Produk via WhatsApp
            </button>
            <Link href={`/custom?produk=${p.slug}&finishing=${finishing}`} className="btn-ghost w-full">
              Pesan dengan Ukuran Custom
            </Link>
          </div>
        </div>
      </div>

      <SheetPemesan open={buka} onClose={() => setBuka(false)} p={p} finishing={finishing} jumlah={jumlah} />
    </>
  );
}

/* ---------------- Sheet Data Pemesan (ORD-01..07) ---------------- */
function SheetPemesan({
  open, onClose, p, finishing, jumlah,
}: { open: boolean; onClose: () => void; p: Produk; finishing: Finishing; jumlah: number }) {
  const [nama, setNama] = useState("");
  const [no, setNo] = useState("");
  const [website, setWebsite] = useState("");
  const [galat, setGalat] = useState<{ nama?: string; no?: string; umum?: string }>({});
  const [proses, setProses] = useState(false);
  const [hasil, setHasil] = useState<{ kode: string; url: string } | null>(null);
  const kunci = useRef<string>("");

  useEffect(() => {
    if (!open) return;
    kunci.current = crypto.randomUUID();
    setHasil(null);
    setGalat({});
    try {
      const s = JSON.parse(localStorage.getItem("jl_pemesan") ?? "null");
      if (s) { setNama((n) => n || s.nama || ""); setNo((n) => n || s.no || ""); }
    } catch {}
  }, [open]);

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (proses) return;
    const g: typeof galat = {};
    const n = namaSchema.safeParse(nama);
    const w = waSchema.safeParse(no);
    if (!n.success) g.nama = n.error.issues[0].message;
    if (!w.success) g.no = w.error.issues[0].message;
    setGalat(g);
    if (g.nama || g.no) return;

    setProses(true);
    try {
      const r = await buatPesananKatalog({
        produkId: p.id, finishing, jumlah, nama, noWhatsapp: no, kunciIdempoten: kunci.current, website,
      });
      if (!r.ok) {
        setGalat({ umum: r.galat.pesan });
        setProses(false);
        return;
      }
      try {
        localStorage.setItem("jl_pemesan", JSON.stringify({ nama, no }));
        localStorage.setItem("jl_kode_terakhir", r.data.kode);
      } catch {}
      setHasil({ kode: r.data.kode, url: r.data.urlWhatsapp });
      setProses(false);
      window.location.assign(r.data.urlWhatsapp); // navigasi langsung (aman di Safari iOS)
    } catch {
      setGalat({ umum: "Tidak ada koneksi. Isianmu aman, coba lagi." });
      setProses(false);
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title={hasil ? "Pesananmu tersimpan" : "Data Pemesan"}>
      {hasil ? (
        <div className="space-y-4">
          <p className="text-muted">Lanjutkan ke WhatsApp agar pemilik bisa memberi estimasi harga dan waktu pengerjaan.</p>
          <div className="rounded-xl bg-tile p-4 text-center">
            <p className="text-xs text-muted">Kode pesanan</p>
            <p className="mt-1 text-2xl font-bold tracking-wide">{hasil.kode}</p>
          </div>
          <a href={hasil.url} className="btn-wa w-full"><WhatsAppIcon /> Buka WhatsApp</a>
          <div className="flex gap-3">
            <CopyButton teks={hasil.kode} className="btn-ghost flex-1" />
            <Link href={`/lacak?kode=${hasil.kode}`} className="btn-ghost flex-1">Pantau pesanan</Link>
          </div>
          <p className="text-center text-xs text-muted">Tidak terbuka? Salin kodemu: {hasil.kode}</p>
        </div>
      ) : (
        <form onSubmit={kirim} noValidate className="space-y-4">
          <p className="rounded-xl bg-tile px-4 py-3 text-sm">
            <span className="font-semibold">{p.nama}</span> · {finishingLabel[finishing]} · {jumlah} unit
          </p>
          <Field id="pm-nama" label="Nama" error={galat.nama}>
            <input id="pm-nama" className="input" value={nama} onChange={(e) => { setNama(e.target.value); setGalat((g) => (g.nama ? { ...g, nama: undefined } : g)); }} placeholder="Nama lengkap"
              autoComplete="name" autoCapitalize="words" enterKeyHint="next" aria-invalid={!!galat.nama} aria-describedby={galat.nama ? "pm-nama-err" : undefined} />
          </Field>
          <Field id="pm-no" label="Nomor WhatsApp" error={galat.no}>
            <input id="pm-no" className="input" value={no} onChange={(e) => { setNo(formatNoInput(e.target.value)); setGalat((g) => (g.no ? { ...g, no: undefined } : g)); }} placeholder="08xx xxxx xxxx"
              type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="go" aria-invalid={!!galat.no} aria-describedby={galat.no ? "pm-no-err" : undefined} />
          </Field>
          {/* honeypot */}
          <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
            <label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
          </div>
          <p className="text-xs text-muted">
            Dengan mengirim, kamu setuju datamu dipakai untuk memproses pesanan. Lihat{" "}
            <Link href="/kebijakan-privasi" className="font-medium text-brand underline">Kebijakan Privasi</Link>.
          </p>
          {galat.umum && <p className="err" role="alert">{galat.umum}</p>}
          <button type="submit" disabled={proses} className="btn-wa w-full">
            {proses ? <><Loader2 className="h-4 w-4 animate-spin" /> Menyimpan…</> : <>Lanjut ke WhatsApp</>}
          </button>
        </form>
      )}
    </Sheet>
  );
}