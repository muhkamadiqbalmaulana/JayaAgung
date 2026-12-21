import { z } from "zod";
import { SEMUA_FINISHING } from "../config";

const ukuranOpsional = z.preprocess((v) => {
  if (v === null || v === undefined) return undefined;
  if (typeof v === "string") {
    const t = v.trim().replace(",", ".");
    return t === "" ? undefined : Number(t);
  }
  return v;
}, z.number().gt(0).max(1000).optional());

export const produkSchema = z
  .object({
    id: z.string().uuid().optional(),
    nama: z.string().trim().min(2, "Nama produk wajib diisi").max(80, "Nama produk maksimal 80 karakter"),
    kode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9-]+$/, "Kode hanya huruf besar, angka, dan tanda hubung")
      .min(2, "Kode wajib diisi"),
    kategoriId: z.string().uuid("Pilih kategori"),
    deskripsi: z.string().trim().max(2000).optional(),
    ukuranP: ukuranOpsional,
    ukuranL: ukuranOpsional,
    ukuranT: ukuranOpsional,
    finishing: z.array(z.enum(SEMUA_FINISHING)).min(1, "Pilih minimal satu finishing"),
    aktif: z.boolean(),
    terlaris: z.boolean(),
    unggulan: z.boolean(),
    foto: z.array(z.string().min(1)).max(10),
  })
  .superRefine((v, ctx) => {
    const terisi = [v.ukuranP, v.ukuranL, v.ukuranT].filter((x) => x !== undefined).length;
    if (terisi !== 0 && terisi !== 3) {
      ctx.addIssue({ code: "custom", path: ["ukuranP"], message: "Isi ketiga ukuran atau kosongkan semuanya" });
    }
  });

export const kategoriSchema = z.object({
  id: z.string().uuid().optional(),
  nama: z.string().trim().min(2, "Nama kategori wajib diisi").max(40, "Nama kategori maksimal 40 karakter"),
});

export const emailSchema = z.string().trim().email("Format email belum benar");
export const sandiBaruSchema = z.string().min(8, "Kata sandi minimal 8 karakter");
