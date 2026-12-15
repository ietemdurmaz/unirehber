import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

function getNormalizedSupabaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  try {
    return new URL(raw).origin;
  } catch {
    return raw.replace(/\/+$/, "");
  }
}

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    getNormalizedSupabaseUrl(),
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim(),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Component içinde cookie yazılamadığında yoksayılır.
          }
        },
      },
    }
  );
}
