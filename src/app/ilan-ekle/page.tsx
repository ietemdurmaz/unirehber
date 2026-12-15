"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PILOT_CITIES } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
import { LIMITS, validateListingForm } from "@/lib/validation";
import { UserRole, hasMinimumRole } from "@/types/roles";

export default function IlanEklePage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole>("student");
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [category, setCategory] = useState<"ev-oda" | "yurt" | "part-time">("ev-oda");
  const [subCategory, setSubCategory] = useState("1+1 Kiralık");
  const [citySlug, setCitySlug] = useState("erzincan");
  const [district, setDistrict] = useState("");
  const [university, setUniversity] = useState("Erzincan Binali Yıldırım Üniversitesi");
  const [distanceToCampus, setDistanceToCampus] = useState("");
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [priceUnit, setPriceUnit] = useState<"ay" | "saat" | "gun">("ay");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [description, setDescription] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdStatus, setCreatedStatus] = useState<"approved" | "pending" | null>(null);

  useEffect(() => {
    let active = true;
    async function loadSession() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!active) return;

        if (!user) {
          setCheckingAuth(false);
          return;
        }

        setUserId(user.id);
        const { data: profile } = await supabase
          .from("profiles")
          .select("role, full_name")
          .eq("id", user.id)
          .single();

        if (active && profile) {
          setUserRole((profile.role as UserRole) || "student");
          if (profile.full_name) setContactName(profile.full_name);
        }
      } finally {
        if (active) setCheckingAuth(false);
      }
    }
    loadSession();
    return () => {
      active = false;
    };
  }, []);

  const selectedCity = PILOT_CITIES.find((c) => c.slug === citySlug) ?? PILOT_CITIES[0];

  const handleCityChange = (slug: string) => {
    setCitySlug(slug);
    const found = PILOT_CITIES.find((c) => c.slug === slug);
    if (found && found.universities[0]) {
      setUniversity(found.universities[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || submitting) return;
    setError(null);

    const validated = validateListingForm({
      title,
      subCategory,
      district,
      distanceToCampus,
      price,
      contactName,
      contactPhone,
      description,
    });
    if (!validated.ok) {
      setError(validated.error);
      return;
    }
    if (!selectedCity.universities.includes(university)) {
      setError("Seçilen şehir için geçerli bir üniversite seç.");
      return;
    }
    const form = validated.value;

    setSubmitting(true);
    try {
      const supabase = createClient();
      const autoApprove = hasMinimumRole(userRole, "publisher");
      const targetStatus = autoApprove ? "approved" : "pending";

      const { error: insertError } = await supabase.from("listings").insert({
        owner_id: userId,
        title: form.title,
        category,
        sub_category: form.subCategory,
        city_slug: selectedCity.slug,
        district: form.district,
        university,
        distance_to_campus: form.distanceToCampus,
        price: form.price,
        price_unit: priceUnit,
        summary: form.summary,
        description: form.description,
        features: form.features,
        contact_name: form.contactName,
        contact_phone: form.contactPhone,
        status: targetStatus,
      });

      if (insertError) {
        setError("İlan kaydedilemedi. Yetkini ve bilgileri kontrol edip tekrar dene.");
        return;
      }

      setCreatedStatus(targetStatus);
    } catch {
      setError("Sunucuya bağlanırken bir hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <p className="text-sm text-slate-500">Oturum kontrol ediliyor...</p>
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md items-center px-4 py-12">
        <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <h1 className="text-xl font-bold text-slate-900">Yayınlayıcı Girişi Gerekli</h1>
          <p className="mt-2 text-sm text-slate-500">
            İlan yayınlayabilmek için onaylı bir Yayınlayıcı hesabıyla giriş yapmalısın.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/giris"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Giriş Yap
            </Link>
            <Link
              href="/basvuru"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Yayınlayıcı Ol
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!hasMinimumRole(userRole, "publisher")) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md items-center px-4 py-12">
        <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <span className="inline-block rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
            Yayınlayıcı Yetkisi Gerekli
          </span>
          <h1 className="mt-3 text-xl font-bold text-slate-900">
            İlan Yayınlama Yalnızca Onaylı Yayınlayıcılara Açıktır
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Öğrenci hesapları ilanları inceleyebilir, favorileyebilir ve yorum yapabilir.
            İlan yayınlamak için 1 dakikalık Yayınlayıcı Başvurusu gönderebilirsin.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/basvuru"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Yayınlayıcı Başvurusu Yap
            </Link>
            <Link
              href="/kesfet"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              İlanları Keşfet
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Yeni İlan Ver</h1>
        <p className="mt-1 text-sm text-slate-500">
          {hasMinimumRole(userRole, "publisher")
            ? "Yetkin sayesinde ilanların doğrudan yayına alınır."
            : "İlanın gönderildikten sonra yönetici onayından geçip yayına alınır."}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {createdStatus ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800">
            <strong>
              {createdStatus === "approved"
                ? "İlanın başarıyla yayınlandı!"
                : "İlanın onay kuyruğuna alındı!"}
            </strong>
            <p className="mt-1">
              {createdStatus === "approved"
                ? "Artık ilgili şehir sayfasında görüntülenebilir."
                : "Yöneticiler inceledikten sonra yayına alınacaktır."}
            </p>
            <button
              type="button"
              onClick={() => {
                setCreatedStatus(null);
                setTitle("");
                setDescription("");
              }}
              className="mt-3 font-semibold text-emerald-900 underline"
            >
              Yeni bir ilan daha ekle
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Kategori
                </label>
                <select
                  value={category}
                  onChange={(e) => {
                    const val = e.target.value as "ev-oda" | "yurt" | "part-time";
                    setCategory(val);
                    setPriceUnit(val === "part-time" ? "saat" : "ay");
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
                >
                  <option value="ev-oda">Kiralık Ev / Ev Arkadaşı</option>
                  <option value="yurt">KYK / Özel Yurt / Apart</option>
                  <option value="part-time">Part-Time İş</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Alt Tür
                </label>
                <input
                  required
                  type="text"
                  maxLength={LIMITS.shortText}
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  placeholder="Örn: 1+1 Kiralık, Özel Kız Yurdu, Barista"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Pilot Şehir
                </label>
                <select
                  value={citySlug}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
                >
                  {PILOT_CITIES.map((city) => (
                    <option key={city.slug} value={city.slug}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Yakın Üniversite
                </label>
                <select
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
                >
                  {selectedCity.universities.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  İlçe / Mahalle
                </label>
                <input
                  required
                  type="text"
                  maxLength={LIMITS.shortText}
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Örn: Merkez / İnönü Mah."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Kampüse Ulaşım
                </label>
                <input
                  type="text"
                  maxLength={LIMITS.shortText}
                  value={distanceToCampus}
                  onChange={(e) => setDistanceToCampus(e.target.value)}
                  placeholder="Örn: Kampüse 5 dk yürüme"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                İlan Başlığı
              </label>
              <input
                required
                type="text"
                maxLength={LIMITS.title}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn: Kampüse 5 dk 1+1 Eşyalı Öğrenci Dairesi"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Ücret (₺)
                </label>
                <input
                  required
                  type="number"
                  min={0}
                  max={LIMITS.priceMax}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="9500"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Birim
                </label>
                <select
                  value={priceUnit}
                  onChange={(e) =>
                    setPriceUnit(e.target.value as "ay" | "saat" | "gun")
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
                >
                  <option value="ay">Aylık</option>
                  <option value="saat">Saatlik</option>
                  <option value="gun">Günlük</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Telefon
                </label>
                <input
                  required
                  type="tel"
                  maxLength={LIMITS.phone}
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="05XX XXX XX XX"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                İletişim Adı
              </label>
              <input
                required
                type="text"
                maxLength={LIMITS.name}
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Ad Soyad veya İşletme Adı"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Açıklama
              </label>
              <textarea
                required
                rows={4}
                maxLength={LIMITS.description}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Kampüse ulaşım, eşya/çalışma saatleri ve önemli detayları yaz..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting ? "Kaydediliyor..." : "İlanı Yayınla"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
