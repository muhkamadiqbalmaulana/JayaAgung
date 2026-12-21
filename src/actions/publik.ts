"use server";

import { randomUUID } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { bolehLanjut, PESAN_GALAT, PESAN_LAJU } from "@/lib/ratelimit";
import { siteConfig, finishingLabel } from "@/lib/config";
import { demoPesanan } from "@/lib/demo-data";
import { demoProduk } from "@/lib/demo-data";
import { normalisasiKode, KODE_REGEX, PESAN_KODE } from "@/lib/validasi/kode";
import {
  pesananKatalogSchema, pesananCustomSchema, uploadReferensiSchema, REFERENSI_PATH,
} from "@/lib/validasi/pesanan";
import { formatUkuran } from "@/lib/format";
import { pesanKatalog, waUrl } from "@/lib/wa";
import type { Result, StatusPesanan } from "@/lib/types";

const gagal = (pesan: string, kolom?: string): Result<never> => ({ ok: false, galat: { pesan, kolom } });

function galatZod(e: { issues: { path: (string | number)[]; message: string }[] }): Result<never> {
  const i = e.issues[0];
  return gagal(i?.message ?? "Isian belum benar", i?.path?.[0] ? String(i.path[0]) : undefined);
}

const TEKS_SURVEI = "Tukang datang ke rumah (survei)";

function kodeDemo(prefix: "JL" | "CR") {
  const d = new Date(Date.now() + 7 * 3600 * 1000);
  const yymm = String(d.getUTCFullYear()).slice(2) + String(d.getUTCMonth() + 1).padStart(2, "0");
  const n = [...demoPesanan.keys()].filter((k) => k.startsWith(`${prefix}-${yymm}`)).length + 1;
  return `${prefix}-${yymm}-${String(n).padStart(3, "0")}`;
}

/* ------------------------------------------------------------------ */
export async function mintaUploadReferensi(input: { tipe: string; ukuran: number }) {
  const p = uploadReferensiSchema.safeParse(input);
  if (!p.success) return galatZod(p.error);
  if (!isSupabaseConfigured()) return gagal("Penyimpanan gambar belum dikonfigurasi (mode demo).");
  if (!(await bolehLanjut("mintaUploadReferensi", 10, 600))) return gagal(PESAN_LAJU);
  try {
    const ext = p.data.tipe === "image/png" ? "png" : "jpg";
    const path = `${randomUUID()}.${ext}`;
    const { data, error } = await createAdminClient().storage.from("referensi").createSignedUploadUrl(path);
    if (error || !data) return gagal(PESAN_GALAT);
    return { ok: true, data: { path, tokenUnggah: data.token } } as Result<{ path: string; tokenUnggah: string }>;
  } catch {
    return gagal(PESAN_GALAT);
  }
}

/* ------------------------------------------------------------------ */
export async function buatPesananKatalog(input: unknown): Promise<Result<{ kode: string; urlWhatsapp: string }>> {
  const p = pesananKatalogSchema.safeParse(input);
  if (!p.success) return galatZod(p.error);
  const d = p.data;
  if (d.website) return gagal(PESAN_GALAT); // honeypot
  if (!(await bolehLanjut("buatPesananKatalog", 5, 600))) return gagal(PESAN_LAJU);

  /* --- mode demo (tanpa Supabase) --- */
  if (!isSupabaseConfigured()) {
    const pr = demoProduk.find((x) => x.id === d.produkId && x.aktif);
    if (!pr) return gagal("Produk tidak ditemukan atau tidak tersedia.");
    if (!pr.finishing.includes(d.finishing)) return gagal("Finishing tidak tersedia untuk produk ini.", "finishing");
    const kode = kodeDemo("JL");
    demoPesanan.set(kode, {
      kode, tipe: "katalog", produkNama: pr.nama, produkKode: pr.kode, finishing: finishingLabel[d.finishing],
      jumlahReferensi: 0, dipesan: new Date().toISOString(), status: "diterima",
    });
    return {
      ok: true,
      data: { kode, urlWhatsapp: waUrl(siteConfig.waNumber, pesanKatalog({ kode, produk: pr.nama, kodeProduk: pr.kode, finishing: finishingLabel[d.finishing], jumlah: d.jumlah, nama: d.nama, slug: pr.slug })) },
    };
  }

  try {
    const sb = createAdminClient();
    const { data: produk } = await sb
      .from("produk").select("id,kode,nama,slug,aktif,finishing_tersedia").eq("id", d.produkId).maybeSingle();
    if (!produk || !produk.aktif) return gagal("Produk tidak ditemukan atau tidak tersedia.");
    if (!(produk.finishing_tersedia as string[]).includes(d.finishing)) {
      return gagal("Finishing tidak tersedia untuk produk ini.", "finishing");
    }

    // Idempoten: kunci yang sama mengembalikan pesanan yang sama
    let kode: string | undefined;
    const { data: ada } = await sb.from("pesanan").select("kode").eq("kunci_idempoten", d.kunciIdempoten).maybeSingle();
    kode = ada?.kode;
    if (!kode) {
      const { data: baru, error } = await sb
        .from("pesanan")
        .insert({
          tipe: "katalog", produk_id: produk.id, nama_pelanggan: d.nama, no_whatsapp: d.noWhatsapp,
          finishing: d.finishing, jumlah: d.jumlah, kunci_idempoten: d.kunciIdempoten,
        })
        .select("kode").single();
      if (error || !baru) return gagal(PESAN_GALAT);
      kode = baru.kode;
    }
    const teks = pesanKatalog({
      kode: kode!, produk: produk.nama, kodeProduk: produk.kode, finishing: finishingLabel[d.finishing], jumlah: d.jumlah, nama: d.nama,
      slug: produk.slug,
    });
    return { ok: true, data: { kode: kode!, urlWhatsapp: waUrl(siteConfig.waNumber, teks) } };
  } catch {
    return gagal(PESAN_GALAT);
  }
}

/* ------------------------------------------------------------------ */
function adaMagicBytesGambar(b: Uint8Array) {
  const jpg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  const png = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  return jpg || png;
}

export async function buatPermintaanCustom(input: unknown): Promise<Result<{ kode: string }>> {
  const p = pesananCustomSchema.safeParse(input);
  if (!p.success) return galatZod(p.error);
  const d = p.data;
  if (d.website) return gagal(PESAN_GALAT);
  if (!(await bolehLanjut("buatPermintaanCustom", 5, 600))) return gagal(PESAN_LAJU);

  if (!isSupabaseConfigured()) {
    const kode = kodeDemo("CR");
    demoPesanan.set(kode, {
      kode, tipe: "custom", produkNama: `${d.jenis} custom`, jenis: d.jenis,
      ukuran: d.metodeUkur === "survei" ? TEKS_SURVEI : (formatUkuran(d.panjang, d.lebar, d.tinggi) ?? ""),
      finishing: finishingLabel[d.finishing],
      jumlahReferensi: d.referensiPath ? 1 : 0, dipesan: new Date().toISOString(), status: "diterima",
    });
    return { ok: true, data: { kode } };
  }

  try {
    const sb = createAdminClient();
    const { data: ada } = await sb.from("pesanan").select("kode").eq("kunci_idempoten", d.kunciIdempoten).maybeSingle();
    if (ada) return { ok: true, data: { kode: ada.kode } };

    let referensi: string | null = null;
    if (d.referensiPath) {
      if (!REFERENSI_PATH.test(d.referensiPath)) return gagal("Gambar harus JPG atau PNG, maksimal 5 MB", "referensi");
      const { data: blob, error } = await sb.storage.from("referensi").download(d.referensiPath);
      if (error || !blob) return gagal("Gambar belum terunggah. Coba lagi atau kirim tanpa gambar.", "referensi");
      const buf = new Uint8Array(await blob.arrayBuffer());
      if (buf.length > 5 * 1024 * 1024 || !adaMagicBytesGambar(buf)) {
        await sb.storage.from("referensi").remove([d.referensiPath]);
        return gagal("Gambar harus JPG atau PNG, maksimal 5 MB", "referensi");
      }
      referensi = d.referensiPath;
    }

    const { data: baru, error } = await sb
      .from("pesanan")
      .insert({
        tipe: "custom", nama_pelanggan: d.nama, no_whatsapp: d.noWhatsapp, jenis_furniture: d.jenis,
        metode_ukur: d.metodeUkur,
        alamat_survei: d.metodeUkur === "survei" ? d.alamatSurvei : null,
        panjang_cm: d.metodeUkur === "sendiri" ? d.panjang : null,
        lebar_cm: d.metodeUkur === "sendiri" ? d.lebar : null,
        tinggi_cm: d.metodeUkur === "sendiri" ? d.tinggi : null,
        finishing: d.finishing, jumlah: 1,
        catatan: d.catatan || null, gambar_referensi_path: referensi, kunci_idempoten: d.kunciIdempoten,
      })
      .select("kode").single();
    if (error || !baru) return gagal(PESAN_GALAT);
    return { ok: true, data: { kode: baru.kode } };
  } catch {
    return gagal(PESAN_GALAT);
  }
}

/* ------------------------------------------------------------------ */
export interface RingkasanTerkirim {
  kode: string; jenis: string; ukuran: string; finishing: string; jumlahReferensi: number; catatan?: string;
}

/** Tidak pernah mengembalikan nama, nomor, atau alamat pelanggan (SNT-05). */
export async function ambilRingkasanTerkirim(kodeMentah: string): Promise<RingkasanTerkirim | null> {
  const kode = normalisasiKode(kodeMentah);
  if (!KODE_REGEX.test(kode) || !kode.startsWith("CR-")) return null;
  if (!isSupabaseConfigured()) {
    const d = demoPesanan.get(kode);
    return d ? { kode, jenis: d.jenis ?? "", ukuran: d.ukuran ?? "", finishing: d.finishing, jumlahReferensi: d.jumlahReferensi } : null;
  }
  if (!(await bolehLanjut("ambilRingkasanTerkirim", 30, 60))) return null;
  const { data } = await createAdminClient()
    .from("pesanan")
    .select("kode,jenis_furniture,metode_ukur,panjang_cm,lebar_cm,tinggi_cm,finishing,gambar_referensi_path,catatan,tipe")
    .eq("kode", kode).eq("tipe", "custom").maybeSingle();
  if (!data) return null;
  return {
    kode: data.kode,
    jenis: data.jenis_furniture ?? "",
    ukuran: data.metode_ukur === "survei"
      ? TEKS_SURVEI
      : (formatUkuran(Number(data.panjang_cm), Number(data.lebar_cm), Number(data.tinggi_cm)) ?? ""),
    finishing: finishingLabel[data.finishing as keyof typeof finishingLabel],
    jumlahReferensi: data.gambar_referensi_path ? 1 : 0,
    catatan: data.catatan ?? undefined,
  };
}

/* ------------------------------------------------------------------ */
export interface HasilLacak {
  kode: string; produkNama: string; produkKode?: string; dipesan: string; diperbarui: string;
  status: StatusPesanan; catatanTerbaru?: string;
}

export type LacakResponse =
  | { ok: true; data: HasilLacak }
  | { ok: false; pesan: string; jenis: "format" | "tidak_ditemukan" | "laju" | "galat" };

export async function lacakPesanan(kodeMentah: string): Promise<LacakResponse> {
  const kode = normalisasiKode(kodeMentah);
  if (!KODE_REGEX.test(kode)) return { ok: false, pesan: PESAN_KODE, jenis: "format" };

  if (!isSupabaseConfigured()) {
    const d = demoPesanan.get(kode);
    if (!d) return { ok: false, pesan: "Kode pesanan tidak ditemukan. Periksa lagi penulisannya.", jenis: "tidak_ditemukan" };
    return { ok: true, data: { kode, produkNama: d.produkNama, produkKode: d.produkKode, dipesan: d.dipesan, diperbarui: d.dipesan, status: d.status as StatusPesanan } };
  }

  if (!(await bolehLanjut("lacakPesanan", 30, 60))) return { ok: false, pesan: PESAN_LAJU, jenis: "laju" };
  try {
    const sb = createAdminClient();
    const { data } = await sb
      .from("pesanan")
      .select("id,kode,tipe,jenis_furniture,status,dipesan_pada,diperbarui_pada,produk:produk_id(nama,kode)")
      .eq("kode", kode).maybeSingle();
    if (!data) return { ok: false, pesan: "Kode pesanan tidak ditemukan. Periksa lagi penulisannya.", jenis: "tidak_ditemukan" };

    const { data: riw } = await sb
      .from("riwayat_status").select("catatan,status").eq("pesanan_id", data.id)
      .not("catatan", "is", null).order("waktu", { ascending: false }).limit(1);

    const pr = (Array.isArray(data.produk) ? data.produk[0] : data.produk) as { nama: string; kode: string } | null;
    return {
      ok: true,
      data: {
        kode: data.kode,
        produkNama: data.tipe === "katalog" ? (pr?.nama ?? "Produk") : `${data.jenis_furniture ?? "Furniture"} custom`,
        produkKode: data.tipe === "katalog" ? pr?.kode : undefined,
        dipesan: data.dipesan_pada,
        diperbarui: data.diperbarui_pada,
        status: data.status as StatusPesanan,
        catatanTerbaru: riw?.[0]?.status === data.status ? (riw?.[0]?.catatan ?? undefined) : undefined,
      },
    };
  } catch {
    return { ok: false, pesan: PESAN_GALAT, jenis: "galat" };
  }
}