import { createBrowserClient } from "@supabase/ssr";

function getNormalizedSupabaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  try {
    return new URL(raw).origin;
  } catch {
    return raw.replace(/\/+$/, "");
  }
}

export function createClient() {
  return createBrowserClient(
    getNormalizedSupabaseUrl(),
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim()
  );
}
