export function normalisasiKode(input: string) {
  return input.trim().toUpperCase().replace(/[—–]/g, "-").replace(/\s+/g, "");
}

export const KODE_REGEX = /^(JL|CR)-\d{4}-\d{3,4}$/;
export const PESAN_KODE = "Format kode tidak sesuai. Contoh: JL-2611-018";
