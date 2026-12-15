"use client";

import { useState } from "react";
import { PILOT_CITIES, SAMPLE_LISTINGS, formatPrice } from "@/data/pilotData";
import { ROLE_HIERARCHY, UserRole } from "@/types/roles";

interface MockUser {
  id: string;
  name: string;
  email: string;
  city: string;
  role: UserRole;
}

const INITIAL_USERS: MockUser[] = [
  {
    id: "u-1",
    name: "İ. Etem Durmaz",
    email: "kurucu@unirehber.app",
    city: "Erzincan",
    role: "founder",
  },
  {
    id: "u-2",
    name: "Zeynep Kaya",
    email: "admin@unirehber.app",
    city: "İstanbul",
    role: "admin",
  },
  {
    id: "u-3",
    name: "Ahmet Demir",
    email: "yonetici@unirehber.app",
    city: "Ankara",
    role: "moderator",
  },
  {
    id: "u-4",
    name: "Kampüs Yurt Yönetimi",
    email: "yayinlayici@unirehber.app",
    city: "Kocaeli",
    role: "publisher",
  },
  {
    id: "u-5",
    name: "Mert Yılmaz",
    email: "ogrenci@unirehber.app",
    city: "Manisa",
    role: "student",
  },
];

const ROLE_ORDER: UserRole[] = ["founder", "admin", "moderator", "publisher", "student"];

export default function AdminPage() {
  const [users, setUsers] = useState<MockUser[]>(INITIAL_USERS);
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

  const handleRoleChange = (userId: string, nextRole: UserRole) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
    );
  };

  const handleStatusChange = (
    listingId: string,
    status: "pending" | "approved" | "rejected"
  ) => {
    setListingStatuses((prev) => ({ ...prev, [listingId]: status }));
  };

  const pendingCount = Object.values(listingStatuses).filter(
    (s) => s === "pending"
  ).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800">
            Yönetim &amp; Yetki Merkezi
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            UniRehber Yönetici Paneli
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Hesap hiyerarşisi, rol yetkilendirme ve ilan onay kuyruğunu tek yerden yönet.
          </p>
        </div>

        <div className="flex gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-center">
            <span className="block text-xs text-slate-500">Pilot Şehir</span>
            <strong className="text-lg text-slate-900">{PILOT_CITIES.length}</strong>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-center">
            <span className="block text-xs text-slate-500">Onay Bekleyen</span>
            <strong className="text-lg text-amber-600">{pendingCount}</strong>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-center">
            <span className="block text-xs text-slate-500">Toplam Rol</span>
            <strong className="text-lg text-indigo-600">{ROLE_ORDER.length}</strong>
          </div>
        </div>
      </div>

      {/* Hesap Hiyerarşisi */}
      <section className="mt-8">
        <h2 className="text-lg font-bold text-slate-900">Hesap Hiyerarşisi ve Yetkiler</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ROLE_ORDER.map((roleKey) => {
            const role = ROLE_HIERARCHY[roleKey];
            return (
              <div
                key={role.key}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${role.badgeClass}`}
                  >
                    {role.label}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    Lv.{role.level}
                  </span>
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                  {role.permissions.map((perm) => (
                    <li key={perm}>• {perm}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Kullanıcı Rol Yönetimi */}
      <section className="mt-10">
        <h2 className="text-lg font-bold text-slate-900">Kullanıcı ve Rol Yönetimi</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Kullanıcı</th>
                <th className="px-4 py-3">Şehir</th>
                <th className="px-4 py-3">Mevcut Rol</th>
                <th className="px-4 py-3">Rol Değiştir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => {
                const roleInfo = ROLE_HIERARCHY[user.role];
                return (
                  <tr key={user.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{user.city}</td>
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
                        disabled={user.role === "founder"}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 disabled:bg-slate-100 disabled:text-slate-400"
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
        <h2 className="text-lg font-bold text-slate-900">İlan Onay Kuyruğu</h2>
        <div className="mt-4 space-y-3">
          {SAMPLE_LISTINGS.slice(0, 6).map((item) => {
            const status = listingStatuses[item.id] ?? "pending";
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-indigo-600">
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
                    onClick={() => handleStatusChange(item.id, "approved")}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Onayla
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(item.id, "rejected")}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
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
