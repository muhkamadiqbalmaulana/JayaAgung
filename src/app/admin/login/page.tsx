import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { LoginForm } from "@/components/admin/auth-forms";
import { LoginSlider } from "@/components/admin/login-slider";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";
export const metadata = { title: "Masuk" };

export default async function Login({ searchParams }: { searchParams: Promise<{ galat?: string }> }) {
  const { galat } = await searchParams;
  const pesan = galat === "akses" ? "Akun ini tidak memiliki akses admin." : galat === "sesi" ? "Sesimu berakhir, masuk lagi" : undefined;
  const siap = isSupabaseConfigured();

  return (
    <div className="grid min-h-dvh content-start bg-white lg:grid-cols-2 lg:content-stretch">
      {/* Foto kiri yang bisa digeser (desktop) */}
      <LoginSlider />

      {/* Header foto (HP): logo, judul, dan sub-judul menyatu di gambar */}
      <div className="relative lg:hidden">
        <Image
          src="/images/login-mobile.jpg"
          alt=""
          width={672}
          height={638}
          priority
          sizes="100vw"
          className="block h-auto w-full"
        />
        <h1 className="sr-only">Masuk Admin</h1>
        <p className="sr-only">Kelola katalog dan pesanan JatiLiving.</p>
        <Link
          href="/"
          aria-label="Kembali ke beranda"
          className="absolute left-[3.9%] top-[11.6%] flex aspect-square w-[11%] items-center justify-center rounded-full"
        >
          <ArrowLeft className="sr-only" />
        </Link>
      </div>

      <div className="px-[26px] pb-12 pt-9 lg:flex lg:items-center lg:justify-center lg:px-6 lg:py-12">
        <div className="w-full max-w-[432px] xl:max-w-[460px]">
          {/* Judul (desktop) */}
          <div className="hidden lg:block">
            <h1 className="font-display text-[34px] font-semibold leading-tight text-[#2A1409] md:text-[42px]">Masuk Admin</h1>
            <p className="mb-7 mt-2 text-[16px] text-[#4A3A30] md:text-[18px]">Kelola katalog dan pesanan JatiLiving.</p>
          </div>

          {!siap && (
            <div className="mb-6 flex gap-3 rounded-[14px] border border-[#F4E1D4] bg-[#FDF2EC] p-[18px] text-[#4A3A30] lg:mb-7 lg:rounded-xl lg:border-[#E9DCD4] lg:bg-[#FCF4EE] lg:p-5">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#6B3418] lg:text-[#2A1409]" aria-hidden="true" />
              <div>
                <p className="text-[14px] font-semibold text-[#4A1F0E] lg:text-[17px] lg:text-[#2A1409]">Supabase belum dikonfigurasi</p>
                <p className="mt-1 text-[12.5px] leading-relaxed lg:text-[15px]">Salin .env.example menjadi .env.local dan isi kunci Supabase. Lihat README.</p>
              </div>
            </div>
          )}

          <LoginForm pesanAwal={pesan} />
        </div>
      </div>
    </div>
  );
}