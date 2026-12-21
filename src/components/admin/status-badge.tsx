import { statusRingkas } from "@/lib/config";
import type { StatusPesanan } from "@/lib/types";

export function StatusBadge({ status }: { status: StatusPesanan }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-badge px-3 py-1 text-xs font-semibold text-badge-text">
      {statusRingkas[status]}
    </span>
  );
}
