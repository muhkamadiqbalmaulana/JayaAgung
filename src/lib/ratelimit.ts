import "server-only";
import { createHash } from "crypto";
import { headers } from "next/headers";
import { createAdminClient } from "./supabase/admin";
import { isSupabaseConfigured } from "./supabase/env";

export async function ipHash(extra = "") {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return createHash("sha256").update(ip + (process.env.IP_HASH_SALT ?? "") + extra).digest("hex").slice(0, 32);
}

/** true = masih boleh. Kunci: hash(IP + salt):nama_action */
export async function bolehLanjut(nama: string, maks: number, detik: number, extra = "") {
  if (!isSupabaseConfigured()) return true;
  try {
    const kunci = `${await ipHash(extra)}:${nama}`;
    const { data, error } = await createAdminClient().rpc("cek_rate_limit", {
      p_kunci: kunci, p_maks: maks, p_detik: detik,
    });
    if (error) return true; // jangan memblokir pengguna sah bila pembatas gagal
    return data === true;
  } catch {
    return true;
  }
}

export const PESAN_LAJU = "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.";
export const PESAN_GALAT = "Maaf, ada gangguan. Isianmu aman, coba lagi sebentar lagi.";
