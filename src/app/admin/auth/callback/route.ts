import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Menukar kode dari tautan atur ulang menjadi sesi, lalu ke halaman tujuan (hanya jalur internal). */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/admin/atur-sandi";
  const aman = next.startsWith("/admin/") ? next : "/admin/atur-sandi";
  if (code && isSupabaseConfigured()) {
    const sb = await createClient();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${aman}`);
  }
  return NextResponse.redirect(`${origin}/admin/atur-sandi`);
}
