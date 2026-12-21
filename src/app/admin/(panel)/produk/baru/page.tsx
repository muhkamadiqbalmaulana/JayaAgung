import { ProdukForm } from "@/components/admin/produk-form";
import { listKategoriAdmin, nomorKodeTerbesar } from "@/lib/admin-data";

export const metadata = { title: "Tambah Produk" };

export default async function Baru() {
  const [kategori, n] = await Promise.all([listKategoriAdmin(), nomorKodeTerbesar()]);
  return <ProdukForm kategori={kategori} nomorTerbesar={n} />;
}
