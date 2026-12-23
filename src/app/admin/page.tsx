"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  FieldError,
  FieldErrors,
  Input,
  NativeSelect,
  Textarea,
  errorProps,
  focusFirstInvalid,
} from "@/components/ui/input";
import { PILOT_CITIES, formatPrice } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
import { LIMITS, cleanText, validatePrice } from "@/lib/validation";
import { ROLE_HIERARCHY, UserRole, hasMinimumRole } from "@/types/roles";

interface ProfileRow {
  id: string;
  full_name: string;
  username: string | null;
  email: string;
  city_slug: string | null;
  role: UserRole;
}

interface AdminListingRow {
  id: string;
  title: string;
  sub_category: string;
  city_slug: string;
  university: string;
  price: number;
  price_unit: "ay" | "saat" | "gun";
  description: string;
  status: "pending" | "approved" | "rejected" | "archived";
}

interface ApplicationRow {
  id: string;
  user_id: string;
  applicant_type: string;
  organization_name: string;
  city_slug: string;
  phone: string;
  note: string;
  status: "pending" | "approved" | "rejected";
}

interface ReviewRow {
  id: string;
  listing_id: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface ReportRow {
  id: string;
  listing_id: string;
  reason: string;
  status: "open" | "resolved";
  created_at: string;
}

interface MessageRow {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: "new" | "done";
  created_at: string;
}

const TOPIC_LABEL: Record<string, string> = {
  soru: "Soru ya da öneri",
  "ev-sahibi": "Ev sahibi iş birliği",
  kvkk: "KVKK talebi",
  hata: "Sitede hata",
};

interface CityRow {
  slug: string;
  name: string;
  plate_code: string;
  is_active: boolean;
}

// shortcut: newest N rows per tab, no "load more"; add range() paging when tables outgrow it.
const ADMIN_LIST_LIMIT = 100;
const ACTION_FAILED = "İşlem başarısız oldu. Yetkini kontrol edip tekrar dene.";

type MutationResult = PromiseLike<{ data: unknown[] | null; error: unknown }>;

const ROLE_ORDER: UserRole[] = ["founder", "admin", "moderator", "publisher", "student"];

type AdminTab = "applications" | "listings" | "users" | "reviews" | "reports" | "messages" | "cities";

// What a tab's count means, for screen readers; "bekleyen" unless listed.
const BADGE_WORD: Partial<Record<AdminTab, string>> = { reports: "açık", messages: "yeni" };

// [state key, ?sekme= value, label]; the first one is the default.
const TABS: [AdminTab, string, string][] = [
  ["applications", "basvurular", "Başvurular"],
  ["listings", "ilanlar", "İlanlar"],
  ["reports", "sikayetler", "Şikayetler"],
  ["messages", "mesajlar", "Mesajlar"],
  ["reviews", "yorumlar", "Yorumlar"],
  ["users", "kullanicilar", "Kullanıcılar"],
  ["cities", "sehirler", "Şehirler"],
];
// Same order as the queries in checkAccess, to tell which tab a failed one belongs to.
const QUERY_TABS: AdminTab[] = [
  "users",
  "listings",
  "applications",
  "reviews",
  "reports",
  "messages",
  "messages",
  "cities",
];

const LISTING_STATUS: Record<AdminListingRow["status"], string> = {
  pending: "Onay bekliyor",
  approved: "Yayında",
  rejected: "Reddedildi",
  archived: "Arşivde",
};
const APP_STATUS: Record<ApplicationRow["status"], string> = {
  pending: "Bekliyor",
  approved: "Onaylandı",
  rejected: "Reddedildi",
};
const APPLICANT_LABEL: Record<string, string> = {
  "ev-sahibi": "Ev sahibi",
  "yurt-isletmesi": "Apart / yurt",
  isveren: "İşveren",
  "kampus-temsilcisi": "Kampüs temsilcisi",
};
const cityName = (slug: string | null) =>
  slug ? (PILOT_CITIES.find((c) => c.slug === slug)?.name ?? slug) : "—";
const confirmDelete = (what: string) =>
  window.confirm(`${what} kalıcı olarak silinecek. Bu işlem geri alınamaz. Devam edilsin mi?`);

const authChecking = (
  <p role="status" className="shell py-16 text-ink-2">
    Yetki kontrol ediliyor…
  </p>
);

// useSearchParams needs a Suspense boundary on a prerendered route.
export default function AdminPage() {
  return (
    <Suspense fallback={authChecking}>
      <AdminPanel />
    </Suspense>
  );
}

function AdminPanel() {
  const [authState, setAuthState] = useState<
    "loading" | "unauthenticated" | "forbidden" | "authorized"
  >("loading");
  const [currentRole, setCurrentRole] = useState<UserRole>("student");
  const sekme = useSearchParams().get("sekme");
  const [activeTab, , activeLabel] = TABS.find(([, slug]) => slug === sekme) ?? TABS[0];
  const navRef = useRef<HTMLElement>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [failedTabs, setFailedTabs] = useState<AdminTab[]>([]);
  const [editErrors, setEditErrors] = useState<FieldErrors>({});
  const [cityErrors, setCityErrors] = useState<FieldErrors>({});

  const [users, setUsers] = useState<ProfileRow[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [listings, setListings] = useState<AdminListingRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [cities, setCities] = useState<CityRow[]>([]);
  const [newCityName, setNewCityName] = useState("");
  const [newCityPlate, setNewCityPlate] = useState("");
  const [actionMsg, setActionMsg] = useState<{ tone: "info" | "error"; text: string } | null>(null);
  const flashTimer = useRef<number>(undefined);
  const [loadError, setLoadError] = useState<string | null>(null);
  /** Key of the running action; one write at a time. */
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function checkAccess() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!active) return;
        if (!user) {
          setAuthState("unauthenticated");
          return;
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("id, full_name, username, email, city_slug, role")
          .eq("id", user.id)
          .single();

        if (!active) return;

        const role = (profile?.role as UserRole | undefined) ?? "student";
        if (!hasMinimumRole(role, "moderator")) {
          setCurrentRole(role);
          setAuthState("forbidden");
          return;
        }

        setCurrentRole(role);
        setAuthState("authorized");

        const results = await Promise.all([
          supabase
            .from("profiles")
            .select("id, full_name, username, email, city_slug, role")
            .order("created_at", { ascending: false })
            .limit(ADMIN_LIST_LIMIT),
          supabase
            .from("listings")
            .select(
              "id, title, sub_category, city_slug, university, price, price_unit, description, status"
            )
            .order("created_at", { ascending: false })
            .limit(ADMIN_LIST_LIMIT),
          supabase
            .from("publisher_applications")
            .select(
              "id, user_id, applicant_type, organization_name, city_slug, phone, note, status"
            )
            .order("created_at", { ascending: false })
            .limit(ADMIN_LIST_LIMIT),
          supabase
            .from("reviews")
            .select("id, listing_id, rating, comment, created_at")
            .order("created_at", { ascending: false })
            .limit(ADMIN_LIST_LIMIT),
          supabase
            .from("listing_reports")
            .select("id, listing_id, reason, status, created_at")
            .order("created_at", { ascending: false })
            .limit(ADMIN_LIST_LIMIT),
          supabase
            .from("contact_messages")
            .select("id, name, email, topic, message, status, created_at")
            .order("created_at", { ascending: false })
            .limit(ADMIN_LIST_LIMIT),
          // Unanswered messages oldest first, so none falls out of reach behind newer ones.
          supabase
            .from("contact_messages")
            .select("id, name, email, topic, message, status, created_at")
            .eq("status", "new")
            .order("created_at", { ascending: true })
            .limit(ADMIN_LIST_LIMIT),
          supabase
            .from("cities")
            .select("slug, name, plate_code, is_active")
            .order("plate_code", { ascending: true })
            .limit(ADMIN_LIST_LIMIT),
        ]);
        const [
          { data: allProfiles },
          { data: allListings },
          { data: allApps },
          { data: allReviews },
          { data: allReports },
          { data: allMessages },
          { data: pendingMessages },
          { data: allCities },
        ] = results;

        if (!active) return;
        if (allProfiles) setUsers(allProfiles as ProfileRow[]);
        if (allListings) setListings(allListings as AdminListingRow[]);
        if (allApps) setApplications(allApps as ApplicationRow[]);
        if (allReviews) setReviews(allReviews as ReviewRow[]);
        if (allReports) setReports(allReports as ReportRow[]);
        const byId = new Map(
          ([...(allMessages ?? []), ...(pendingMessages ?? [])] as MessageRow[]).map((m) => [m.id, m])
        );
        setMessages([...byId.values()].sort((a, b) => b.created_at.localeCompare(a.created_at)));
        if (allCities) setCities(allCities as CityRow[]);
        setFailedTabs(QUERY_TABS.filter((_, index) => results[index].error));
        setLoadingData(false);
        if (results.some((r) => r.error)) {
          setLoadError("Bazı yönetim verileri yüklenemedi. Sayfayı yenileyip tekrar dene.");
        }
      } catch {
        if (!active) return;
        setLoadError("Bağlantı hatası: yönetim verileri yüklenemedi.");
        setFailedTabs(QUERY_TABS);
        setLoadingData(false);
        setAuthState((prev) => (prev === "loading" ? "unauthenticated" : prev));
      }
    }

    checkAccess();
    return () => {
      active = false;
    };
  }, []);

  // Keep the active tab visible in the horizontally scrolling tab row (reload, back/forward, badges arriving).
  useEffect(() => {
    navRef.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeTab, authState, loadingData]);

  // Navigation hides the page and keeps its state: drop the message together with its timer.
  useEffect(
    () => () => {
      window.clearTimeout(flashTimer.current);
      setActionMsg(null);
    },
    []
  );

  const flash = (text: string, tone: "info" | "error" = "error") => {
    window.clearTimeout(flashTimer.current);
    setActionMsg({ tone, text });
    flashTimer.current = window.setTimeout(() => setActionMsg(null), 3500);
  };

  /**
   * Runs one write at a time (blocks double clicks). `.select()` on the write returns the
   * affected rows, so an RLS-blocked write (0 rows, no error) is reported as a failure.
   */
  const mutate = async (key: string, op: () => MutationResult, onSuccess: () => void, okMsg: string) => {
    if (busy) return false;
    setBusy(key);
    try {
      const { data, error } = await op();
      if (error || !data || data.length === 0) {
        flash(ACTION_FAILED);
        return false;
      }
      onSuccess();
      flash(okMsg, "info");
      return true;
    } catch {
      flash("Bağlantı hatası: işlem tamamlanamadı.");
      return false;
    } finally {
      setBusy(null);
    }
  };

  const handleRoleChange = (userId: string, nextRole: UserRole) =>
    mutate(
      `rol:${userId}`,
      () => createClient().from("profiles").update({ role: nextRole }).eq("id", userId).select("id"),
      () => setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))),
      "Kullanıcı rolü güncellendi."
    );

  const handleListingStatus = (listingId: string, status: "approved" | "rejected" | "archived") =>
    mutate(
      `${status}:${listingId}`,
      () => createClient().from("listings").update({ status }).eq("id", listingId).select("id"),
      () =>
        setListings((prev) =>
          prev.map((item) => (item.id === listingId ? { ...item, status } : item))
        ),
      `İlan durumu: ${LISTING_STATUS[status]}`
    );

  const handleSaveListingEdit = (e: React.FormEvent, listingId: string) => {
    e.preventDefault();
    if (busy) return;
    const title = cleanText(editTitle, "İlan başlığı", LIMITS.title);
    const price = validatePrice(editPrice);
    const description = cleanText(editDescription, "Açıklama", LIMITS.description);
    setEditErrors({
      title: title.ok ? undefined : title.error,
      price: price.ok ? undefined : price.error,
      description: description.ok ? undefined : description.error,
    });
    if (!title.ok || !price.ok || !description.ok) return focusFirstInvalid(e.currentTarget as HTMLFormElement);

    const patch = {
      title: title.value,
      price: price.value,
      description: description.value,
      summary: description.value.slice(0, 140),
    };
    return mutate(
      `kaydet:${listingId}`,
      () => createClient().from("listings").update(patch).eq("id", listingId).select("id"),
      () => {
        setListings((prev) =>
          prev.map((item) => (item.id === listingId ? { ...item, ...patch } : item))
        );
        // Another listing may have been opened for editing while this one was saving.
        setEditingId((current) => (current === listingId ? null : current));
      },
      "İlan güncellendi."
    );
  };

  const handleDeleteListing = (listingId: string) =>
    confirmDelete("İlan") &&
    mutate(
      `sil:${listingId}`,
      () => createClient().from("listings").delete().eq("id", listingId).select("id"),
      () => setListings((prev) => prev.filter((item) => item.id !== listingId)),
      "İlan kalıcı olarak silindi."
    );

  const handleApplicationDecision = async (
    app: ApplicationRow,
    status: "approved" | "rejected"
  ) => {
    if (busy) return;
    setBusy(`${status}:${app.id}`);
    try {
      // One transaction in the DB: application status + (student only) promotion to publisher.
      const { data, error } = await createClient().rpc("decide_publisher_application", {
        p_id: app.id,
        p_approve: status === "approved",
      });
      if (error || typeof data !== "string" || !(data in ROLE_HIERARCHY)) {
        flash(
          error?.code === "P0002"
            ? "Başvuru zaten sonuçlandırılmış veya bulunamadı. Sayfayı yenile."
            : ACTION_FAILED
        );
        return;
      }
      const role = data as UserRole;
      setApplications((prev) => prev.map((a) => (a.id === app.id ? { ...a, status } : a)));
      setUsers((prev) => prev.map((u) => (u.id === app.user_id ? { ...u, role } : u)));
      flash(
        status === "rejected"
          ? "Başvuru reddedildi."
          : role === "publisher"
            ? "Başvuru onaylandı ve kullanıcı Yayınlayıcı yapıldı."
            : "Başvuru onaylandı; kullanıcının mevcut rolü korundu.",
        "info"
      );
    } catch {
      flash("Bağlantı hatası: işlem tamamlanamadı.");
    } finally {
      setBusy(null);
    }
  };

  const handleDeleteApplication = (appId: string) =>
    confirmDelete("Başvuru") &&
    mutate(
      `sil:${appId}`,
      () => createClient().from("publisher_applications").delete().eq("id", appId).select("id"),
      () => setApplications((prev) => prev.filter((a) => a.id !== appId)),
      "Başvuru silindi."
    );

  const handleDeleteReview = (reviewId: string) =>
    confirmDelete("Yorum") &&
    mutate(
      `sil:${reviewId}`,
      () => createClient().from("reviews").delete().eq("id", reviewId).select("id"),
      () => setReviews((prev) => prev.filter((r) => r.id !== reviewId)),
      "Yorum kaldırıldı."
    );

  const handleResolveReport = (reportId: string) =>
    mutate(
      `coz:${reportId}`,
      () =>
        createClient()
          .from("listing_reports")
          .update({ status: "resolved" })
          .eq("id", reportId)
          .select("id"),
      () =>
        setReports((prev) =>
          prev.map((r) => (r.id === reportId ? { ...r, status: "resolved" } : r))
        ),
      "Şikayet çözüldü olarak işaretlendi."
    );

  const handleDeleteReport = (reportId: string) =>
    confirmDelete("Şikayet kaydı") &&
    mutate(
      `sil:${reportId}`,
      () => createClient().from("listing_reports").delete().eq("id", reportId).select("id"),
      () => setReports((prev) => prev.filter((r) => r.id !== reportId)),
      "Şikayet kaydı silindi."
    );

  const handleMessageDone = (messageId: string) =>
    mutate(
      `yanit:${messageId}`,
      () =>
        createClient()
          .from("contact_messages")
          .update({ status: "done" })
          .eq("id", messageId)
          .select("id"),
      () => setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, status: "done" } : m))),
      "Mesaj yanıtlandı olarak işaretlendi."
    );

  const handleDeleteMessage = (messageId: string) =>
    confirmDelete("Mesaj") &&
    mutate(
      `sil:${messageId}`,
      () => createClient().from("contact_messages").delete().eq("id", messageId).select("id"),
      () => setMessages((prev) => prev.filter((m) => m.id !== messageId)),
      "Mesaj silindi."
    );

  const handleToggleCity = (city: CityRow) =>
    mutate(
      `sehir:${city.slug}`,
      () =>
        createClient()
          .from("cities")
          .update({ is_active: !city.is_active })
          .eq("slug", city.slug)
          .select("slug"),
      () =>
        setCities((prev) =>
          prev.map((c) => (c.slug === city.slug ? { ...c, is_active: !city.is_active } : c))
        ),
      `${city.name} durumu güncellendi.`
    );

  const handleAddCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget as HTMLFormElement;
    const fail = (errors: FieldErrors) => {
      setCityErrors(errors);
      focusFirstInvalid(form);
    };
    const name = cleanText(newCityName, "Şehir adı", LIMITS.shortText);
    const plate = newCityPlate.trim();
    const plateNo = Number(plate);
    const plateError =
      !/^\d{2}$/.test(plate) || plateNo < 1 || plateNo > 81
        ? "Plaka kodu 01 ile 81 arasında iki haneli olmalıdır."
        : undefined;
    if (!name.ok || plateError) return fail({ name: name.ok ? undefined : name.error, plate: plateError });
    const slug = name.value
      .toLocaleLowerCase("tr-TR")
      .replace(/ı/g, "i")
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c")
      .replace(/[^a-z0-9]/g, "");
    if (!slug) return fail({ name: "Şehir adı en az bir harf içermelidir." });
    if (cities.some((c) => c.slug === slug)) return fail({ name: "Bu şehir zaten listede." });
    setCityErrors({});

    const row: CityRow = { slug, name: name.value, plate_code: plate, is_active: true };
    await mutate(
      "sehir-ekle",
      () => createClient().from("cities").insert(row).select("slug"),
      () => {
        setCities((prev) => [...prev, row]);
        setNewCityName("");
        setNewCityPlate("");
      },
      "Yeni pilot şehir eklendi."
    );
  };

  if (authState === "loading") return authChecking;

  if (authState === "unauthenticated" || authState === "forbidden") {
    return (
      <div className="shell py-16 lg:py-24">
        <h1 className="text-[clamp(1.75rem,4vw,2.5rem)] leading-tight text-ink">Bu sayfaya erişimin yok</h1>
        <p className="mt-3 max-w-xl text-base text-ink-2 sm:text-lg">
          {authState === "unauthenticated"
            ? "Yönetim paneli için yetkili bir hesapla giriş yap."
            : `Rolün (${ROLE_HIERARCHY[currentRole].label}) yönetim paneli için yeterli değil.`}
        </p>
        {loadError && <Alert tone="error" className="mt-4 max-w-xl">{loadError}</Alert>}
        <div className="mt-6 flex gap-2">
          {authState === "unauthenticated" && (
            <Link href="/giris?next=%2Fadmin" className={buttonVariants()}>
              Giriş yap
            </Link>
          )}
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Ana sayfa
          </Link>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.trim().toLocaleLowerCase("tr-TR");
    return `${u.username ?? ""} ${u.full_name} ${u.city_slug ?? ""} ${u.role}`
      .toLocaleLowerCase("tr-TR")
      .includes(q);
  });

  const pendingApps = applications.filter((a) => a.status === "pending").length;
  const pendingListings = listings.filter((l) => l.status === "pending").length;
  const openReports = reports.filter((r) => r.status === "open").length;
  const newMessages = messages.filter((m) => m.status === "new").length;

  const badges: Partial<Record<AdminTab, number>> = {
    applications: pendingApps,
    listings: pendingListings,
    reports: openReports,
    messages: newMessages,
  };
  const act = (key: string) => ({ loading: busy === key, disabled: busy !== null && busy !== key });

  const row = "flex flex-col gap-3 border-b border-line py-4 sm:flex-row sm:items-start sm:justify-between";
  const empty = (text: string) => (
    <p role="status" className="border-b border-line py-10 text-ink-2">
      {loadingData
        ? "Yükleniyor…"
        : failedTabs.includes(activeTab)
          ? "Bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene."
          : text}
    </p>
  );

  return (
    <div className="shell pb-16 pt-10 tabular-nums [overflow-wrap:anywhere] lg:pt-14">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[2rem] leading-tight text-ink">Yönetim</h1>
          <p className="mt-1 text-sm text-ink-2">{ROLE_HIERARCHY[currentRole].label} olarak giriş yaptın.</p>
        </div>
        <Link href="/ilan-ekle" className={buttonVariants({ variant: "outline" })}>
          Yeni ilan ekle
        </Link>
      </header>

      {loadError && <Alert tone="error" className="mt-6">{loadError}</Alert>}
      {/* Fixed, so the result of an action far down a list is still seen. */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-md"
      >
        {actionMsg && (
          <Alert tone={actionMsg.tone} className="pointer-events-auto shadow-lg">
            {actionMsg.text}
          </Alert>
        )}
      </div>

      <nav ref={navRef} aria-label="Yönetim bölümleri" className="relative mt-8 overflow-x-auto border-b border-line">
        <ul className="flex min-w-max gap-1">
          {TABS.map(([key, slug, label]) => (
            <li key={key}>
              <Link
                href={`/admin?sekme=${slug}`}
                scroll={false}
                aria-current={activeTab === key ? "page" : undefined}
                className={`flex h-11 items-center gap-2 whitespace-nowrap border-b-2 px-3 text-sm transition-colors focus-visible:-outline-offset-2 ${
                  activeTab === key ? "border-ink font-medium text-ink" : "border-transparent text-ink-2 hover:text-ink"
                }`}
              >
                {label}
                {(badges[key] ?? 0) > 0 && (
                  <span className="min-w-5 rounded-full bg-ink px-1.5 text-center font-mono text-[11px] leading-5 text-paper">
                    {badges[key]}
                    <span className="sr-only"> {BADGE_WORD[key] ?? "bekleyen"}</span>
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <h2 className="sr-only">{activeLabel}</h2>

      {activeTab === "applications" && (
        <section aria-label="Yayıncı başvuruları" className="mt-2">
          {applications.length === 0
            ? empty("Henüz başvuru yok.")
            : applications.map((app) => (
                <div key={app.id} className={row}>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-ink-2">
                      {APPLICANT_LABEL[app.applicant_type] ?? app.applicant_type} · {cityName(app.city_slug)} ·{" "}
                      <span className={app.status === "approved" ? "text-ok" : app.status === "rejected" ? "text-danger" : "text-ink"}>
                        {APP_STATUS[app.status]}
                      </span>
                    </p>
                    <h3 className="mt-0.5 text-base font-medium text-ink">{app.organization_name}</h3>
                    <p className="mt-1 max-w-prose whitespace-pre-line text-sm text-ink-2">{app.note}</p>
                    <p className="mt-1 text-sm text-ink-2">Telefon: <span className="font-mono text-[13px]">{app.phone}</span></p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {/* Decisions are final in the DB (pending only); a settled application can be deleted. */}
                    {app.status === "pending" && (
                      <>
                        <Button size="sm" {...act(`approved:${app.id}`)} onClick={() => handleApplicationDecision(app, "approved")}>
                          Onayla
                        </Button>
                        <Button size="sm" variant="outline" {...act(`rejected:${app.id}`)} onClick={() => handleApplicationDecision(app, "rejected")}>
                          Reddet
                        </Button>
                      </>
                    )}
                    <Button size="sm" variant="danger" {...act(`sil:${app.id}`)} onClick={() => handleDeleteApplication(app.id)}>
                      Sil
                    </Button>
                  </div>
                </div>
              ))}
        </section>
      )}

      {activeTab === "listings" && (
        <section aria-label="İlanlar" className="mt-2">
          {listings.length === 0
            ? empty("Henüz ilan yok.")
            : listings.map((item) => (
                <div key={item.id} className="border-b border-line py-4">
                  {editingId === item.id ? (
                    <form
                      method="post"
                      noValidate
                      onSubmit={(e) => handleSaveListingEdit(e, item.id)}
                      className="grid max-w-2xl gap-3"
                    >
                      <label className="text-sm font-medium text-ink" htmlFor={`e-baslik-${item.id}`}>Başlık</label>
                      <Input
                        id={`e-baslik-${item.id}`}
                        name="title"
                        autoComplete="off"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        {...errorProps(`e-baslik-${item.id}`, editErrors.title)}
                      />
                      <FieldError id={`e-baslik-${item.id}`}>{editErrors.title}</FieldError>
                      <label className="text-sm font-medium text-ink" htmlFor={`e-ucret-${item.id}`}>Ücret (₺)</label>
                      <Input
                        id={`e-ucret-${item.id}`}
                        name="price"
                        autoComplete="off"
                        {...errorProps(`e-ucret-${item.id}`, editErrors.price)}
                        type="number"
                        inputMode="numeric"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        className="w-40 tabular-nums"
                      />
                      <FieldError id={`e-ucret-${item.id}`}>{editErrors.price}</FieldError>
                      <label className="text-sm font-medium text-ink" htmlFor={`e-aciklama-${item.id}`}>Açıklama</label>
                      <Textarea
                        id={`e-aciklama-${item.id}`}
                        name="description"
                        autoComplete="off"
                        rows={4}
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        {...errorProps(`e-aciklama-${item.id}`, editErrors.description)}
                      />
                      <FieldError id={`e-aciklama-${item.id}`}>{editErrors.description}</FieldError>
                      <div className="flex gap-2">
                        <Button size="sm" type="submit" {...act(`kaydet:${item.id}`)}>
                          Kaydet
                        </Button>
                        <Button size="sm" variant="ghost" disabled={busy === `kaydet:${item.id}`} onClick={() => setEditingId(null)}>
                          Vazgeç
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-sm text-ink-2">
                          {cityName(item.city_slug)} · {item.sub_category} ·{" "}
                          <span className={item.status === "approved" ? "text-ok" : item.status === "rejected" ? "text-danger" : "text-ink"}>
                            {LISTING_STATUS[item.status]}
                          </span>
                        </p>
                        <h3 className="mt-0.5 text-base font-medium text-ink">
                          <Link href={`/ilan/${item.id}`} className="hover:underline max-sm:inline-block max-sm:max-w-full max-sm:py-2.5">
                            {item.title}
                          </Link>
                        </h3>
                        <p className="text-sm text-ink-2">
                          {item.university} · <span className="tabular-nums">{formatPrice(item.price, item.price_unit)}</span>
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        {item.status !== "approved" && (
                          <Button size="sm" {...act(`approved:${item.id}`)} onClick={() => handleListingStatus(item.id, "approved")}>
                            Onayla
                          </Button>
                        )}
                        {item.status === "pending" && (
                          <Button size="sm" variant="outline" {...act(`rejected:${item.id}`)} onClick={() => handleListingStatus(item.id, "rejected")}>
                            Reddet
                          </Button>
                        )}
                        {item.status !== "archived" && (
                          <Button size="sm" variant="outline" {...act(`archived:${item.id}`)} onClick={() => handleListingStatus(item.id, "archived")}>
                            Arşivle
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditErrors({});
                            setEditingId(item.id);
                            setEditTitle(item.title);
                            setEditPrice(String(item.price));
                            setEditDescription(item.description);
                          }}
                        >
                          Düzenle
                        </Button>
                        <Button size="sm" variant="danger" {...act(`sil:${item.id}`)} onClick={() => handleDeleteListing(item.id)}>
                          Sil
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
        </section>
      )}

      {activeTab === "users" && (
        <section aria-label="Kullanıcılar" className="mt-6">
          <label htmlFor="kullanici-ara" className="sr-only">
            Kullanıcı ara
          </label>
          <Input
            id="kullanici-ara"
            name="q"
            autoComplete="off"
            spellCheck={false}
            type="search"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            placeholder="Kullanıcı adı, isim, şehir ya da rol…"
            className="mb-4 max-w-sm"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-[13px] text-ink-2">
                  <th scope="col" className="py-2 pr-4 font-medium">Kullanıcı</th>
                  <th scope="col" className="py-2 pr-4 font-medium max-sm:hidden">Şehir</th>
                  <th scope="col" className="py-2 font-medium">Rol</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-line">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-ink">{user.username ? `@${user.username}` : user.full_name || "Üye"}</p>
                      <p className="text-sm text-ink-2">{user.full_name}</p>
                      <p className="text-sm text-ink-2 sm:hidden">{cityName(user.city_slug)}</p>
                    </td>
                    <td className="py-3 pr-4 text-ink-2 max-sm:hidden">{cityName(user.city_slug)}</td>
                    <td className="py-3">
                      <label htmlFor={`rol-${user.id}`} className="sr-only">
                        {user.username ?? user.full_name} rolü
                      </label>
                      <NativeSelect
                        id={`rol-${user.id}`}
                        name="role"
                        autoComplete="off"
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                        disabled={
                          busy !== null ||
                          user.role === "founder" ||
                          !hasMinimumRole(currentRole, "admin") ||
                          (currentRole !== "founder" && user.role === "admin")
                        }
                        className="h-8 w-36 sm:w-44"
                      >
                        {/* Only a founder may grant founder (DB enforces it too). */}
                        {ROLE_ORDER.filter(
                          (r) => r !== "founder" || currentRole === "founder" || user.role === "founder"
                        ).map((r) => (
                          <option key={r} value={r}>
                            {ROLE_HIERARCHY[r].label}
                          </option>
                        ))}
                      </NativeSelect>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && empty("Aramaya uyan kullanıcı yok.")}
          </div>
        </section>
      )}

      {activeTab === "reviews" && (
        <section aria-label="Yorumlar" className="mt-2">
          {reviews.length === 0
            ? empty("Henüz yorum yok.")
            : reviews.map((rev) => (
                <div key={rev.id} className={row}>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs text-ink-2">
                      Puan {rev.rating}/5 · {new Date(rev.created_at).toLocaleDateString("tr-TR")} ·{" "}
                      <Link href={`/ilan/${rev.listing_id}`} className="underline hover:text-accent max-sm:inline-block max-sm:py-3">
                        İlanı aç
                      </Link>
                    </p>
                    <p className="mt-1 max-w-prose whitespace-pre-line text-sm text-ink">{rev.comment}</p>
                  </div>
                  <Button size="sm" variant="danger" {...act(`sil:${rev.id}`)} onClick={() => handleDeleteReview(rev.id)}>
                    Yorumu sil
                  </Button>
                </div>
              ))}
        </section>
      )}

      {activeTab === "reports" && (
        <section aria-label="Şikayetler" className="mt-2">
          {reports.length === 0
            ? empty("Şikayet yok.")
            : reports.map((rep) => (
                <div key={rep.id} className={row}>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-ink-2">
                      <span className={rep.status === "open" ? "text-danger" : "text-ok"}>
                        {rep.status === "open" ? "Açık" : "Çözüldü"}
                      </span>{" "}
                      · {new Date(rep.created_at).toLocaleDateString("tr-TR")} ·{" "}
                      <Link href={`/ilan/${rep.listing_id}`} className="underline hover:text-accent max-sm:inline-block max-sm:py-3">
                        İlanı aç
                      </Link>
                    </p>
                    <p className="mt-1 max-w-prose text-sm text-ink">{rep.reason}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {rep.status === "open" && (
                      <Button size="sm" {...act(`coz:${rep.id}`)} onClick={() => handleResolveReport(rep.id)}>
                        Çözüldü
                      </Button>
                    )}
                    <Button size="sm" variant="danger" {...act(`sil:${rep.id}`)} onClick={() => handleDeleteReport(rep.id)}>
                      Sil
                    </Button>
                  </div>
                </div>
              ))}
        </section>
      )}

      {activeTab === "messages" && (
        <section aria-label="Mesajlar" className="mt-2">
          {messages.length === 0
            ? empty("Mesaj yok.")
            : messages.map((m) => (
                <div key={m.id} className={row}>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-ink-2">
                      <span className={m.status === "new" ? "text-danger" : "text-ok"}>
                        {m.status === "new" ? "Yeni" : "Yanıtlandı"}
                      </span>{" "}
                      · {new Date(m.created_at).toLocaleDateString("tr-TR")} · {TOPIC_LABEL[m.topic] ?? m.topic}
                    </p>
                    <p className="mt-1 text-sm text-ink [overflow-wrap:anywhere]">
                      {m.name} ·{" "}
                      {/* Encoded so an address cannot add mailto headers; only its "@" stays literal. */}
                      <a href={`mailto:${encodeURIComponent(m.email).replace("%40", "@")}`} className="underline hover:text-accent max-sm:inline-block max-sm:py-3">
                        {m.email}
                      </a>
                    </p>
                    <p className="mt-1 max-w-prose whitespace-pre-line text-sm leading-relaxed text-ink [overflow-wrap:anywhere]">{m.message}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {m.status === "new" && (
                      <Button size="sm" {...act(`yanit:${m.id}`)} onClick={() => handleMessageDone(m.id)}>
                        Yanıtlandı
                      </Button>
                    )}
                    <Button size="sm" variant="danger" {...act(`sil:${m.id}`)} onClick={() => handleDeleteMessage(m.id)}>
                      Sil
                    </Button>
                  </div>
                </div>
              ))}
        </section>
      )}

      {activeTab === "cities" && (
        <section aria-label="Şehirler" className="mt-6 space-y-6">
          {hasMinimumRole(currentRole, "admin") && (
            <form method="post" noValidate onSubmit={handleAddCity} className="flex max-w-2xl flex-wrap items-start gap-3">
              <div className="min-w-48 flex-1">
                <label htmlFor="yeni-sehir" className="mb-1.5 block text-sm font-medium text-ink">
                  Yeni şehir
                </label>
                <Input
                  id="yeni-sehir"
                  name="city_name"
                  autoComplete="off"
                  value={newCityName}
                  onChange={(e) => setNewCityName(e.target.value)}
                  placeholder="Örnek: Eskişehir…"
                  {...errorProps("yeni-sehir", cityErrors.name)}
                />
                <FieldError id="yeni-sehir">{cityErrors.name}</FieldError>
              </div>
              <div className="w-28">
                <label htmlFor="yeni-plaka" className="mb-1.5 block text-sm font-medium text-ink">
                  Plaka
                </label>
                <Input
                  id="yeni-plaka"
                  name="plate_code"
                  autoComplete="off"
                  spellCheck={false}
                  {...errorProps("yeni-plaka", cityErrors.plate)}
                  inputMode="numeric"
                  maxLength={2}
                  value={newCityPlate}
                  onChange={(e) => setNewCityPlate(e.target.value)}
                  placeholder="26"
                  className="tabular-nums"
                />
                <FieldError id="yeni-plaka">{cityErrors.plate}</FieldError>
              </div>
              <Button type="submit" {...act("sehir-ekle")} className="sm:mt-[1.7rem]">
                Şehir ekle
              </Button>
            </form>
          )}

          {cities.length === 0 && empty("Henüz şehir yok.")}
          <ul className="border-t border-line">
            {cities.map((city) => (
              <li key={city.slug} className="flex items-center justify-between gap-4 border-b border-line py-3">
                <p className="min-w-0 text-ink">
                  <span className="font-mono text-[13px] text-ink-2">{city.plate_code}</span> {city.name}{" "}
                  <span className={city.is_active ? "text-sm text-ok" : "text-sm text-ink-2"}>
                    {city.is_active ? "Aktif" : "Pasif"}
                  </span>
                </p>
                {hasMinimumRole(currentRole, "admin") && (
                  <Button size="sm" variant="outline" {...act(`sehir:${city.slug}`)} onClick={() => handleToggleCity(city)}>
                    {city.is_active ? "Pasif yap" : "Aktif yap"}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}