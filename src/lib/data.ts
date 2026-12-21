import { createAnonClient } from "./supabase/anon";
import { isSupabaseConfigured } from "./supabase/env";
import { demoKategori, demoProduk } from "./demo-data";
import { bersihkanQuery } from "./utils";
import type { Finishing, Kategori, Produk } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
const SELECT_PRODUK =
  "id,kode,slug,nama,deskripsi,terlaris,unggulan,aktif,ukuran_p,ukuran_l,ukuran_t,finishing_tersedia,kategori:kategori_id(id,nama,slug),produk_gambar(url,urutan)";

export function toProduk(r: any): Produk {
  const gambar = ((r.produk_gambar ?? []) as { url: string; urutan: number }[])
    .sort((a, b) => a.urutan - b.urutan)
    .map((g) => g.url);
  const adaUkuran = r.ukuran_p && r.ukuran_l && r.ukuran_t;
  const kat = Array.isArray(r.kategori) ? r.kategori[0] : r.kategori;
  return {
    id: r.id,
    kode: r.kode,
    slug: r.slug,
    nama: r.nama,
    deskripsi: r.deskripsi,
    terlaris: r.terlaris,
    unggulan: r.unggulan,
    aktif: r.aktif,
    ukuran: adaUkuran ? { p: Number(r.ukuran_p), l: Number(r.ukuran_l), t: Number(r.ukuran_t) } : null,
    finishing: (r.finishing_tersedia ?? []) as Finishing[],
    kategori: { id: kat?.id, nama: kat?.nama ?? "", slug: kat?.slug ?? "" },
    gambar,
  };
}

export async function getKategori(): Promise<Kategori[]> {
  if (!isSupabaseConfigured()) {
    return demoKategori.map((k) => ({ ...k, jumlah: demoProduk.filter((p) => p.kategori.slug === k.slug).length }));
  }
  const sb = createAnonClient();
  const [{ data: kat }, { data: prod }] = await Promise.all([
    sb.from("kategori").select("id,nama,slug,gambar_url,urutan").order("urutan"),
    sb.from("produk").select("kategori_id,produk_gambar(url,urutan)").eq("aktif", true).order("dibuat_pada"),
  ]);
  return (kat ?? []).map((k: any) => {
    const isi = (prod ?? []).filter((p: any) => p.kategori_id === k.id);
    const foto = isi
      .flatMap((p: any) => (p.produk_gambar ?? []) as { url: string; urutan: number }[])
      .sort((a, b) => a.urutan - b.urutan)[0]?.url;
    return { ...k, gambar_url: k.gambar_url ?? foto ?? null, jumlah: isi.length };
  });
}

export async function getProduk(opts: { q?: string; kategori?: string; limit?: number }) {
  const limit = opts.limit ?? 12;
  const q = bersihkanQuery(opts.q ?? "");
  if (!isSupabaseConfigured()) {
    let list = demoProduk.filter((p) => p.aktif);
    if (opts.kategori) list = list.filter((p) => p.kategori.slug === opts.kategori);
    if (q) {
      const s = q.toLowerCase();
      list = list.filter((p) => [p.nama, p.kode, p.deskripsi ?? ""].some((t) => t.toLowerCase().includes(s)));
    }
    list = [...list].sort((a, b) => Number(b.terlaris) - Number(a.terlaris));
    return { items: list.slice(0, limit), total: list.length };
  }
  const sb = createAnonClient();
  let query = sb.from("produk").select(SELECT_PRODUK, { count: "exact" }).eq("aktif", true);
  if (opts.kategori) {
    const { data: k } = await sb.from("kategori").select("id").eq("slug", opts.kategori).maybeSingle();
    if (!k) return { items: [] as Produk[], total: 0 };
    query = query.eq("kategori_id", k.id);
  }
  if (q) query = query.or(`nama.ilike.%${q}%,kode.ilike.%${q}%,deskripsi.ilike.%${q}%`);
  const { data, count } = await query
    .order("terlaris", { ascending: false })
    .order("dibuat_pada", { ascending: false })
    .limit(limit);
  return { items: (data ?? []).map(toProduk), total: count ?? 0 };
}

/** Beranda: maks. 4 produk unggulan, bila kurang diisi produk terbaru (HOM-05). */
export async function getUnggulan(): Promise<Produk[]> {
  if (!isSupabaseConfigured()) return demoProduk.filter((p) => p.unggulan).slice(0, 4);
  const sb = createAnonClient();
  const { data } = await sb
    .from("produk").select(SELECT_PRODUK).eq("aktif", true).eq("unggulan", true)
    .order("dibuat_pada", { ascending: false }).limit(4);
  let list = (data ?? []).map(toProduk);
  if (list.length < 4) {
    const { data: lain } = await sb
      .from("produk").select(SELECT_PRODUK).eq("aktif", true)
      .order("dibuat_pada", { ascending: false }).limit(8);
    for (const p of (lain ?? []).map(toProduk)) {
      if (list.length >= 4) break;
      if (!list.some((x) => x.id === p.id)) list.push(p);
    }
  }
  return list;
}

export async function getProdukBySlug(slug: string): Promise<Produk | null> {
  if (!isSupabaseConfigured()) return demoProduk.find((p) => p.slug === slug && p.aktif) ?? null;
  const { data } = await createAnonClient().from("produk").select(SELECT_PRODUK).eq("slug", slug).eq("aktif", true).maybeSingle();
  return data ? toProduk(data) : null;
}

export async function getSemuaSlug(): Promise<{ slug: string; diperbarui?: string }[]> {
  if (!isSupabaseConfigured()) return demoProduk.map((p) => ({ slug: p.slug }));
  const { data } = await createAnonClient().from("produk").select("slug,diperbarui_pada").eq("aktif", true);
  return (data ?? []).map((r: any) => ({ slug: r.slug, diperbarui: r.diperbarui_pada }));
}
