import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";
import { getSemuaSlug } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statis = ["", "/katalog", "/custom", "/lacak", "/kontak", "/kebijakan-privasi"].map((p) => ({
    url: `${siteConfig.url}${p}`,
    lastModified: new Date(),
  }));
  const produk = (await getSemuaSlug()).map((p) => ({
    url: `${siteConfig.url}/katalog/${p.slug}`,
    lastModified: p.diperbarui ? new Date(p.diperbarui) : new Date(),
  }));
  return [...statis, ...produk];
}
