import { notFound } from "next/navigation";
import { ProdukForm } from "@/components/admin/produk-form";
import { getProdukAdmin, listKategoriAdmin, nomorKodeTerbesar } from "@/lib/admin-data";

export const metadata = { title: "Edit Produk" };

export default async function Ubah({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [produk, kategori, n] = await Promise.all([getProdukAdmin(id), listKategoriAdmin(), nomorKodeTerbesar()]);
  if (!produk) notFound();
  return <ProdukForm produk={produk} kategori={kategori} nomorTerbesar={n} />;
}
