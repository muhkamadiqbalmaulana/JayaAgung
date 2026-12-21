import "server-only";
import { requireAdmin } from "./admin-auth";
import { createAdminClient } from "./supabase/admin";
import { toProduk } from "./data";
import { bersihkanQuery } from "./utils";
import type { PesananRingkas, StatusPesanan } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
const SEL_PESANAN = "id,kode,tipe,nama_pelanggan,jumlah,status,dipesan_pada,jenis_furniture,produk:produk_id(nama)";

function toRingkas(r: any): PesananRingkas {
  const pr = Array.isArray(r.produk) ? r.produk[0] : r.produk;
  return {
    id: r.id, kode: r.kode, tipe: r.tipe, nama_pelanggan: r.nama_pelanggan, jumlah: r.jumlah,
    status: r.status, dipesan_pada: r.dipesan_pada,
    produk_nama: r.tipe === "katalog" ? (pr?.nama ?? "Produk") : `${r.jenis_furniture ?? "Furniture"} custom`,
  };
}

/** Awal bulan berjalan di Asia/Jakarta, dalam ISO UTC */
function awalBulanWib() {
  const wib = new Date(Date.now() + 7 * 3600 * 1000);
  return new Date(Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), 1) - 7 * 3600 * 1000).toISOString();
}

export async function ringkasanAdmin() {
  const { sb } = await requireAdmin();
  const awal = awalBulanWib();
  const hitung = (q: any) => q.then((r: { count: number | null }) => r.count ?? 0);
  const [masuk, proses, selesai, belum, terbaru] = await Promise.all([
    hitung(sb.from("pesanan").select("id", { count: "exact", head: true }).gte("dipesan_pada", awal)),
    hitung(sb.from("pesanan").select("id", { count: "exact", head: true }).in("status", ["produksi", "finishing", "siap_dikirim"])),
    hitung(sb.from("pesanan").select("id", { count: "exact", head: true }).eq("status", "selesai").gte("diperbarui_pada", awal)),
    hitung(sb.from("pesanan").select("id", { count: "exact", head: true }).in("status", ["diterima", "menunggu_konfirmasi"]).gte("dipesan_pada", awal)),
    sb.from("pesanan").select(SEL_PESANAN).order("dipesan_pada", { ascending: false }).limit(10),
  ]);
  return { masuk, proses, selesai, belumDiproses: belum, terbaru: (terbaru.data ?? []).map(toRingkas) };
}

export const POR_HALAMAN = 20;

export async function daftarPesanan(o: { status?: string; q?: string; halaman?: number }) {
  const { sb } = await requireAdmin();
  const hal = Math.max(1, o.halaman ?? 1);
  let q = sb.from("pesanan").select(SEL_PESANAN, { count: "exact" });
  if (o.status === "menunggu") q = q.in("status", ["diterima", "menunggu_konfirmasi"]);
  else if (o.status && ["produksi", "finishing", "siap_dikirim", "selesai"].includes(o.status)) q = q.eq("status", o.status);
  const s = bersihkanQuery(o.q ?? "");
  if (s) q = q.or(`kode.ilike.%${s}%,nama_pelanggan.ilike.%${s}%`);
  const { data, count } = await q.order("dipesan_pada", { ascending: false }).range((hal - 1) * POR_HALAMAN, hal * POR_HALAMAN - 1);
  return { items: (data ?? []).map(toRingkas), total: count ?? 0 };
}

export async function detailPesanan(id: string) {
  const { sb } = await requireAdmin();
  const { data } = await sb
    .from("pesanan")
    .select("*,produk:produk_id(nama,kode)")
    .eq("id", id).maybeSingle();
  if (!data) return null;
  const { data: riwayat } = await sb.from("riwayat_status").select("status,waktu,catatan").eq("pesanan_id", id).order("waktu");
  let referensiUrl: string | null = null;
  if (data.gambar_referensi_path) {
    const r = await createAdminClient().storage.from("referensi").createSignedUrl(data.gambar_referensi_path, 600);
    referensiUrl = r.data?.signedUrl ?? null;
  }
  const pr = (Array.isArray(data.produk) ? data.produk[0] : data.produk) as { nama: string; kode: string } | null;
  return {
    id: data.id as string, kode: data.kode as string, tipe: data.tipe as "katalog" | "custom",
    nama: data.nama_pelanggan as string, noWa: data.no_whatsapp as string,
    produkNama: data.tipe === "katalog" ? (pr?.nama ?? "Produk") : `${data.jenis_furniture ?? "Furniture"} custom`,
    produkKode: pr?.kode as string | undefined,
    jenis: data.jenis_furniture as string | null,
    p: data.panjang_cm as number | null, l: data.lebar_cm as number | null, t: data.tinggi_cm as number | null,
    metodeUkur: ((data.metode_ukur as string | null) ?? "sendiri") as "sendiri" | "survei",
    alamatSurvei: (data.alamat_survei as string | null) ?? null,
    finishing: data.finishing as "natural" | "teak_oil" | "pelitur",
    jumlah: data.jumlah as number, catatan: data.catatan as string | null,
    status: data.status as StatusPesanan, dipesan: data.dipesan_pada as string, diperbarui: data.diperbarui_pada as string,
    referensiUrl, riwayat: (riwayat ?? []) as { status: StatusPesanan; waktu: string; catatan: string | null }[],
  };
}

const SEL_PRODUK_ADMIN =
  "id,kode,slug,nama,deskripsi,terlaris,unggulan,aktif,ukuran_p,ukuran_l,ukuran_t,finishing_tersedia,kategori:kategori_id(id,nama,slug),produk_gambar(url,urutan)";

export async function listProdukAdmin() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from("produk").select(SEL_PRODUK_ADMIN).order("dibuat_pada", { ascending: false });
  return (data ?? []).map(toProduk);
}

export async function getProdukAdmin(id: string) {
  const { sb } = await requireAdmin();
  const { data } = await sb.from("produk").select(SEL_PRODUK_ADMIN).eq("id", id).maybeSingle();
  return data ? toProduk(data) : null;
}

export async function listKategoriAdmin() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from("kategori").select("id,nama,slug,gambar_url,urutan,produk(count),p2:produk(produk_gambar(url,urutan))").order("urutan");
  return (data ?? []).map((k: any) => {
    const foto = ((k.p2 ?? []) as any[])
      .flatMap((p) => (p.produk_gambar ?? []) as { url: string; urutan: number }[])
      .sort((a, b) => a.urutan - b.urutan)[0]?.url;
    return { id: k.id as string, nama: k.nama as string, slug: k.slug as string, gambar: (k.gambar_url ?? foto ?? null) as string | null, jumlah: (k.produk?.[0]?.count ?? 0) as number };
  });
}

export async function nomorKodeTerbesar() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from("produk").select("kode");
  return (data ?? []).reduce((m: number, r: any) => {
    const n = parseInt(String(r.kode).split("-").pop() ?? "0", 10);
    return Number.isFinite(n) && n > m ? n : m;
  }, 0);
}