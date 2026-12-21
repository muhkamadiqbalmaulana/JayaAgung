import Link from "next/link";
import { LupaForm } from "@/components/admin/auth-forms";

export const metadata = { title: "Lupa kata sandi" };

export default function Lupa() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <h1 className="font-serif text-[26px] font-bold">Lupa kata sandi</h1>
        <p className="mb-6 mt-1 text-muted">Masukkan emailmu. Kami kirim tautan untuk mengatur ulang kata sandi.</p>
        <LupaForm />
        <Link href="/admin/login" className="mt-6 block text-center text-sm font-semibold text-brand underline">Kembali ke halaman masuk</Link>
      </div>
    </div>
  );
}
