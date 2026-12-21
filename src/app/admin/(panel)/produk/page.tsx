import Link from "next/link";
import { Plus } from "lucide-react";
import { ProdukTable } from "@/components/admin/produk-table";
import { listKategoriAdmin, listProdukAdmin } from "@/lib/admin-data";

export const metadata = { title: "Produk" };

export default async function ProdukAdmin() {
  const [produk, kategori] = await Promise.all([listProdukAdmin(), listKategoriAdmin()]);
  return (
    <div>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h1 className="hidden text-[30px] font-bold lg:block">Produk</h1>
          <p className="text-[14px] text-muted lg:mt-1">{produk.length} desain</p>
        </div>
        <Link href="/admin/produk/baru" className="btn-brand hidden lg:inline-flex"><Plus className="h-5 w-5" /> Tambah Produk</Link>
      </div>
      <ProdukTable produk={produk} kategori={kategori} />
    </div>
  );
}
