import { z } from "zod";
import { jenisFurniture, SEMUA_FINISHING } from "../config";

export function normalisasiWa(input: string): string | null {
  const s = input.replace(/[\s\-().]/g, "");
  const m = s.match(/^(?:\+?62|0)(8\d{8,12})$/);
  return m ? `62${m[1]}` : null;
}

const PESAN_NOMOR = "Nomor WhatsApp belum benar. Contoh: 0812 3456 7890";
const PESAN_UKURAN = "Isi ukuran dalam cm";

export const finishingSchema = z.enum(SEMUA_FINISHING, { errorMap: () => ({ message: "Pilih finishing" }) });

export const namaSchema = z
  .string()
  .trim()
  .min(2, "Nama wajib diisi")
  .max(60, "Nama maksimal 60 karakter");

export const waSchema = z
  .string()
  .refine((v) => normalisasiWa(v) !== null, { message: PESAN_NOMOR })
  .transform((v) => normalisasiWa(v) as string);

const angkaCm = z.preprocess(
  (v) => {
    if (typeof v === "string") {
      const t = v.trim().replace(",", ".");
      return t === "" ? NaN : Number(t);
    }
    return v;
  },
  z.number({ invalid_type_error: PESAN_UKURAN, required_error: PESAN_UKURAN }).gt(0, PESAN_UKURAN).max(1000, PESAN_UKURAN),
);

export const jumlahSchema = z.coerce.number().int().min(1).max(99);

export const pesananKatalogSchema = z.object({
  produkId: z.string().uuid(),
  finishing: finishingSchema,
  jumlah: jumlahSchema,
  nama: namaSchema,
  noWhatsapp: waSchema,
  kunciIdempoten: z.string().uuid(),
  website: z.string().optional(),
});

export const REFERENSI_PATH = /^[0-9a-f-]{36}\.(jpg|png)$/;

// Ukuran boleh kosong (mis. saat memilih survei); diwajibkan lewat superRefine di bawah
const angkaCmOpsional = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  angkaCm.optional(),
);

export const metodeUkurSchema = z.enum(["sendiri", "survei"]);

export const pesananCustomSchema = z
  .object({
    nama: namaSchema,
    noWhatsapp: waSchema,
    jenis: z.enum(jenisFurniture, { errorMap: () => ({ message: "Pilih jenis furniture" }) }),
    metodeUkur: metodeUkurSchema.default("sendiri"),
    panjang: angkaCmOpsional,
    lebar: angkaCmOpsional,
    tinggi: angkaCmOpsional,
    alamatSurvei: z.string().trim().max(200, "Alamat maksimal 200 karakter").optional(),
    finishing: finishingSchema,
    catatan: z.string().trim().max(500, "Catatan maksimal 500 karakter").optional(),
    referensiPath: z.string().regex(REFERENSI_PATH).optional().or(z.literal("")),
    kunciIdempoten: z.string().uuid(),
    website: z.string().optional(),
  })
  .superRefine((d, ctx) => {
    if (d.metodeUkur === "sendiri") {
      for (const k of ["panjang", "lebar", "tinggi"] as const) {
        if (d[k] === undefined) ctx.addIssue({ code: "custom", path: [k], message: PESAN_UKURAN });
      }
    } else if (!d.alamatSurvei || d.alamatSurvei.length < 10) {
      ctx.addIssue({ code: "custom", path: ["alamatSurvei"], message: "Isi alamat lokasi survei (jalan, kecamatan, kota)" });
    }
  });

export const uploadReferensiSchema = z.object({
  tipe: z.enum(["image/jpeg", "image/png"], { errorMap: () => ({ message: "Gambar harus JPG atau PNG, maksimal 5 MB" }) }),
  ukuran: z.number().int().positive().max(5 * 1024 * 1024, "Gambar harus JPG atau PNG, maksimal 5 MB"),
});

export const ubahStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["diterima", "menunggu_konfirmasi", "produksi", "finishing", "siap_dikirim", "selesai"]),
  catatan: z.string().trim().max(200, "Catatan maksimal 200 karakter").optional(),
});