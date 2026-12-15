"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ROLE_HIERARCHY, UserRole, hasMinimumRole } from "@/types/roles";

const NAV_ITEMS = [
  { href: "/kesfet", label: "Keşfet" },
  { href: "/barinma?tur=ev-oda", label: "Ev & Oda" },
  { href: "/barinma?tur=yurt", label: "Yurtlar" },
  { href: "/is-ilanlari", label: "Part-Time İşler" },
  { href: "/rehber", label: "Şehir Rehberi" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;

      if (!user) {
        setUsername(null);
        setFullName(null);
        setUserRole(null);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("username, full_name, role")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      const metaUsername =
        typeof user.user_metadata?.username === "string"
          ? user.user_metadata.username
          : null;
      const fallbackHandle = `uye_${user.id.slice(0, 6)}`;

      setUsername(profile?.username || metaUsername || fallbackHandle);
      setFullName(
        profile?.full_name ||
          (typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : null)
      );
      setUserRole((profile?.role as UserRole | undefined) ?? "student");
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
    setUsername(null);
    setFullName(null);
    setUserRole(null);
    setDropdownOpen(false);
    router.push("/");
    router.refresh();
  };

  const canPublish = userRole ? hasMinimumRole(userRole, "publisher") : false;
  const canAccessAdmin = userRole ? hasMinimumRole(userRole, "moderator") : false;
  const avatarInitial = (fullName || username || "U").charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            UniRehber
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const base = item.href.split("?")[0];
            const isActive = pathname === base && base !== "/barinma";
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href={canPublish ? "/ilan-ekle" : "/basvuru"}
            className="rounded-lg border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
          >
            {canPublish ? "+ İlan Yayınla" : "Yayınlayıcı Ol"}
          </Link>

          {username ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-3.5 text-sm font-semibold text-slate-800 transition hover:border-blue-300"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                  {avatarInitial}
                </span>
                <span className="max-w-[130px] truncate">@{username}</span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {fullName || `@${username}`}
                    </p>
                    <p className="truncate text-xs text-slate-500">@{username}</p>
                    {userRole && (
                      <span
                        className={`mt-1.5 inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${ROLE_HIERARCHY[userRole].badgeClass}`}
                      >
                        {ROLE_HIERARCHY[userRole].label}
                      </span>
                    )}
                  </div>

                  <div className="py-1 text-sm">
                    <Link
                      href="/profil"
                      onClick={() => setDropdownOpen(false)}
                      className="block rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Profilim &amp; Favorilerim
                    </Link>
                    {!canPublish && (
                      <Link
                        href="/basvuru"
                        onClick={() => setDropdownOpen(false)}
                        className="block rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Yayınlayıcı Başvurusu
                      </Link>
                    )}
                    {canPublish && (
                      <Link
                        href="/ilan-ekle"
                        onClick={() => setDropdownOpen(false)}
                        className="block rounded-xl px-3 py-2 font-semibold text-blue-700 hover:bg-blue-50"
                      >
                        Yeni İlan Yayınla
                      </Link>
                    )}
                    {canAccessAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="block rounded-xl px-3 py-2 font-semibold text-slate-900 hover:bg-slate-100"
                      >
                        Yönetim Paneli
                      </Link>
                    )}
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      Çıkış Yap
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/giris"
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Giriş Yap
              </Link>
              <Link
                href="/kayit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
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
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 lg:hidden"
        >
          {menuOpen ? "Kapat" : "Menü"}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1 text-sm font-semibold text-slate-700">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 hover:bg-slate-50"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={canPublish ? "/ilan-ekle" : "/basvuru"}
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-blue-700 hover:bg-blue-50"
            >
              {canPublish ? "+ İlan Yayınla" : "Yayınlayıcı Ol"}
            </Link>
            {canAccessAdmin && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-slate-900 hover:bg-slate-100"
              >
                Yönetim Paneli
              </Link>
            )}

            <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
              {username ? (
                <>
                  <Link
                    href="/profil"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-xl bg-blue-50 py-2.5 text-center text-sm font-semibold text-blue-700"
                  >
                    @{username}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      handleLogout();
                    }}
                    className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-600"
                  >
                    Çıkış
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/giris"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-xl border border-slate-200 py-2.5 text-center text-slate-700"
                  >
                    Giriş Yap
                  </Link>
                  <Link
                    href="/kayit"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-xl bg-blue-600 py-2.5 text-center text-white"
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
