import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/env";
import { UserRole, hasMinimumRole } from "@/types/roles";

// UX gate only: RLS in Postgres is the real authorization.
const AUTH_REQUIRED = ["/ilan-ekle", "/profil", "/basvuru", "/admin"];
const STAFF_ONLY = ["/admin"];

function matches(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function isUserRole(value: unknown): value is UserRole {
  return (
    value === "founder" ||
    value === "admin" ||
    value === "moderator" ||
    value === "publisher" ||
    value === "student"
  );
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  let authHeaders: Record<string, string> = {};

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
        // Cache headers arrive only on the first setAll call; keep them across later calls.
        authHeaders = { ...authHeaders, ...headers };
        Object.entries(authHeaders).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // getClaims verifies the JWT and refreshes an expired session; never trust getSession here.
  const { data } = await supabase.auth.getClaims();
  const userId = typeof data?.claims?.sub === "string" ? data.claims.sub : null;
  const { pathname, search } = request.nextUrl;

  const redirectTo = (path: string) => {
    const redirect = NextResponse.redirect(new URL(path, request.url));
    // Keep refreshed/cleared auth cookies and their no-store headers on the redirect.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    Object.entries(authHeaders).forEach(([key, value]) => redirect.headers.set(key, value));
    return redirect;
  };

  if (!userId && matches(pathname, AUTH_REQUIRED)) {
    return redirectTo(`/giris?next=${encodeURIComponent(pathname + search)}`);
  }

  if (userId && matches(pathname, STAFF_ONLY)) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();
    // Fail closed: lookup error or missing profile means no admin access.
    const role = !error && isUserRole(profile?.role) ? profile.role : null;
    if (!role || !hasMinimumRole(role, "moderator")) {
      return redirectTo("/");
    }
  }

  return response;
}

export const config = {
  matcher: [
    // Every page except static assets and image optimizer output.
    "/((?!_next/static|_next/image|favicon.ico|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$).*)",
  ],
};
