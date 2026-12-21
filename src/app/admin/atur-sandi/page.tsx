import Link from "next/link";
import { AturSandiForm } from "@/components/admin/auth-forms";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";
export const metadata = { title: "Atur kata sandi baru" };

export default async function Atur() {
  let sesi = false;
  if (isSupabaseConfigured()) {
    const sb = await createClient();
    sesi = !!(await sb.auth.getUser()).data.user;
  }
  return (
    <div className="flex min-h-dvh items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <h1 className="font-serif text-[26px] font-bold">Atur kata sandi baru</h1>
        {sesi ? (
          <>
            <p className="mb-6 mt-1 text-muted">Minimal 8 karakter.</p>
            <AturSandiForm />
          </>
        ) : (
          <>
            <p className="mb-6 mt-2 text-muted">Tautan sudah kedaluwarsa atau tidak valid. Minta tautan baru.</p>
            <Link href="/admin/lupa-sandi" className="btn-brand w-full">Minta tautan baru</Link>
          </>
        )}
      </div>
    </div>
  );
}
