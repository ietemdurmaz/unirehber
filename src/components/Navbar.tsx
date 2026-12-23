"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { LISTING_LINKS } from "@/data/nav";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { ROLE_HIERARCHY, UserRole, hasMinimumRole } from "@/types/roles";

const PRIMARY_LINKS = [
  { href: "/ev-sahipleri", label: "Ev Sahipleri" },
  { href: "/guvenlik", label: "Güvenlik" },
  { href: "/iletisim", label: "İletişim" },
];

const LISTING_PATHS = ["/kesfet", "/barinma", "/is-ilanlari", "/rehber", "/ilan"];

const menuItem =
  "flex min-h-10 items-center rounded px-2.5 text-sm text-ink hover:bg-paper-3";
const mobileItem = "flex min-h-12 items-center text-[15px] text-ink hover:text-ink-2";

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState<null | "listings" | "account" | "mobile">(null);
  const [username, setUsername] = useState<string | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [logoutError, setLogoutError] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpen(null);
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      // Menu items unmount on close; hand focus back to the toggle instead of dropping it to <body>.
      const toggle = barRef.current?.querySelector<HTMLButtonElement>("button[aria-expanded='true']");
      toggle?.focus();
      setOpen(null);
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
        typeof user.user_metadata?.username === "string" ? user.user_metadata.username : null;
      setUsername(profile?.username || metaUsername || `uye_${user.id.slice(0, 6)}`);
      setFullName(
        profile?.full_name ||
          (typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : null)
      );
      const role = profile?.role;
      setUserRole(typeof role === "string" && role in ROLE_HIERARCHY ? (role as UserRole) : "student");
    }

    loadUser().catch(() => {
      // Network failure: stay in the signed-out view; protected pages still check on their own.
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadUser().catch(() => {});
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLogoutError(false);
    setLoggingOut(true);
    const { error } = await createClient().auth.signOut();
    setLoggingOut(false);
    if (error) {
      setLogoutError(true);
      return;
    }
    setUsername(null);
    setFullName(null);
    setUserRole(null);
    setOpen(null);
    router.push("/");
    router.refresh();
  };

  const toggle = (menu: "listings" | "account" | "mobile") =>
    setOpen((prev) => (prev === menu ? null : menu));

  const canPublish = userRole ? hasMinimumRole(userRole, "publisher") : false;
  const canAccessAdmin = userRole ? hasMinimumRole(userRole, "moderator") : false;
  const logoutLabel = loggingOut ? "Çıkış yapılıyor…" : "Çıkış yap";
  const publishHref = canPublish ? "/ilan-ekle" : "/ev-sahipleri#basvuru";
  const initial = (fullName || username || "Ü").charAt(0).toLocaleUpperCase("tr-TR");
  const listingsActive = LISTING_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const navLink = (active: boolean) =>
    cn(
      "flex h-8 items-center rounded-md px-3 text-sm transition-colors duration-150",
      active ? "text-ink" : "text-ink-2 hover:bg-paper-3 hover:text-ink"
    );

  return (
    <header
      ref={barRef}
      // Any link click inside the bar navigates away: close open menus.
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) setOpen(null);
      }}
      className="sticky top-0 z-40 border-b border-line bg-paper pt-[env(safe-area-inset-top,0px)]"
    >
      <div className="shell flex h-16 items-center gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 text-[17px] font-semibold tracking-[-0.04em] text-ink hover:text-ink-2 max-lg:min-h-11"
          translate="no"
          aria-label="ÜniAlo ana sayfa"
        >
          <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-ink text-[13px] font-semibold tracking-normal text-paper">
            Ü
          </span>
          ÜniAlo
        </Link>

        <nav aria-label="Ana menü" className="ml-3 hidden items-center gap-0.5 lg:flex">
          <div className="relative">
            <button
              type="button"
              onClick={() => toggle("listings")}
              aria-expanded={open === "listings"}
              aria-controls="ilanlar-menusu"
              className={cn(navLink(listingsActive), "gap-1.5")}
            >
              İlanlar
              <Chevron open={open === "listings"} />
            </button>
            {open === "listings" && (
              <ul
                id="ilanlar-menusu"
                className="absolute left-0 top-full mt-2 w-56 rounded-md border border-line-2 bg-surface p-1 shadow-[0_4px_12px_rgba(0,0,0,0.06)]"
              >
                {LISTING_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={menuItem}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {PRIMARY_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={navLink(active)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {username ? (
            <div className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => toggle("account")}
                aria-expanded={open === "account"}
                aria-controls="hesap-menusu"
                className="flex h-8 items-center gap-2 rounded-md px-2 text-sm text-ink hover:bg-paper-3"
              >
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs font-medium text-paper"
                >
                  {initial}
                </span>
                <span className="max-w-[9rem] truncate text-ink-2">@{username}</span>
                <Chevron open={open === "account"} />
              </button>
              {open === "account" && (
                <div
                  id="hesap-menusu"
                  className="absolute right-0 top-full mt-2 w-64 rounded-md border border-line-2 bg-surface p-1 shadow-[0_4px_12px_rgba(0,0,0,0.06)]"
                >
                  <div className="border-b border-line px-3 pb-3 pt-2">
                    <p className="truncate text-sm font-medium text-ink">{fullName || `@${username}`}</p>
                    {userRole && (
                      <p className="font-mono text-xs text-ink-2">{ROLE_HIERARCHY[userRole].label}</p>
                    )}
                  </div>
                  <div className="py-1">
                    <Link href="/profil" className={menuItem}>
                      Profilim ve favorilerim
                    </Link>
                    {canPublish && (
                      <Link href="/ilan-ekle" className={menuItem}>
                        Yeni ilan ver
                      </Link>
                    )}
                    {canAccessAdmin && (
                      <Link href="/admin" className={menuItem}>
                        Yönetim paneli
                      </Link>
                    )}
                  </div>
                  <div className="border-t border-line pt-1">
                    <button type="button" onClick={handleLogout} disabled={loggingOut} className={cn(menuItem, "w-full text-left")}>
                      {logoutLabel}
                    </button>
                    {logoutError && (
                      <p role="alert" className="px-3 pb-2 text-sm text-danger">
                        Çıkış yapılamadı. Bağlantını kontrol edip tekrar dene.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link href="/giris" className={cn(navLink(pathname === "/giris"), "hidden lg:flex")}>
              Giriş yap
            </Link>
          )}

          <Link href={publishHref} className={buttonVariants({ size: "sm" })}>
            İlan Ver
          </Link>

          <button
            type="button"
            onClick={() => toggle("mobile")}
            aria-expanded={open === "mobile"}
            aria-controls="mobil-menu"
            className="flex h-8 items-center gap-2 rounded-md border border-line-strong px-3 text-sm text-ink hover:bg-paper-3 lg:hidden"
          >
            {open === "mobile" ? "Kapat" : "Menü"}
          </button>
        </div>
      </div>

      {open === "mobile" && (
        <nav
          id="mobil-menu"
          aria-label="Mobil menü"
          className="max-h-[calc(100dvh-var(--nav-h))] overflow-y-auto overscroll-contain border-t border-line bg-paper lg:hidden"
        >
          <div className="shell pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] pt-2">
            <p className="pt-3 font-mono text-xs text-ink-3">İlanlar</p>
            <ul className="mt-1 border-t border-line">
              {LISTING_LINKS.map((item) => (
                <li key={item.href} className="border-b border-line">
                  <Link href={item.href} className={mobileItem}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-4 border-t border-line">
              {PRIMARY_LINKS.map((item) => (
                <li key={item.href} className="border-b border-line">
                  <Link href={item.href} className={mobileItem}>
                    {item.label}
                  </Link>
                </li>
              ))}
              {canAccessAdmin && (
                <li className="border-b border-line">
                  <Link href="/admin" className={mobileItem}>
                    Yönetim paneli
                  </Link>
                </li>
              )}
            </ul>

            <div className="mt-5 flex gap-2">
              {username ? (
                <>
                  <Link href="/profil" className={cn(buttonVariants({ variant: "outline" }), "flex-1 truncate")}>
                    @{username}
                  </Link>
                  <button type="button" onClick={handleLogout} disabled={loggingOut} className={buttonVariants({ variant: "ghost" })}>
                    {logoutLabel}
                  </button>
                </>
              ) : (
                <>
                  <Link href="/giris" className={cn(buttonVariants({ variant: "outline" }), "flex-1")}>
                    Giriş yap
                  </Link>
                  <Link href="/kayit" className={cn(buttonVariants({ variant: "ink" }), "flex-1")}>
                    Hesap aç
                  </Link>
                </>
              )}
            </div>
            {logoutError && (
              <p role="alert" className="mt-3 text-sm text-danger">
                Çıkış yapılamadı. Bağlantını kontrol edip tekrar dene.
              </p>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
