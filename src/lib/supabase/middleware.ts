import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON, SUPABASE_URL, isSupabaseConfigured } from "./env";

const PUBLIK_ADMIN = ["/admin/login", "/admin/lupa-sandi", "/admin/atur-sandi", "/admin/auth/callback"];

/** Proteksi /admin/*: sesi valid dan baris admin berstatus aktif. */
export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const publik = PUBLIK_ADMIN.some((p) => pathname === p || pathname.startsWith(p + "/"));
  let response = NextResponse.next({ request });

  if (!isSupabaseConfigured()) {
    if (publik) return response;
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();

  if (publik) {
    // Sudah login sebagai admin aktif -> tidak perlu halaman login
    if (user && pathname === "/admin/login") {
      const { data: a } = await supabase.from("admin").select("status").eq("id", user.id).maybeSingle();
      if (a?.status === "aktif") return NextResponse.redirect(new URL("/admin", request.url));
    }
    return response;
  }

  if (!user) return NextResponse.redirect(new URL("/admin/login", request.url));
  const { data: admin } = await supabase.from("admin").select("status").eq("id", user.id).maybeSingle();
  if (!admin || admin.status !== "aktif") {
    return NextResponse.redirect(new URL("/admin/login?galat=akses", request.url));
  }
  return response;
}
