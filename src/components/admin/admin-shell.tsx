"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, ClipboardList, LayoutDashboard, LogOut, Package, Plus, Tags } from "lucide-react";
import { useState } from "react";
import { logoutAdmin } from "@/actions/admin";
import { Sheet } from "@/components/ui/sheet";

const menu = [
  { href: "/admin", label: "Ringkasan", Icon: LayoutDashboard },
  { href: "/admin/produk", label: "Produk", Icon: Package },
  { href: "/admin/kategori", label: "Kategori", Icon: Tags },
  { href: "/admin/pesanan", label: "Pesanan", Icon: ClipboardList },
];

const aktif = (p: string, h: string) => (h === "/admin" ? p === "/admin" : p.startsWith(h));

function Keluar({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Keluar dari admin?">
      <p className="text-muted">Sesimu akan berakhir dan kamu perlu masuk lagi.</p>
      <form action={logoutAdmin} className="mt-5 flex gap-3">
        <button type="button" onClick={onClose} className="btn-ghost flex-1">Batal</button>
        <button type="submit" className="btn-danger flex-1">Keluar</button>
      </form>
    </Sheet>
  );
}

export function AdminShell({ nama, children }: { nama: string; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [keluar, setKeluar] = useState(false);

  const detail = /^\/admin\/(produk\/.+|pesanan\/.+)$/.test(path);
  const judulDetail = path.startsWith("/admin/pesanan/") ? "Detail Pesanan" : path === "/admin/produk/baru" ? "Tambah Produk" : "Edit Produk";
  const judul = path === "/admin" ? "Admin JatiLiving" : menu.find((m) => m.href !== "/admin" && path.startsWith(m.href))?.label ?? "Admin";
  const tambah = path === "/admin/produk" ? "/admin/produk/baru" : path === "/admin/kategori" ? "/admin/kategori?baru=1" : null;

  return (
    <div className="min-h-dvh lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-brand text-white lg:flex">
        <div className="px-6 pb-6 pt-8">
          <p className="font-serif text-[22px] font-bold leading-tight">Admin JatiLiving</p>
          <p className="mt-1 truncate text-xs text-white/70">{nama}</p>
        </div>
        <nav aria-label="Menu admin" className="flex-1 space-y-1 px-3">
          {menu.map(({ href, label, Icon }) => {
            const on = aktif(path, href);
            return (
              <Link key={href} href={href} aria-current={on ? "page" : undefined}
                className={`flex h-12 items-center gap-3 rounded-xl px-4 text-[15px] transition ${on ? "bg-white/15 font-bold" : "text-white/85 hover:bg-white/10"}`}>
                <Icon className="h-5 w-5" aria-hidden="true" /> {label}
              </Link>
            );
          })}
        </nav>
        <button onClick={() => setKeluar(true)} className="m-3 flex h-12 items-center gap-3 rounded-xl px-4 text-[15px] text-white/85 transition hover:bg-white/10">
          <LogOut className="h-5 w-5" aria-hidden="true" /> Keluar
        </button>
      </aside>

      <header className="lg:hidden">
        {detail ? (
          <div className="flex h-14 items-center border-b border-line bg-white px-2 pt-safe">
            <button type="button" aria-label="Kembali" onClick={() => (window.history.length > 1 ? router.back() : router.push("/admin"))}
              className="flex h-11 w-11 items-center justify-center rounded-full">
              <ChevronLeft className="h-6 w-6" />
            </button>
            <h1 className="flex-1 pr-11 text-center text-[17px] font-bold">{judulDetail}</h1>
          </div>
        ) : (
          <div className="flex min-h-[72px] items-center justify-between rounded-b-[24px] bg-brand px-5 pb-3 pt-safe text-white">
            <h1 className="font-serif text-[22px] font-bold">{judul}</h1>
            {tambah ? (
              <Link href={tambah} aria-label={path === "/admin/produk" ? "Tambah produk" : "Tambah kategori"}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20">
                <Plus className="h-6 w-6" />
              </Link>
            ) : path === "/admin" ? (
              <button type="button" onClick={() => setKeluar(true)} aria-label="Keluar" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20">
                <LogOut className="h-5 w-5" />
              </button>
            ) : null}
          </div>
        )}
      </header>

      <main className={`mx-auto max-w-[1100px] px-4 py-5 lg:px-10 lg:py-9 ${detail ? "pb-8" : "pb-28 lg:pb-9"}`}>{children}</main>

      {!detail && (
        <nav aria-label="Navigasi admin" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom,0px)] lg:hidden">
          <ul className="grid grid-cols-4">
            {menu.map(({ href, label, Icon }) => {
              const on = aktif(path, href);
              return (
                <li key={href}>
                  <Link href={href} aria-current={on ? "page" : undefined}
                    className={`flex h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] ${on ? "font-bold text-brand" : "font-medium text-muted"}`}>
                    <Icon className="h-6 w-6" strokeWidth={on ? 2.2 : 1.7} aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
      <Keluar open={keluar} onClose={() => setKeluar(false)} />
    </div>
  );
}
