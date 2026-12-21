import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON, SUPABASE_URL } from "./env";

/** Klien anon tanpa cookie untuk data publik (katalog), aman untuk ISR. */
export function createAnonClient() {
  return createClient(SUPABASE_URL, SUPABASE_ANON, { auth: { persistSession: false } });
}
