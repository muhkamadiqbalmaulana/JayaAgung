import { WhatsAppIcon } from "@/components/ui/icons";
import { konsultasiUrl } from "@/lib/wa";

/** FAB hanya di Beranda (GLB-03). Di mobile berada di atas tab bar. */
export function WaFab() {
  return (
    <a
      href={konsultasiUrl()}
      aria-label="Konsultasi via WhatsApp"
      className="fixed bottom-[76px] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-wa text-white shadow-sheet transition hover:bg-wa-dark active:scale-95 md:bottom-8 md:right-8"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
