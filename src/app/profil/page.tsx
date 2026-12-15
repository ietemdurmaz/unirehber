"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { LIMITS, cleanText, normalizeUsername } from "@/lib/validation";
import { ROLE_HIERARCHY, UserRole, hasMinimumRole } from "@/types/roles";

export default function ProfilPage() {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [savedUsername, setSavedUsername] = useState("");
  const [citySlug, setCitySlug] = useState("");
  const [role, setRole] = useState<UserRole>("student");
  const [favCount, setFavCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!active || !user) {
          setLoading(false);
          return;
        }
        setUserId(user.id);

        const [{ data: profile }, { count }] = await Promise.all([
          supabase
            .from("profiles")
            .select("full_name, username, city_slug, role")
            .eq("id", user.id)
            .maybeSingle(),
          supabase
            .from("favorites")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id),
        ]);

        if (!active) return;
        setFullName(profile?.full_name || "");
        setUsername(profile?.username || `uye_${user.id.slice(0, 6)}`);
        setSavedUsername(profile?.username || "");
        setCitySlug(profile?.city_slug || "erzincan");
        setRole((profile?.role as UserRole) || "student");
        setFavCount(count ?? 0);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || saving) return;
    setMessage(null);

    const name = cleanText(fullName, "Ad soyad", LIMITS.name, { required: false });
    if (!name.ok) return setMessage(name.error);
    // Legacy stored usernames may not fit the new rule; only validate when it changes.
    const usernameChanged = username.trim() !== savedUsername;
    const handle = usernameChanged
      ? normalizeUsername(username)
      : { ok: true as const, value: savedUsername };
    if (!handle.ok) return setMessage(handle.error);

    setSaving(true);
    try {
      const supabase = createClient();
      // select() makes an RLS-filtered no-op visible instead of a silent "success".
      const { data, error } = await supabase
        .from("profiles")
        .update(
          usernameChanged
            ? { full_name: name.value, username: handle.value }
            : { full_name: name.value }
        )
        .eq("id", userId)
        .select("id")
        .maybeSingle();

      if (error || !data) {
        setMessage(
          error?.code === "23505"
            ? "Bu kullanıcı adı başka bir üye tarafından kullanılıyor."
            : "Profil güncellenemedi. Lütfen tekrar dene."
        );
      } else {
        setFullName(name.value);
        setUsername(handle.value);
        setSavedUsername(handle.value);
        setMessage("Profilin güncellendi!");
      }
    } catch {
      setMessage("Bağlantı hatası: profil güncellenemedi.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <p className="text-sm text-slate-500">Profil yükleniyor...</p>
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md items-center px-4 py-12">
        <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <h1 className="text-xl font-bold text-slate-900">Profilini Görüntüle</h1>
          <p className="mt-2 text-sm text-slate-500">
            @kullaniciadi ayarların, favorilerin ve başvuru durumun için giriş yap.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/giris"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Giriş Yap
            </Link>
            <Link
              href="/kayit"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700"
            >
              Kayıt Ol
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const roleInfo = ROLE_HIERARCHY[role];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white">
              {(fullName || username || "U").charAt(0).toUpperCase()}
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                {fullName || `@${username}`}
              </h1>
              <p className="text-sm text-slate-500">@{username}</p>
            </div>
          </div>

          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${roleInfo.badgeClass}`}
          >
            {roleInfo.label}
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <span className="text-xs text-slate-500">Şehir</span>
            <p className="mt-1 font-bold capitalize text-slate-900">{citySlug}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <span className="text-xs text-slate-500">Kayıtlı Favoriler</span>
            <p className="mt-1 font-bold text-slate-900">{favCount} ilan</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <span className="text-xs text-slate-500">İlan Yetkisi</span>
            <p className="mt-1 font-bold text-slate-900">
              {hasMinimumRole(role, "publisher") ? "Aktif" : "Öğrenci (Görüntüleme)"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-8 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Profil Bilgileri</h2>
          {message && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm text-indigo-800">
              {message}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Ad Soyad
              </label>
              <input
                type="text"
                maxLength={LIMITS.name}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Kullanıcı Adı (@)
              </label>
              <input
                type="text"
                maxLength={30}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {saving ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
          </button>
        </form>
      </div>
    </div>
  );
}
