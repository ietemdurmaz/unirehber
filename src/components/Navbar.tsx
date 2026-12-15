"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ROLE_HIERARCHY, UserRole, hasMinimumRole } from "@/types/roles";

const NAV_ITEMS = [
  { href: "/kesfet", label: "Keşfet" },
  { href: "/barinma?tur=ev-oda", label: "Ev ve oda" },
  { href: "/barinma?tur=yurt", label: "Yurtlar" },
  { href: "/is-ilanlari", label: "Part-time iş" },
  { href: "/rehber", label: "Şehir rehberi" },
];

const menuLink =
  "flex min-h-11 items-center rounded-sm px-3 text-[15px] font-medium text-ink hover:bg-paper";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      // Menu items unmount on close; hand focus back to the toggle instead of dropping it to <body>.
      const focused = document.activeElement;
      if (focused && dropdownRef.current?.contains(focused)) accountButtonRef.current?.focus();
      if (focused && mobileMenuRef.current?.contains(focused)) menuButtonRef.current?.focus();
      setDropdownOpen(false);
      setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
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
  const avatarInitial = (fullName || username || "U").charAt(0).toLocaleUpperCase("tr-TR");
  const publishHref = canPublish ? "/ilan-ekle" : "/basvuru";
  const publishLabel = canPublish ? "İlan yayınla" : "Yayınlayıcı ol";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="shrink-0 rounded-sm bg-placard px-2.5 py-1 font-display text-[26px] text-ink"
        >
          UniRehber
        </Link>

        <nav aria-label="Ana menü" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const base = item.href.split("?")[0];
            const isActive = pathname === base && base !== "/barinma";
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-11 items-center border-b-[3px] px-3 text-[15px] font-medium transition-colors ${
                  isActive
                    ? "border-ink text-ink"
                    : "border-transparent text-ink-2 hover:border-line-strong hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href={publishHref}
            className="flex h-11 items-center rounded-sm px-3 text-[15px] font-semibold text-ink underline decoration-placard decoration-[3px] hover:bg-paper"
          >
            {publishLabel}
          </Link>

          {username ? (
            <div className="relative" ref={dropdownRef}>
              <button
                ref={accountButtonRef}
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                aria-controls="hesap-menusu"
                className="flex h-11 items-center gap-2 rounded-sm border border-line py-1 pl-1.5 pr-3 text-sm font-semibold text-ink transition-colors hover:border-ink"
              >
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 items-center justify-center rounded-sm bg-ink text-sm font-bold text-placard"
                >
                  {avatarInitial}
                </span>
                <span className="max-w-[130px] truncate">@{username}</span>
              </button>

              {dropdownOpen && (
                <div
                  id="hesap-menusu"
                  className="absolute right-0 mt-2 w-64 rounded-md border border-line bg-surface p-2 shadow-pop"
                >
                  <div className="border-b border-line px-3 pb-3 pt-2">
                    <p className="truncate font-semibold text-ink">{fullName || `@${username}`}</p>
                    <p className="truncate text-sm text-ink-3">@{username}</p>
                    {userRole && (
                      <span
                        className={`mt-2 inline-flex rounded-sm border px-2 py-0.5 text-xs font-semibold ${ROLE_HIERARCHY[userRole].badgeClass}`}
                      >
                        {ROLE_HIERARCHY[userRole].label}
                      </span>
                    )}
                  </div>

                  <div className="py-1">
                    <Link href="/profil" onClick={() => setDropdownOpen(false)} className={menuLink}>
                      Profilim ve favorilerim
                    </Link>
                    {!canPublish && (
                      <Link href="/basvuru" onClick={() => setDropdownOpen(false)} className={menuLink}>
                        Yayınlayıcı başvurusu
                      </Link>
                    )}
                    {canPublish && (
                      <Link href="/ilan-ekle" onClick={() => setDropdownOpen(false)} className={menuLink}>
                        Yeni ilan yayınla
                      </Link>
                    )}
                    {canAccessAdmin && (
                      <Link href="/admin" onClick={() => setDropdownOpen(false)} className={menuLink}>
                        Yönetim paneli
                      </Link>
                    )}
                  </div>

                  <div className="border-t border-line pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex min-h-11 w-full items-center rounded-sm px-3 text-left text-[15px] font-medium text-signal hover:bg-signal-soft"
                    >
                      Çıkış yap
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/giris"
                className="flex h-11 items-center rounded-sm px-3 text-[15px] font-semibold text-ink hover:bg-paper"
              >
                Giriş yap
              </Link>
              <Link
                href="/kayit"
                className="flex h-11 items-center rounded-sm bg-ink px-4 text-[15px] font-semibold text-surface transition-colors hover:bg-ink-2"
              >
                Kayıt ol
              </Link>
            </>
          )}
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobil-menu"
          className="flex h-11 items-center gap-2 rounded-sm border border-ink px-3 text-sm font-semibold text-ink lg:hidden"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen ? <path d="M4 4l12 12M16 4L4 16" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
          </svg>
          {menuOpen ? "Kapat" : "Menü"}
        </button>
      </div>

      {menuOpen && (
        <nav
          ref={mobileMenuRef}
          id="mobil-menu"
          aria-label="Mobil menü"
          className="border-t border-line bg-surface px-4 pb-5 pt-3 lg:hidden"
        >
          <div className="flex flex-col">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-12 items-center border-b border-line text-base font-medium text-ink"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={publishHref}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-12 items-center border-b border-line text-base font-semibold text-ink underline decoration-placard decoration-[3px]"
            >
              {publishLabel}
            </Link>
            {canAccessAdmin && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-12 items-center border-b border-line text-base font-medium text-ink"
              >
                Yönetim paneli
              </Link>
            )}

            <div className="mt-4 flex gap-2">
              {username ? (
                <>
                  <Link
                    href="/profil"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-12 flex-1 items-center justify-center truncate rounded-sm bg-placard px-3 font-semibold text-ink"
                  >
                    @{username}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      handleLogout();
                    }}
                    className="min-h-12 rounded-sm border border-signal px-4 font-semibold text-signal"
                  >
                    Çıkış
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/giris"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-12 flex-1 items-center justify-center rounded-sm border border-ink font-semibold text-ink"
                  >
                    Giriş yap
                  </Link>
                  <Link
                    href="/kayit"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-12 flex-1 items-center justify-center rounded-sm bg-ink font-semibold text-surface"
                  >
                    Kayıt ol
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
