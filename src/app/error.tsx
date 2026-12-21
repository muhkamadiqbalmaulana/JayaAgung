"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="font-serif text-6xl font-bold text-brand">500</p>
      <h1 className="mt-3 text-2xl font-bold">Maaf, ada gangguan</h1>
      <p className="mt-2 text-muted">Isianmu aman. Coba lagi sebentar lagi.</p>
      <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
        <button onClick={reset} className="btn-brand flex-1">Coba lagi</button>
        <Link href="/" className="btn-ghost flex-1">Ke Beranda</Link>
        <Link href="/katalog" className="btn-ghost flex-1">Katalog</Link>
      </div>
    </main>
  );
}
