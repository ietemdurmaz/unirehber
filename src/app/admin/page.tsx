"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/data/pilotData";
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

type AdminTab = "applications" | "listings" | "users" | "reviews" | "reports" | "cities";

export default function AdminPage() {
  const [authState, setAuthState] = useState<
    "loading" | "unauthenticated" | "forbidden" | "authorized"
  >("loading");
  const [currentRole, setCurrentRole] = useState<UserRole>("student");
  const [activeTab, setActiveTab] = useState<AdminTab>("applications");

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
  const [cities, setCities] = useState<CityRow[]>([]);
  const [newCityName, setNewCityName] = useState("");
  const [newCityPlate, setNewCityPlate] = useState("");
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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
          { data: allCities },
        ] = results;

        if (!active) return;
        if (allProfiles) setUsers(allProfiles as ProfileRow[]);
        if (allListings) setListings(allListings as AdminListingRow[]);
        if (allApps) setApplications(allApps as ApplicationRow[]);
        if (allReviews) setReviews(allReviews as ReviewRow[]);
        if (allReports) setReports(allReports as ReportRow[]);
        if (allCities) setCities(allCities as CityRow[]);
        if (results.some((r) => r.error)) {
          setLoadError("Bazı yönetim verileri yüklenemedi. Sayfayı yenileyip tekrar dene.");
        }
      } catch {
        if (!active) return;
        setLoadError("Bağlantı hatası: yönetim verileri yüklenemedi.");
        setAuthState((prev) => (prev === "loading" ? "unauthenticated" : prev));
      }
    }

    checkAccess();
    return () => {
      active = false;
    };
  }, []);

  const flash = (msg: string) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(null), 3500);
  };

  /**
   * Runs one write at a time (blocks double clicks). `.select()` on the write returns the
   * affected rows, so an RLS-blocked write (0 rows, no error) is reported as a failure.
   */
  const mutate = async (op: () => MutationResult, onSuccess: () => void, okMsg: string) => {
    if (busy) return false;
    setBusy(true);
    try {
      const { data, error } = await op();
      if (error || !data || data.length === 0) {
        flash(ACTION_FAILED);
        return false;
      }
      onSuccess();
      flash(okMsg);
      return true;
    } catch {
      flash("Bağlantı hatası: işlem tamamlanamadı.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleRoleChange = (userId: string, nextRole: UserRole) =>
    mutate(
      () => createClient().from("profiles").update({ role: nextRole }).eq("id", userId).select("id"),
      () => setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))),
      "Kullanıcı rolü güncellendi."
    );

  const handleListingStatus = (listingId: string, status: "approved" | "rejected" | "archived") =>
    mutate(
      () => createClient().from("listings").update({ status }).eq("id", listingId).select("id"),
      () =>
        setListings((prev) =>
          prev.map((item) => (item.id === listingId ? { ...item, status } : item))
        ),
      `İlan durumu güncellendi: ${status}`
    );

  const handleSaveListingEdit = (listingId: string) => {
    const title = cleanText(editTitle, "İlan başlığı", LIMITS.title);
    if (!title.ok) return flash(title.error);
    const price = validatePrice(editPrice);
    if (!price.ok) return flash(price.error);
    const description = cleanText(editDescription, "Açıklama", LIMITS.description);
    if (!description.ok) return flash(description.error);

    const patch = {
      title: title.value,
      price: price.value,
      description: description.value,
      summary: description.value.slice(0, 140),
    };
    return mutate(
      () => createClient().from("listings").update(patch).eq("id", listingId).select("id"),
      () => {
        setListings((prev) =>
          prev.map((item) => (item.id === listingId ? { ...item, ...patch } : item))
        );
        setEditingId(null);
      },
      "İlan güncellendi."
    );
  };

  const handleDeleteListing = (listingId: string) =>
    mutate(
      () => createClient().from("listings").delete().eq("id", listingId).select("id"),
      () => setListings((prev) => prev.filter((item) => item.id !== listingId)),
      "İlan kalıcı olarak silindi."
    );

  const handleApplicationDecision = async (
    app: ApplicationRow,
    status: "approved" | "rejected"
  ) => {
    if (busy) return;
    setBusy(true);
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
            : "Başvuru onaylandı; kullanıcının mevcut rolü korundu."
      );
    } catch {
      flash("Bağlantı hatası: işlem tamamlanamadı.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteApplication = (appId: string) =>
    mutate(
      () => createClient().from("publisher_applications").delete().eq("id", appId).select("id"),
      () => setApplications((prev) => prev.filter((a) => a.id !== appId)),
      "Başvuru silindi."
    );

  const handleDeleteReview = (reviewId: string) =>
    mutate(
      () => createClient().from("reviews").delete().eq("id", reviewId).select("id"),
      () => setReviews((prev) => prev.filter((r) => r.id !== reviewId)),
      "Yorum kaldırıldı."
    );

  const handleResolveReport = (reportId: string) =>
    mutate(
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
    mutate(
      () => createClient().from("listing_reports").delete().eq("id", reportId).select("id"),
      () => setReports((prev) => prev.filter((r) => r.id !== reportId)),
      "Şikayet kaydı silindi."
    );

  const handleToggleCity = (city: CityRow) =>
    mutate(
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
    const name = cleanText(newCityName, "Şehir adı", LIMITS.shortText);
    if (!name.ok) return flash(name.error);
    const plate = newCityPlate.trim();
    const plateNo = Number(plate);
    if (!/^\d{2}$/.test(plate) || plateNo < 1 || plateNo > 81) {
      return flash("Plaka kodu 01 ile 81 arasında iki haneli olmalıdır.");
    }
    const slug = name.value
      .toLocaleLowerCase("tr-TR")
      .replace(/ı/g, "i")
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c")
      .replace(/[^a-z0-9]/g, "");
    if (!slug) return flash("Şehir adı en az bir harf içermelidir.");
    if (cities.some((c) => c.slug === slug)) return flash("Bu şehir zaten listede.");

    const row: CityRow = { slug, name: name.value, plate_code: plate, is_active: true };
    await mutate(
      () => createClient().from("cities").insert(row).select("slug"),
      () => {
        setCities((prev) => [...prev, row]);
        setNewCityName("");
        setNewCityPlate("");
      },
      "Yeni pilot şehir eklendi."
    );
  };

  if (authState === "loading") {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <p className="text-sm text-slate-500">Yetki kontrol ediliyor...</p>
      </div>
    );
  }

  if (authState === "unauthenticated" || authState === "forbidden") {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md items-center px-4 py-12">
        <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-lg font-bold text-rose-600">
            403
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">Yetkisiz Erişim</h1>
          <p className="mt-2 text-sm text-slate-500">
            {authState === "unauthenticated"
              ? "Yönetim paneline erişmek için yetkili bir hesapla oturum açmalısın."
              : `Mevcut rolün (${ROLE_HIERARCHY[currentRole].label}) yönetim paneli için yeterli değil.`}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            {authState === "unauthenticated" && (
              <Link
                href="/giris"
                className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                Giriş Yap
              </Link>
            )}
            <Link
              href="/"
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700"
            >
              Ana Sayfaya Dön
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.trim().toLowerCase();
    return `${u.username ?? ""} ${u.full_name} ${u.city_slug ?? ""} ${u.role}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span
            className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${ROLE_HIERARCHY[currentRole].badgeClass}`}
          >
            {ROLE_HIERARCHY[currentRole].label} Oturumu
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            Tam Yetkili Yönetim Merkezi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Başvurular, ilanlar, kullanıcılar, yorumlar, şikayetler ve pilot şehirlerin tüm
            denetimi.
          </p>
        </div>

        <Link
          href="/ilan-ekle"
          className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-blue-700"
        >
          + Yeni İlan Ekle
        </Link>
      </div>

      {loadError && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700"
        >
          {loadError}
        </div>
      )}

      {actionMsg && (
        <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-800">
          {actionMsg}
        </div>
      )}

      {/* Sekmeler */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            ["applications", `Başvurular (${applications.length})`],
            ["listings", `İlanlar (${listings.length})`],
            ["users", `Kullanıcılar (${users.length})`],
            ["reviews", `Yorumlar (${reviews.length})`],
            ["reports", `Şikayetler (${reports.length})`],
            ["cities", `Pilot Şehirler (${cities.length})`],
          ] as [AdminTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              activeTab === key
                ? "bg-blue-600 text-white"
                : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. Yayınlayıcı Başvuruları */}
      {activeTab === "applications" && (
        <section className="mt-6 space-y-3">
          {applications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Henüz Yayınlayıcı Başvurusu bulunmuyor.
            </div>
          ) : (
            applications.map((app) => (
              <div
                key={app.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-700">
                      {app.applicant_type}
                    </span>
                    <span className="capitalize text-slate-500">{app.city_slug}</span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {app.status}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-bold text-slate-900">
                    {app.organization_name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{app.note}</p>
                  <p className="mt-1 text-xs text-slate-400">Tel: {app.phone}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {/* Decisions are final in the DB (pending only); a settled application can be deleted. */}
                  {app.status === "pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleApplicationDecision(app, "approved")}
                        className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Onayla (Yayınlayıcı Yap)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplicationDecision(app, "rejected")}
                        className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Reddet
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteApplication(app.id)}
                    className="rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Sil
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* 2. İlan Yönetimi (Onayla / Reddet / Arşivle / Düzenle / Sil) */}
      {activeTab === "listings" && (
        <section className="mt-6 space-y-3">
          {listings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Veritabanında henüz ilan yok.
            </div>
          ) : (
            listings.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                {editingId === item.id ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                    />
                    <input
                      type="number"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="w-40 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={3}
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveListingEdit(item.id)}
                        disabled={busy}
                        className="rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white"
                      >
                        Kaydet
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-xl border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-600"
                      >
                        Vazgeç
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="capitalize text-slate-500">
                          {item.city_slug} · {item.sub_category}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-semibold ${
                            item.status === "approved"
                              ? "bg-emerald-50 text-emerald-700"
                              : item.status === "rejected"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <h3 className="mt-1 font-bold text-slate-900">{item.title}</h3>
                      <p className="text-xs text-slate-500">
                        {item.university} · {formatPrice(item.price, item.price_unit)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleListingStatus(item.id, "approved")}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Onayla
                      </button>
                      <button
                        type="button"
                        onClick={() => handleListingStatus(item.id, "archived")}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        Arşivle
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setEditTitle(item.title);
                          setEditPrice(String(item.price));
                          setEditDescription(item.description);
                        }}
                        className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteListing(item.id)}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </section>
      )}

      {/* 3. Kullanıcılar & Roller */}
      {activeTab === "users" && (
        <section className="mt-6">
          <input
            type="text"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            placeholder="Kullanıcı adı, isim, şehir veya rol ara..."
            className="mb-4 w-full max-w-sm rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
          />
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Kullanıcı</th>
                  <th className="px-4 py-3 font-medium">Şehir</th>
                  <th className="px-4 py-3 font-medium">Rol</th>
                  <th className="px-4 py-3 font-medium">Yetki Değiştir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => {
                  const roleInfo = ROLE_HIERARCHY[user.role] ?? ROLE_HIERARCHY.student;
                  return (
                    <tr key={user.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {user.username ? `@${user.username}` : user.full_name || "Üye"}
                        </p>
                        <p className="text-xs text-slate-500">{user.full_name}</p>
                      </td>
                      <td className="px-4 py-3 capitalize text-slate-600">
                        {user.city_slug || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${roleInfo.badgeClass}`}
                        >
                          {roleInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={user.role}
                          onChange={(e) =>
                            handleRoleChange(user.id, e.target.value as UserRole)
                          }
                          disabled={
                            user.role === "founder" ||
                            !hasMinimumRole(currentRole, "admin") ||
                            (currentRole !== "founder" && user.role === "admin")
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 disabled:bg-slate-100 disabled:text-slate-400"
                        >
                          {/* Only a founder may grant founder (DB enforces it too). */}
                          {ROLE_ORDER.filter(
                            (r) => r !== "founder" || currentRole === "founder" || user.role === "founder"
                          ).map((r) => (
                            <option key={r} value={r}>
                              {ROLE_HIERARCHY[r].label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 4. Yorum Moderasyonu */}
      {activeTab === "reviews" && (
        <section className="mt-6 space-y-3">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Henüz öğrenci yorumu yok.
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <span className="text-xs font-bold text-amber-600">
                    {"★".repeat(rev.rating)} ({rev.rating}/5)
                  </span>
                  <p className="mt-1 text-sm text-slate-800">{rev.comment}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    İlan: {rev.listing_id} ·{" "}
                    {new Date(rev.created_at).toLocaleDateString("tr-TR")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteReview(rev.id)}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700"
                >
                  Yorumu Sil
                </button>
              </div>
            ))
          )}
        </section>
      )}

      {/* 5. Şikayetler */}
      {activeTab === "reports" && (
        <section className="mt-6 space-y-3">
          {reports.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Açık şikayet bulunmuyor.
            </div>
          ) : (
            reports.map((rep) => (
              <div
                key={rep.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <span className="text-xs font-semibold text-rose-600">
                    İlan ID: {rep.listing_id} · {rep.status}
                  </span>
                  <p className="mt-1 text-sm text-slate-800">{rep.reason}</p>
                </div>
                <div className="flex gap-2">
                  {rep.status === "open" && (
                    <button
                      type="button"
                      onClick={() => handleResolveReport(rep.id)}
                      className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Çözüldü İşaretle
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteReport(rep.id)}
                    className="rounded-xl border border-rose-200 px-3.5 py-1.5 text-xs font-semibold text-rose-600"
                  >
                    Sil
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* 6. Pilot Şehir Yönetimi */}
      {activeTab === "cities" && (
        <section className="mt-6 space-y-6">
          {hasMinimumRole(currentRole, "admin") && (
            <form
              onSubmit={handleAddCity}
              className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <input
                required
                type="text"
                value={newCityName}
                onChange={(e) => setNewCityName(e.target.value)}
                placeholder="Yeni şehir adı (Örn: Eskişehir)"
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <input
                required
                type="text"
                value={newCityPlate}
                onChange={(e) => setNewCityPlate(e.target.value)}
                placeholder="Plaka (Örn: 26)"
                className="w-32 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
              >
                + Pilot Şehir Ekle
              </button>
            </form>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cities.map((city) => (
              <div
                key={city.slug}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <p className="font-bold text-slate-900">
                    {city.plate_code} · {city.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {city.is_active ? "Aktif Pilot Şehir" : "Pasif"}
                  </p>
                </div>
                {hasMinimumRole(currentRole, "admin") && (
                  <button
                    type="button"
                    onClick={() => handleToggleCity(city)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      city.is_active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {city.is_active ? "Aktif" : "Pasif"}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
