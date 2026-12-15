"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { UserRole, hasMinimumRole } from "@/types/roles";

export function Navbar() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;

      if (!user) {
        setUserEmail(null);
        setUserRole(null);
        return;
      }

      setUserEmail(user.email ?? null);
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (active) {
        setUserRole((profile?.role as UserRole | undefined) ?? "student");
      }
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUserEmail(null);
    setUserRole(null);
    router.push("/");
    router.refresh();
  };

  const canAccessAdmin = userRole ? hasMinimumRole(userRole, "moderator") : false;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold tracking-tight text-white">
            UR
          </span>
          <span className="text-base font-bold tracking-tight">UniRehber</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <Link href="/barinma" className="transition hover:text-slate-900">
            Ev &amp; Yurt
          </Link>
          <Link href="/is-ilanlari" className="transition hover:text-slate-900">
            Part-Time İşler
          </Link>
          <Link href="/ilan-ekle" className="transition hover:text-slate-900">
            İlan Ver
          </Link>
          {canAccessAdmin && (
            <Link
              href="/admin"
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-900 transition hover:bg-slate-200"
            >
              Yönetim
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {userEmail ? (
            <>
              <span className="max-w-[160px] truncate text-xs text-slate-500">
                {userEmail}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Çıkış Yap
              </button>
            </>
          ) : (
            <>
              <Link
                href="/giris"
                className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
              >
                Giriş Yap
              </Link>
              <Link
                href="/kayit"
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Kayıt Ol
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Menüyü aç veya kapat"
          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 md:hidden"
        >
          {menuOpen ? "Kapat" : "Menü"}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-slate-700">
            <Link href="/barinma" onClick={() => setMenuOpen(false)}>
              Ev &amp; Yurt
            </Link>
            <Link href="/is-ilanlari" onClick={() => setMenuOpen(false)}>
              Part-Time İşler
            </Link>
            <Link href="/ilan-ekle" onClick={() => setMenuOpen(false)}>
              İlan Ver
            </Link>
            {canAccessAdmin && (
              <Link href="/admin" onClick={() => setMenuOpen(false)}>
                Yönetim Paneli
              </Link>
            )}
            <div className="mt-2 flex gap-2 border-t border-slate-100 pt-3">
              {userEmail ? (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full rounded-xl border border-slate-200 py-2 text-center text-sm font-semibold text-slate-700"
                >
                  Çıkış Yap
                </button>
              ) : (
                <>
                  <Link
                    href="/giris"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-xl border border-slate-200 py-2 text-center text-slate-700"
                  >
                    Giriş Yap
                  </Link>
                  <Link
                    href="/kayit"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-xl bg-slate-900 py-2 text-center font-semibold text-white"
                  >
                    Kayıt Ol
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
