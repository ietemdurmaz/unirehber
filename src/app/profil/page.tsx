"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  FieldError,
  FieldErrors,
  FieldHint,
  Input,
  Label,
  NativeSelect,
  errorProps,
  focusFirstInvalid,
} from "@/components/ui/input";
import { PILOT_CITIES, formatPrice } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
import { LIMITS, cleanText, normalizeUsername } from "@/lib/validation";
import { ROLE_HIERARCHY, UserRole, hasMinimumRole } from "@/types/roles";

type PriceUnit = "ay" | "saat" | "gun";
type ListingStatus = "pending" | "approved" | "rejected" | "archived";

interface MiniListing {
  id: string;
  title: string;
  price: number;
  price_unit: PriceUnit;
  city_slug: string;
  status: ListingStatus;
}

const STATUS_LABEL: Record<ListingStatus, string> = {
  pending: "Onay bekliyor",
  approved: "Yayında",
  rejected: "Onaylanmadı",
  archived: "Yayından kaldırıldı",
};

// shortcut: newest 50 of each list, no paging; add range() paging if users keep more.
const LIST_LIMIT = 50;

const cityName = (slug: string) => PILOT_CITIES.find((c) => c.slug === slug)?.name ?? slug;

export default function ProfilPage() {
  const [state, setState] = useState<"loading" | "guest" | "ready" | "error">("loading");
  const [userId, setUserId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [savedUsername, setSavedUsername] = useState("");
  const [citySlug, setCitySlug] = useState("");
  const [savedCity, setSavedCity] = useState("");
  const [role, setRole] = useState<UserRole>("student");
  const [eduVerified, setEduVerified] = useState(false);
  const [favorites, setFavorites] = useState<MiniListing[]>([]);
  const [ownListings, setOwnListings] = useState<MiniListing[]>([]);
  const [listsError, setListsError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) return setState("guest");

      const [profileRes, favRes, ownRes] = await Promise.all([
        supabase.from("profiles").select("full_name, username, city_slug, role, edu_verified").eq("id", user.id).maybeSingle(),
        supabase
          .from("favorites")
          .select("listings(id, title, price, price_unit, city_slug, status)")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(LIST_LIMIT),
        supabase
          .from("listings")
          .select("id, title, price, price_unit, city_slug, status")
          .eq("owner_id", user.id)
          .order("created_at", { ascending: false })
          .limit(LIST_LIMIT),
      ]);
      if (!active) return;
      if (profileRes.error) return setState("error");

      const profile = profileRes.data;
      setUserId(user.id);
      setFullName(profile?.full_name || "");
      setUsername(profile?.username || "");
      setSavedUsername(profile?.username || "");
      setCitySlug(profile?.city_slug || "");
      setSavedCity(profile?.city_slug || "");
      const r = profile?.role;
      setRole(typeof r === "string" && r in ROLE_HIERARCHY ? (r as UserRole) : "student");
      setEduVerified(profile?.edu_verified === true);

      if (favRes.error || ownRes.error) setListsError(true);
      // RLS hides favorites whose listing is no longer visible; those come back as null.
      const favRows = (favRes.data ?? []) as unknown as { listings: MiniListing | null }[];
      setFavorites(favRows.flatMap((f) => (f.listings ? [f.listings] : [])));
      setOwnListings((ownRes.data ?? []) as MiniListing[]);
      setState("ready");
    }
    load().catch(() => {
      if (active) setState("error");
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || saving) return;
    setMessage(null);
    const form = e.currentTarget as HTMLFormElement;

    const name = cleanText(fullName, "Ad soyad", LIMITS.name, { required: false });
    // Legacy stored usernames may not fit the new rule; only validate when it changes.
    const usernameChanged = username.trim() !== savedUsername;
    const handle = usernameChanged ? normalizeUsername(username) : { ok: true as const, value: savedUsername };
    const cityChanged = citySlug !== savedCity;
    const invalid: FieldErrors = {
      full_name: name.ok ? undefined : name.error,
      username: handle.ok ? undefined : handle.error,
      city_slug:
        cityChanged && !PILOT_CITIES.some((c) => c.slug === citySlug) ? "Listeden bir şehir seç." : undefined,
    };
    setErrors(invalid);
    if (!name.ok || !handle.ok || invalid.city_slug) return focusFirstInvalid(form);

    setSaving(true);
    try {
      const patch: Record<string, string> = { full_name: name.value };
      if (usernameChanged) patch.username = handle.value;
      if (cityChanged) patch.city_slug = citySlug;
      // select() makes an RLS-filtered no-op visible instead of a silent "success".
      const { data, error } = await createClient()
        .from("profiles")
        .update(patch)
        .eq("id", userId)
        .select("id")
        .maybeSingle();

      if (error?.code === "23505") {
        setErrors({ username: "Bu kullanıcı adı başka bir üyede. Başka bir ad dene." });
        focusFirstInvalid(form);
      } else if (error || !data) {
        setMessage({ tone: "error", text: "Profil kaydedilemedi. Tekrar dene." });
      } else {
        setFullName(name.value);
        setUsername(handle.value);
        setSavedUsername(handle.value);
        setSavedCity(citySlug);
        setMessage({ tone: "success", text: "Profilin kaydedildi." });
      }
    } catch {
      setMessage({ tone: "error", text: "Bağlantı kurulamadı; profil kaydedilemedi." });
    } finally {
      setSaving(false);
    }
  };

  const removeFavorite = async (listingId: string) => {
    if (!userId || busyId) return;
    setBusyId(listingId);
    setMessage(null);
    try {
      const { error } = await createClient()
        .from("favorites")
        .delete()
        .eq("user_id", userId)
        .eq("listing_id", listingId);
      if (error) throw error;
      setFavorites((prev) => prev.filter((f) => f.id !== listingId));
    } catch {
      setMessage({ tone: "error", text: "Favori kaldırılamadı. Tekrar dene." });
    } finally {
      setBusyId(null);
    }
  };

  const archiveListing = async (listingId: string) => {
    if (busyId || !window.confirm("Bu ilanı yayından kaldırmak istiyor musun?")) return;
    setBusyId(listingId);
    setMessage(null);
    try {
      const { data, error } = await createClient()
        .from("listings")
        .update({ status: "archived" })
        .eq("id", listingId)
        .select("id");
      if (error || !data?.length) throw error ?? new Error("no rows");
      setOwnListings((prev) => prev.map((l) => (l.id === listingId ? { ...l, status: "archived" } : l)));
      setMessage({ tone: "success", text: "İlan yayından kaldırıldı." });
    } catch {
      setMessage({ tone: "error", text: "İlan yayından kaldırılamadı. Tekrar dene." });
    } finally {
      setBusyId(null);
    }
  };

  if (state === "loading") {
    return (
      <p role="status" className="shell py-16 text-ink-2">
        Profil yükleniyor…
      </p>
    );
  }

  if (state === "error") {
    return (
      <div className="shell py-16">
        <Alert tone="error" className="max-w-xl">
          Profil yüklenemedi. Sayfayı yenileyip tekrar dene.
        </Alert>
      </div>
    );
  }

  if (state === "guest") {
    return (
      <div className="shell py-16">
        <h1 className="text-[2rem] leading-tight text-ink">Profil</h1>
        <p className="mt-2 text-ink-2">Favorilerini ve ilanlarını görmek için giriş yap.</p>
        <div className="mt-6 flex gap-2">
          <Link href="/giris?next=%2Fprofil" className={buttonVariants()}>
            Giriş yap
          </Link>
          <Link href="/kayit" className={buttonVariants({ variant: "outline" })}>
            Hesap aç
          </Link>
        </div>
      </div>
    );
  }

  const canPublish = hasMinimumRole(role, "publisher");
  // Keep a legacy/unknown saved city selectable so saving the form does not silently change it.
  const cityOptions = PILOT_CITIES.some((c) => c.slug === savedCity) || !savedCity
    ? PILOT_CITIES
    : [...PILOT_CITIES, { slug: savedCity, name: cityName(savedCity) }];

  return (
    <div className="shell pb-16 pt-10 lg:pt-14">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div className="min-w-0">
          <h1 className="text-[2rem] leading-tight text-ink [overflow-wrap:anywhere]">{fullName || (username ? `@${username}` : "Profil")}</h1>
          <p className="mt-1 text-sm text-ink-2">
            {username && `@${username} · `}
            {ROLE_HIERARCHY[role].label}
            {eduVerified ? (
              <span className="text-ok"> · .edu.tr doğrulamalı</span>
            ) : (
              <span> · .edu.tr doğrulaması yok</span>
            )}
          </p>
        </div>
        {canPublish ? (
          <Link href="/ilan-ekle" className={buttonVariants()}>
            Yeni ilan ver
          </Link>
        ) : (
          <Link href="/ev-sahipleri#basvuru" className={buttonVariants({ variant: "outline" })}>
            Ev sahibiysen başvur
          </Link>
        )}
      </header>

      {message && (
        <Alert tone={message.tone} className="mt-6 max-w-2xl">
          {message.text}
        </Alert>
      )}
      {listsError && (
        <Alert tone="error" className="mt-6 max-w-2xl">
          Favorilerin ya da ilanların yüklenemedi. Sayfayı yenileyip tekrar dene.
        </Alert>
      )}

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <section aria-labelledby="bilgiler" className="self-start rounded-lg border border-line p-5 sm:p-6">
          <h2 id="bilgiler" className="text-lg text-ink">
            Bilgilerin
          </h2>
          <form method="post" onSubmit={handleSave} noValidate className="mt-4 space-y-5">
            <div>
              <Label htmlFor="p-ad">Ad soyad</Label>
              <Input
                id="p-ad"
                name="full_name"
                autoComplete="name"
                maxLength={LIMITS.name}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                {...errorProps("p-ad", errors.full_name)}
              />
              <FieldError id="p-ad">{errors.full_name}</FieldError>
            </div>
            <div>
              <Label htmlFor="p-kullanici">Kullanıcı adı</Label>
              <Input
                id="p-kullanici"
                name="username"
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                maxLength={30}
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                {...errorProps("p-kullanici", errors.username, "p-kullanici-ipucu")}
              />
              <FieldError id="p-kullanici">{errors.username}</FieldError>
              <FieldHint id="p-kullanici-ipucu">3-30 karakter: küçük harf, rakam, alt çizgi ya da nokta.</FieldHint>
            </div>
            <div>
              <Label htmlFor="p-sehir">Şehir</Label>
              <NativeSelect
                id="p-sehir"
                name="city_slug"
                autoComplete="off"
                value={citySlug}
                onChange={(e) => setCitySlug(e.target.value)}
                {...errorProps("p-sehir", errors.city_slug)}
              >
                {!savedCity && <option value="">Seçilmedi</option>}
                {cityOptions.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>
              <FieldError id="p-sehir">{errors.city_slug}</FieldError>
            </div>
            <Button type="submit" variant="ink" loading={saving}>
              Kaydet
            </Button>
          </form>
        </section>

        <div className="space-y-12">
          <section aria-labelledby="favoriler">
            <h2 id="favoriler" className="text-lg text-ink">
              Favorilerin <span className="ml-1 font-mono text-sm font-normal tabular-nums text-ink-2">({favorites.length})</span>
            </h2>
            {favorites.length === 0 ? (
              <p className="mt-3 text-ink-2">
                Henüz favorin yok.{" "}
                <Link href="/kesfet" className="text-accent underline hover:text-accent-hover max-sm:inline-block max-sm:py-3">
                  İlanlara göz at
                </Link>
              </p>
            ) : (
              <ul className="mt-3 border-t border-line">
                {favorites.map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-4 border-b border-line py-3">
                    <div className="min-w-0">
                      <Link href={`/ilan/${f.id}`} className="block truncate font-medium text-ink hover:underline max-sm:leading-11">
                        {f.title}
                      </Link>
                      <p className="text-sm text-ink-2">
                        {cityName(f.city_slug)} · <span className="tabular-nums">{formatPrice(f.price, f.price_unit)}</span>
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" loading={busyId === f.id} onClick={() => removeFavorite(f.id)}>
                      Kaldır
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {(canPublish || ownListings.length > 0) && (
            <section aria-labelledby="ilanlarim">
              <h2 id="ilanlarim" className="text-lg text-ink">
                İlanların <span className="ml-1 font-mono text-sm font-normal tabular-nums text-ink-2">({ownListings.length})</span>
              </h2>
              {ownListings.length === 0 ? (
                <p className="mt-3 text-ink-2">Henüz ilan vermedin.</p>
              ) : (
                <ul className="mt-3 border-t border-line">
                  {ownListings.map((l) => (
                    <li key={l.id} className="flex items-center justify-between gap-4 border-b border-line py-3">
                      <div className="min-w-0">
                        <Link href={`/ilan/${l.id}`} className="block truncate font-medium text-ink hover:underline max-sm:leading-11">
                          {l.title}
                        </Link>
                        <p className="text-sm text-ink-2">
                          <span className={l.status === "approved" ? "text-ok" : l.status === "rejected" ? "text-danger" : undefined}>
                            {STATUS_LABEL[l.status] ?? l.status}
                          </span>{" "}
                          · <span className="tabular-nums">{formatPrice(l.price, l.price_unit)}</span>
                        </p>
                      </div>
                      {(l.status === "approved" || l.status === "pending") && (
                        <Button variant="ghost" size="sm" loading={busyId === l.id} onClick={() => archiveListing(l.id)}>
                          Yayından kaldır
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
