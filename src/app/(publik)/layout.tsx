import { SiteHeader } from "@/components/publik/site-header";
import { SiteFooter } from "@/components/publik/site-footer";
import { TabBar } from "@/components/publik/tab-bar";

export default function PublikLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#utama" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-white">
        Lewati ke konten
      </a>
      <SiteHeader />
      <main id="utama" className="flex-1">{children}</main>
      <SiteFooter />
      <TabBar />
    </div>
  );
}