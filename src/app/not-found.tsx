import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <Image src="/images/logo.png" alt="JatiLiving" width={205} height={66} className="mb-8 h-12 w-auto" />
      <p className="font-serif text-6xl font-bold text-brand">404</p>
      <h1 className="mt-3 text-2xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-muted">Tautan yang kamu buka salah atau produknya sudah tidak ditampilkan.</p>
      <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn-brand flex-1">Ke Beranda</Link>
        <Link href="/katalog" className="btn-ghost flex-1">Lihat Katalog</Link>
      </div>
    </main>
  );
}
