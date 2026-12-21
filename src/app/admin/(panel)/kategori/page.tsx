import { KategoriManager } from "@/components/admin/kategori-manager";
import { listKategoriAdmin } from "@/lib/admin-data";

export const metadata = { title: "Kategori" };

export default async function KategoriAdmin() {
  return <KategoriManager items={await listKategoriAdmin()} />;
}
