import { Dashboard } from "@/components/admin/dashboard";
import { ringkasanAdmin } from "@/lib/admin-data";

export const metadata = { title: "Ringkasan" };

export default async function Ringkasan() {
  const r = await ringkasanAdmin();
  return <Dashboard stat={{ masuk: r.masuk, proses: r.proses, selesai: r.selesai, belum: r.belumDiproses }} terbaru={r.terbaru} />;
}
