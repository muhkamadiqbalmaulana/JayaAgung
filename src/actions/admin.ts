"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin-auth";
import { siteConfig, STATUS_URUT } from "@/lib/config";
import { bolehLanjut, PESAN_GALAT, PESAN_LAJU } from "@/lib/ratelimit";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { slugify } from "@/lib/utils";
import { kategoriSchema, produkSchema, emailSchema, sandiBaruSchema } from "@/lib/validasi/produk";
import { ubahStatusSchema } from "@/lib/validasi/pesanan";
import type { Result } from "@/lib/types";

const gagal = (pesan: string, kolom?: string): Result<never> => ({ ok: false, galat: { pesan, kolom } });
const SESI_HABIS = "Sesimu berakhir, masuk lagi";
const segar = () => revalidatePath("/", "layout");

/* ============ Autentikasi ============ */
export async function loginAdmin(input: { email: string; kataSandi: string }): Promise<Result<null>> {
  if (!isSupabaseConfigured()) return gagal("Supabase belum dikonfigurasi. Isi file .env.local terlebih dahulu.");
  const e = emailSchema.safeParse(input.email);
  if (!e.success) return gagal(e.error.issues[0].message, "email");
  if (!input.kataSandi) return gagal("Kata sandi wajib diisi", "kataSandi");
  if (!(await bolehLanjut("loginAdmin", 5, 900, e.data.toLowerCase()))) return gagal(PESAN_LAJU);

  const sb = await createClient();
  const { data, error } = await sb.auth.signInWithPassword({ email: e.data, password: input.kataSandi });
  if (error || !data.user) return gagal("Email atau kata sandi salah");
  const { data: a } = await sb.from("admin").select("status").eq("id", data.user.id).maybeSingle();
  if (!a || a.status !== "aktif") {
    await sb.auth.signOut();
    return gagal("Email atau kata sandi salah");
  }
  return { ok: true, data: null };
}

export async function logoutAdmin() {
  if (isSupabaseConfigured()) {
    const sb = await createClient();
    await sb.auth.signOut();
  }
  redirect("/admin/login");
}

export async function mintaResetSandi(email: string): Promise<Result<null>> {
  const e = emailSchema.safeParse(email);
  if (!e.success) return gagal(e.error.issues[0].message, "email");
  if (isSupabaseConfigured() && (await bolehLanjut("mintaResetSandi", 3, 3600, e.data.toLowerCase()))) {
    try {
      const sb = await createClient();
      await sb.auth.resetPasswordForEmail(e.data, {
        redirectTo: `${siteConfig.url}/admin/auth/callback?next=/admin/atur-sandi`,
      });
    } catch {}
  }
  return { ok: true, data: null }; // respons selalu sama
}

export async function aturSandiBaru(kataSandi: string): Promise<Result<null>> {
  const s = sandiBaruSchema.safeParse(kataSandi);
  if (!s.success) return gagal(s.error.issues[0].message, "kataSandi");
  if (!isSupabaseConfigured()) return gagal(PESAN_GALAT);
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return gagal("Tautan sudah kedaluwarsa. Minta tautan baru.");
  const { error } = await sb.auth.updateUser({ password: s.data });
  if (error) return gagal(error.message.includes("different") ? "Gunakan kata sandi yang berbeda dari sebelumnya." : PESAN_GALAT);
  return { ok: true, data: null };
}

/* ============ Pesanan ============ */
export async function ubahStatus(input: { id: string; status: string; catatan?: string }): Promise<Result<{ status: string }>> {
  const a = await getAdmin();
  if (!a) return gagal(SESI_HABIS);
  const p = ubahStatusSchema.safeParse(input);
  if (!p.success) return gagal(p.error.issues[0].message, String(p.error.issues[0].path[0] ?? ""));

  const { data: skrg } = await a.sb.from("pesanan").select("status").eq("id", p.data.id).maybeSingle();
  if (!skrg) return gagal("Pesanan tidak ditemukan");
  const iNow = STATUS_URUT.indexOf(skrg.status);
  if (skrg.status === "selesai" || STATUS_URUT.indexOf(p.data.status) !== iNow + 1) {
    return gagal("Status hanya dapat maju satu tahap");
  }
  const { data, error } = await a.sb.rpc("ubah_status_pesanan", {
    p_id: p.data.id, p_status: p.data.status, p_catatan: p.data.catatan || null,
  });
  if (error) return gagal("Status hanya dapat maju satu tahap");
  revalidatePath("/admin", "layout");
  return { ok: true, data: { status: (data as { status: string }).status } };
}

/* ============ Produk ============ */
export async function simpanProduk(input: unknown): Promise<Result<{ id: string }>> {
  const a = await getAdmin();
  if (!a) return gagal(SESI_HABIS);
  const p = produkSchema.safeParse(input);
  if (!p.success) return gagal(p.error.issues[0].message, String(p.error.issues[0].path[0] ?? ""));
  const d = p.data;

  let slug = slugify(d.nama) || "produk";
  for (let n = 2; n < 50; n++) {
    const { data: s } = await a.sb.from("produk").select("id").eq("slug", slug).maybeSingle();
    if (!s || s.id === d.id) break;
    slug = `${slugify(d.nama)}-${n}`;
  }

  const baris = {
    kode: d.kode, slug, nama: d.nama, kategori_id: d.kategoriId, deskripsi: d.deskripsi || null,
    ukuran_p: d.ukuranP ?? null, ukuran_l: d.ukuranL ?? null, ukuran_t: d.ukuranT ?? null,
    finishing_tersedia: d.finishing, aktif: d.aktif, terlaris: d.terlaris, unggulan: d.unggulan,
  };
  let id = d.id;
  if (id) {
    const { error } = await a.sb.from("produk").update(baris).eq("id", id);
    if (error) return gagal(error.code === "23505" ? "Kode sudah dipakai" : PESAN_GALAT, error.code === "23505" ? "kode" : undefined);
  } else {
    const { data, error } = await a.sb.from("produk").insert(baris).select("id").single();
    if (error || !data) return gagal(error?.code === "23505" ? "Kode sudah dipakai" : PESAN_GALAT, error?.code === "23505" ? "kode" : undefined);
    id = data.id;
  }
  await a.sb.from("produk_gambar").delete().eq("produk_id", id!);
  if (d.foto.length) {
    await a.sb.from("produk_gambar").insert(d.foto.map((url, i) => ({ produk_id: id!, url, alt: d.nama, urutan: i })));
  }
  segar();
  return { ok: true, data: { id: id! } };
}

export async function ubahTampil(input: { id: string; aktif: boolean }): Promise<Result<null>> {
  const a = await getAdmin();
  if (!a) return gagal(SESI_HABIS);
  const { error } = await a.sb.from("produk").update({ aktif: !!input.aktif }).eq("id", input.id);
  if (error) return gagal("Gagal menyimpan. Coba lagi.");
  segar();
  return { ok: true, data: null };
}

export async function hapusProduk(id: string): Promise<Result<null>> {
  const a = await getAdmin();
  if (!a) return gagal(SESI_HABIS);
  const { count } = await a.sb.from("pesanan").select("id", { count: "exact", head: true }).eq("produk_id", id);
  if ((count ?? 0) > 0) return gagal("Produk sudah pernah dipesan dan tidak dapat dihapus. Nonaktifkan saja lewat sakelar Tampil.");
  const { error } = await a.sb.from("produk").delete().eq("id", id);
  if (error) return gagal(PESAN_GALAT);
  segar();
  return { ok: true, data: null };
}

/* ============ Kategori ============ */
export async function simpanKategori(input: { id?: string; nama: string }): Promise<Result<null>> {
  const a = await getAdmin();
  if (!a) return gagal(SESI_HABIS);
  const p = kategoriSchema.safeParse(input);
  if (!p.success) return gagal(p.error.issues[0].message, "nama");
  const slug = slugify(p.data.nama);
  if (p.data.id) {
    const { error } = await a.sb.from("kategori").update({ nama: p.data.nama, slug }).eq("id", p.data.id);
    if (error) return gagal(error.code === "23505" ? "Nama kategori sudah ada" : PESAN_GALAT, "nama");
  } else {
    const { data: mx } = await a.sb.from("kategori").select("urutan").order("urutan", { ascending: false }).limit(1);
    const { error } = await a.sb.from("kategori").insert({ nama: p.data.nama, slug, urutan: (mx?.[0]?.urutan ?? 0) + 1 });
    if (error) return gagal(error.code === "23505" ? "Nama kategori sudah ada" : PESAN_GALAT, "nama");
  }
  segar();
  return { ok: true, data: null };
}

export async function hapusKategori(id: string): Promise<Result<null>> {
  const a = await getAdmin();
  if (!a) return gagal(SESI_HABIS);
  const { count } = await a.sb.from("produk").select("id", { count: "exact", head: true }).eq("kategori_id", id);
  if ((count ?? 0) > 0) return gagal(`Kategori masih memiliki ${count} desain`);
  const { error } = await a.sb.from("kategori").delete().eq("id", id);
  if (error) return gagal(PESAN_GALAT);
  segar();
  return { ok: true, data: null };
}
