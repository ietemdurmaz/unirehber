"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PILOT_CITIES, SAMPLE_LISTINGS, formatPrice } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
import { ROLE_HIERARCHY, UserRole, hasMinimumRole } from "@/types/roles";

interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  city_slug: string | null;
  role: UserRole;
}

const ROLE_ORDER: UserRole[] = ["founder", "admin", "moderator", "publisher", "student"];

export default function AdminPage() {
  const [authState, setAuthState] = useState<
    "loading" | "unauthenticated" | "forbidden" | "authorized"
  >("loading");
  const [currentRole, setCurrentRole] = useState<UserRole>("student");
  const [users, setUsers] = useState<ProfileRow[]>([]);
  const [listingStatuses, setListingStatuses] = useState<
    Record<string, "pending" | "approved" | "rejected">
  >(() =>
    Object.fromEntries(
      SAMPLE_LISTINGS.slice(0, 6).map((item, idx) => [
        item.id,
        idx < 2 ? "pending" : "approved",
      ])
    )
  );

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
          .select("id, full_name, email, city_slug, role")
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

        const { data: allProfiles } = await supabase
          .from("profiles")
          .select("id, full_name, email, city_slug, role")
          .order("created_at", { ascending: false })
          .limit(50);

        if (active && allProfiles) {
          setUsers(allProfiles as ProfileRow[]);
        }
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
        <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-lg font-bold text-rose-600">
            403
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Yetkisiz Erişim
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {authState === "unauthenticated"
              ? "Yönetim paneline erişmek için yetkili bir hesapla oturum açmalısın."
              : `Mevcut rolün (${ROLE_HIERARCHY[currentRole].label}) yönetim paneli için yeterli değil.`}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            {authState === "unauthenticated" && (
              <Link
                href="/giris"
                className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Giriş Yap
              </Link>
            )}
            <Link
              href="/"
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Ana Sayfaya Dön
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingCount = Object.values(listingStatuses).filter(
    (s) => s === "pending"
  ).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {ROLE_HIERARCHY[currentRole].label} Oturumu
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Yönetim Paneli
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Rol yetkilendirme ve ilan onay kuyruğu.
          </p>
        </div>

        <div className="flex gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-center">
            <span className="block text-xs text-slate-500">Pilot Şehir</span>
            <strong className="text-lg text-slate-900">{PILOT_CITIES.length}</strong>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-center">
            <span className="block text-xs text-slate-500">Onay Bekleyen</span>
            <strong className="text-lg text-amber-600">{pendingCount}</strong>
          </div>
        </div>
      </div>

      {/* Hesap Hiyerarşisi */}
      <section className="mt-8">
        <h2 className="text-base font-semibold text-slate-900">Hesap Hiyerarşisi</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ROLE_ORDER.map((roleKey) => {
            const role = ROLE_HIERARCHY[roleKey];
            return (
              <div
                key={role.key}
                className="rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${role.badgeClass}`}
                  >
                    {role.label}
                  </span>
                  <span className="text-xs text-slate-400">Lv.{role.level}</span>
                </div>
                <ul className="mt-3 space-y-1 text-xs text-slate-600">
                  {role.permissions.slice(0, 3).map((perm) => (
                    <li key={perm}>• {perm}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Kullanıcılar */}
      <section className="mt-10">
        <h2 className="text-base font-semibold text-slate-900">Kayıtlı Kullanıcılar</h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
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
                      <p className="font-medium text-slate-900">
                        {user.full_name || "İsimsiz Kullanıcı"}
                      </p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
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

      {/* İlan Onay Kuyruğu */}
      <section className="mt-10">
        <h2 className="text-base font-semibold text-slate-900">İlan Onay Kuyruğu</h2>
        <div className="mt-3 space-y-3">
          {SAMPLE_LISTINGS.slice(0, 6).map((item) => {
            const status = listingStatuses[item.id] ?? "pending";
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-500">
                      {item.cityName} · {item.subCategory}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        status === "approved"
                          ? "bg-emerald-50 text-emerald-700"
                          : status === "rejected"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {status === "approved"
                        ? "Yayında"
                        : status === "rejected"
                        ? "Reddedildi"
                        : "Onay Bekliyor"}
                    </span>
                  </div>
                  <h3 className="mt-1 font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-500">
                    {item.university} · {formatPrice(item.price, item.priceUnit)}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setListingStatuses((prev) => ({ ...prev, [item.id]: "approved" }))
                    }
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    Onayla
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setListingStatuses((prev) => ({ ...prev, [item.id]: "rejected" }))
                    }
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Reddet
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
