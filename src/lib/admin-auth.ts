import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

/** Admin aktif atau null. Dipakai middleware-independen di setiap halaman & action admin. */
export async function getAdmin() {
  if (!isSupabaseConfigured()) return null;
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data: admin } = await sb.from("admin").select("id,nama,status").eq("id", user.id).maybeSingle();
  if (!admin || admin.status !== "aktif") return null;
  return { sb, user, admin };
}

export async function requireAdmin() {
  const a = await getAdmin();
  if (!a) redirect("/admin/login");
  return a;
}
