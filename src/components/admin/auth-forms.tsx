"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { aturSandiBaru, loginAdmin, mintaResetSandi } from "@/actions/admin";
import { Field } from "@/components/ui/field";

function KolomSandi({ id, label, value, onChange, baru, galat }: {
  id: string; label: string; value: string; onChange: (v: string) => void; baru?: boolean; galat?: string;
}) {
  const [lihat, setLihat] = useState(false);
  return (
    <Field id={id} label={label} error={galat}>
      <div className="relative">
        <input id={id} className="input pr-20" type={lihat ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)}
          autoComplete={baru ? "new-password" : "current-password"} enterKeyHint="go" aria-invalid={!!galat} />
        <button type="button" aria-pressed={lihat} onClick={() => setLihat((v) => !v)}
          className="absolute right-1 top-1/2 h-11 -translate-y-1/2 px-3 text-sm font-semibold text-brand">
          {lihat ? "Sembunyikan" : "Lihat"}
        </button>
      </div>
    </Field>
  );
}

const KUNCI_EMAIL = "jl_admin_email";

const kelasInput =
  "h-[45px] w-full rounded-xl border border-[#E8D6CB] bg-white pl-11 pr-4 text-[15px] text-[#2A1409] shadow-[0_1px_3px_rgba(80,35,16,.06)] outline-none transition placeholder:text-[#77706A] focus:border-[#502310] focus:ring-2 focus:ring-[#502310]/15 aria-[invalid=true]:border-danger lg:h-[52px] lg:border-[#E7DDD5] lg:pl-4 lg:text-[16px] lg:shadow-none lg:placeholder:text-[#A39A93]";
const kelasLabel = "mb-2 block text-[13.5px] font-semibold text-[#4A1F0E] lg:text-[16px] lg:font-medium lg:text-[#2F0E00]";
const kelasIkon = "pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#5D5650] lg:hidden";

export function LoginForm({ pesanAwal }: { pesanAwal?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [lihat, setLihat] = useState(false);
  const [ingat, setIngat] = useState(false);
  const [g, setG] = useState<{ email?: string; sandi?: string; umum?: string }>({ umum: pesanAwal });
  const [proses, setProses] = useState(false);

  // "Ingat saya": hanya mengingat email di perangkat ini (kata sandi tidak disimpan)
  useEffect(() => {
    try {
      const tersimpan = localStorage.getItem(KUNCI_EMAIL);
      if (tersimpan) { setEmail(tersimpan); setIngat(true); }
    } catch { /* penyimpanan tidak tersedia */ }
  }, []);

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (proses) return;
    setProses(true); setG({});
    const r = await loginAdmin({ email, kataSandi: sandi });
    if (!r.ok) {
      setProses(false);
      setG(r.galat.kolom === "email" ? { email: r.galat.pesan } : r.galat.kolom === "kataSandi" ? { sandi: r.galat.pesan } : { umum: r.galat.pesan });
      return;
    }
    try {
      if (ingat) localStorage.setItem(KUNCI_EMAIL, email);
      else localStorage.removeItem(KUNCI_EMAIL);
    } catch { /* abaikan */ }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-[18px] lg:space-y-5">
      <div>
        <label htmlFor="lg-email" className={kelasLabel}>Email</label>
        <div className="relative">
          <Mail className={kelasIkon} aria-hidden="true" />
          <input id="lg-email" className={kelasInput} type="email" inputMode="email" autoComplete="username" autoCapitalize="none" enterKeyHint="next"
            placeholder="admin@jatiliving.id" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!g.email} />
        </div>
        {g.email && <p id="lg-email-err" className="err" role="alert"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />{g.email}</p>}
      </div>

      <div>
        <label htmlFor="lg-sandi" className={kelasLabel}>Kata sandi</label>
        <div className="relative">
          <Lock className={kelasIkon} aria-hidden="true" />
          <input id="lg-sandi" className={`${kelasInput} pr-12 lg:pr-14 lg:placeholder:text-transparent`} type={lihat ? "text" : "password"} value={sandi} onChange={(e) => setSandi(e.target.value)}
            placeholder="Password" autoComplete="current-password" enterKeyHint="go" aria-invalid={!!g.sandi} />
          <button
            type="button"
            aria-pressed={lihat}
            aria-label={lihat ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
            onClick={() => setLihat((v) => !v)}
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[#5D5650] transition hover:text-[#502310] lg:right-1.5 lg:text-[#8A8178]"
          >
            {lihat ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
        {g.sandi && <p id="lg-sandi-err" className="err" role="alert"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />{g.sandi}</p>}
      </div>

      <div className="flex items-center justify-between gap-4 pb-1 pt-2 lg:pb-0 lg:pt-0">
        <label className="flex cursor-pointer select-none items-center gap-2.5 text-[13px] text-[#6B5E55] lg:text-[16px] lg:text-[#2F0E00]">
          <input
            type="checkbox"
            checked={ingat}
            onChange={(e) => setIngat(e.target.checked)}
            className="h-[17px] w-[17px] rounded-[5px] border border-[#CFC5BE] accent-[#502310] lg:h-[18px] lg:w-[18px]"
          />
          Ingat saya
        </label>
        <Link href="/admin/lupa-sandi" className="text-[13px] font-semibold text-[#6B3418] transition hover:underline lg:text-[16px] lg:font-normal lg:text-[#5A3320]">Lupa kata sandi?</Link>
      </div>

      {g.umum && <p className="err" role="alert"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />{g.umum}</p>}

      <button
        type="submit"
        disabled={proses}
        className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#51200E] text-[15px] font-semibold text-white shadow-[0_12px_24px_rgba(80,35,16,.22)] transition hover:bg-[#3F1A0B] active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-60 lg:h-[54px] lg:text-[17px]"
      >
        {proses ? <><Loader2 className="h-4 w-4 animate-spin" /> Memproses…</> : "Masuk"}
      </button>
    </form>
  );
}

export function LupaForm() {
  const [email, setEmail] = useState("");
  const [g, setG] = useState("");
  const [selesai, setSelesai] = useState(false);
  const [proses, setProses] = useState(false);

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (proses) return;
    setProses(true); setG("");
    const r = await mintaResetSandi(email);
    setProses(false);
    if (!r.ok) { setG(r.galat.pesan); return; }
    setSelesai(true);
  }

  if (selesai) return <p className="rounded-xl bg-tile p-4 text-[15px]" role="status">Jika email terdaftar, tautan sudah dikirim. Periksa kotak masukmu.</p>;
  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      <Field id="lp-email" label="Email" error={g}>
        <input id="lp-email" className="input" type="email" inputMode="email" autoComplete="username" autoCapitalize="none"
          value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!g} placeholder="admin@jatiliving.id" />
      </Field>
      <button type="submit" disabled={proses} className="btn-brand w-full">{proses ? "Mengirim…" : "Kirim tautan"}</button>
    </form>
  );
}

export function AturSandiForm() {
  const router = useRouter();
  const [sandi, setSandi] = useState("");
  const [g, setG] = useState("");
  const [proses, setProses] = useState(false);

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (proses) return;
    setProses(true); setG("");
    const r = await aturSandiBaru(sandi);
    if (!r.ok) { setProses(false); setG(r.galat.pesan); return; }
    router.replace("/admin");
    router.refresh();
  }
  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      <KolomSandi id="as-sandi" label="Kata sandi baru" value={sandi} onChange={setSandi} baru galat={g} />
      <button type="submit" disabled={proses} className="btn-brand w-full">{proses ? "Menyimpan…" : "Simpan kata sandi"}</button>
    </form>
  );
}