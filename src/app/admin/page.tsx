"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PILOT_CITIES, formatPrice } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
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

interface ReportRow {
  id: string;
  listing_id: string;
  reason: string;
  status: "open" | "resolved";
  created_at: string;
}

const ROLE_ORDER: UserRole[] = ["founder", "admin", "moderator", "publisher", "student"];

export default function AdminPage() {
  const [authState, setAuthState] = useState<
    "loading" | "unauthenticated" | "forbidden" | "authorized"
  >("loading");
  const [currentRole, setCurrentRole] = useState<UserRole>("student");
  const [activeTab, setActiveTab] = useState<
    "applications" | "listings" | "users" | "reports"
  >("applications");
  const [users, setUsers] = useState<ProfileRow[]>([]);
  const [listings, setListings] = useState<AdminListingRow[]>([]);
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);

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

        const [
          { data: allProfiles },
          { data: allListings },
          { data: allApps },
          { data: allReports },
        ] = await Promise.all([
          supabase
            .from("profiles")
            .select("id, full_name, username, email, city_slug, role")
            .order("created_at", { ascending: false })
            .limit(50),
          supabase
            .from("listings")
            .select(
              "id, title, sub_category, city_slug, university, price, price_unit, status"
            )
            .order("created_at", { ascending: false })
            .limit(50),
          supabase
            .from("publisher_applications")
            .select(
              "id, user_id, applicant_type, organization_name, city_slug, phone, note, status"
            )
            .order("created_at", { ascending: false })
            .limit(50),
          supabase
            .from("listing_reports")
            .select("id, listing_id, reason, status, created_at")
            .order("created_at", { ascending: false })
            .limit(50),
        ]);

        if (!active) return;
        if (allProfiles) setUsers(allProfiles as ProfileRow[]);
        if (allListings) setListings(allListings as AdminListingRow[]);
        if (allApps) setApplications(allApps as ApplicationRow[]);
        if (allReports) setReports(allReports as ReportRow[]);
      } catch {
        if (active) setAuthState("unauthenticated");
      }
    }

    checkAccess();
    return () => {
      active = false;
    };
  }, []);

  const handleRoleChange = async (userId: string, nextRole: UserRole) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ role: nextRole })
      .eq("id", userId);

    if (!error) {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
      );
    }
  };

  const handleListingStatus = async (
    listingId: string,
    status: "approved" | "rejected"
  ) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("listings")
      .update({ status })
      .eq("id", listingId);

    if (!error) {
      setListings((prev) =>
        prev.map((item) => (item.id === listingId ? { ...item, status } : item))
      );
    }
  };

  const handleApplicationDecision = async (
    app: ApplicationRow,
    status: "approved" | "rejected"
  ) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("publisher_applications")
      .update({ status })
      .eq("id", app.id);

    if (!error) {
      setApplications((prev) =>
        prev.map((a) => (a.id === app.id ? { ...a, status } : a))
      );

      if (status === "approved") {
        await supabase
          .from("profiles")
          .update({ role: "publisher" })
          .eq("id", app.user_id);
        setUsers((prev) =>
          prev.map((u) =>
            u.id === app.user_id && u.role === "student"
              ? { ...u, role: "publisher" }
              : u
          )
        );
      }
    }
  };

  const handleResolveReport = async (reportId: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("listing_reports")
      .update({ status: "resolved" })
      .eq("id", reportId);

    if (!error) {
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: "resolved" } : r))
      );
    }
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
                className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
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

  const pendingApps = applications.filter((a) => a.status === "pending").length;
  const openReports = reports.filter((r) => r.status === "open").length;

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
            UniRehber Yönetim Paneli
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Yayınlayıcı başvuruları, ilan onayları, rol hiyerarşisi ve şikayet yönetimi.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-center">
            <span className="block text-xs text-slate-500">Pilot Şehir</span>
            <strong className="text-lg text-slate-900">{PILOT_CITIES.length}</strong>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-center">
            <span className="block text-xs text-slate-500">Bekleyen Başvuru</span>
            <strong className="text-lg text-indigo-600">{pendingApps}</strong>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-center">
            <span className="block text-xs text-slate-500">Açık Şikayet</span>
            <strong className="text-lg text-rose-600">{openReports}</strong>
          </div>
        </div>
      </div>

      {/* Sekmeler */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { key: "applications", label: `Yayınlayıcı Başvuruları (${applications.length})` },
          { key: "listings", label: `İlanlar (${listings.length})` },
          { key: "users", label: `Kullanıcılar & Roller (${users.length})` },
          { key: "reports", label: `Şikayetler (${reports.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() =>
              setActiveTab(
                tab.key as "applications" | "listings" | "users" | "reports"
              )
            }
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === tab.key
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sekme 1: Yayınlayıcı Başvuruları */}
      {activeTab === "applications" && (
        <section className="mt-6 space-y-3">
          {applications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Henüz Yayınlayıcı Başvurusu yok. `/basvuru` üzerinden gelen başvurular burada
              görünecek.
            </div>
          ) : (
            applications.map((app) => (
              <div
                key={app.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                      {app.applicant_type}
                    </span>
                    <span className="font-medium capitalize text-slate-500">
                      {app.city_slug}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${
                        app.status === "approved"
                          ? "bg-emerald-50 text-emerald-700"
                          : app.status === "rejected"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {app.status === "approved"
                        ? "Onaylandı (Yayınlayıcı)"
                        : app.status === "rejected"
                        ? "Reddedildi"
                        : "İnceleme Bekliyor"}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-bold text-slate-900">
                    {app.organization_name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{app.note}</p>
                  <p className="mt-1 text-xs text-slate-400">Tel: {app.phone}</p>
                </div>

                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => handleApplicationDecision(app, "approved")}
                    className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Onayla &amp; Yayınlayıcı Yap
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplicationDecision(app, "rejected")}
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Reddet
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Sekme 2: İlanlar */}
      {activeTab === "listings" && (
        <section className="mt-6 space-y-3">
          {listings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Henüz veritabanına eklenmiş ilan yok.
            </div>
          ) : (
            listings.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
              >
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
                  <h3 className="mt-1 font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-500">
                    {item.university} · {formatPrice(item.price, item.price_unit)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleListingStatus(item.id, "approved")}
                    className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Onayla
                  </button>
                  <button
                    type="button"
                    onClick={() => handleListingStatus(item.id, "rejected")}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    Reddet
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Sekme 3: Kullanıcılar & Roller */}
      {activeTab === "users" && (
        <section className="mt-6">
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
                {users.map((user) => {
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
                            !hasMinimumRole(currentRole, "admin")
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 disabled:bg-slate-100 disabled:text-slate-400"
                        >
                          {ROLE_ORDER.map((r) => (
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

      {/* Sekme 4: Şikayetler */}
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
                {rep.status === "open" && (
                  <button
                    type="button"
                    onClick={() => handleResolveReport(rep.id)}
                    className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    Çözüldü İşaretle
                  </button>
                )}
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}
