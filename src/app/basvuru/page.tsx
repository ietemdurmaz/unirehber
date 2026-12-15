"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PILOT_CITIES } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
import { LIMITS, cleanText, validatePhone } from "@/lib/validation";
import { UserRole, hasMinimumRole } from "@/types/roles";

const APPLICANT_TYPES = ["ev-sahibi", "yurt-isletmesi", "isveren", "kampus-temsilcisi"] as const;
type ApplicantType = (typeof APPLICANT_TYPES)[number];

export default function BasvuruPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole>("student");
  const [checking, setChecking] = useState(true);

  const [applicantType, setApplicantType] = useState<ApplicantType>("yurt-isletmesi");
  const [organizationName, setOrganizationName] = useState("");
  const [citySlug, setCitySlug] = useState("erzincan");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!active) return;

        if (!user) {
          setChecking(false);
          return;
        }
        setUserId(user.id);
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();

        if (active && profile?.role) {
          setUserRole(profile.role as UserRole);
        }
      } finally {
        if (active) setChecking(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || submitting) return;
    setError(null);

    const org = cleanText(organizationName, "Ad soyad / işletme adı", LIMITS.title);
    if (!org.ok) return setError(org.error);
    const tel = validatePhone(phone);
    if (!tel.ok) return setError(tel.error);
    const text = cleanText(note, "Kısa açıklama", LIMITS.note);
    if (!text.ok) return setError(text.error);
    if (!APPLICANT_TYPES.includes(applicantType)) return setError("Geçerli bir başvuru türü seç.");
    if (!PILOT_CITIES.some((c) => c.slug === citySlug)) return setError("Geçerli bir şehir seç.");

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error: insertError } = await supabase
        .from("publisher_applications")
        .insert({
          user_id: userId,
          applicant_type: applicantType,
          organization_name: org.value,
          city_slug: citySlug,
          phone: tel.value,
          note: text.value,
          status: "pending",
        });

      if (insertError) {
        setError(
          insertError.code === "23505"
            ? "Zaten bekleyen bir başvurun var. Sonucunu bekleyebilirsin."
            : "Başvuru gönderilemedi. Lütfen tekrar dene."
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setError("Başvuru gönderilirken bir hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <p className="text-sm text-slate-500">Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-10">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          Doğrulanmış Yayınlayıcı Programı
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Yayınlayıcı Başvurusu
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          UniRehber&apos;de öğrencilerin güvenliği için ilanlar yalnızca başvurusu onaylanan
          ev sahipleri, yurt/apart işletmeleri, işverenler ve kampüs temsilcileri tarafından
          yayınlanır.
        </p>

        {userId && hasMinimumRole(userRole, "publisher") ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
            <strong>Zaten Yayınlayıcı yetkisine sahipsin!</strong>
            <p className="mt-1">
              Doğrudan ilan ekleme sayfasından yeni barınma veya part-time iş ilanı
              yayınlayabilirsin.
            </p>
            <Link
              href="/ilan-ekle"
              className="mt-4 inline-block rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
            >
              Yeni İlan Yayınla →
            </Link>
          </div>
        ) : !userId ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
            <p className="text-sm font-semibold text-slate-900">
              Başvuru yapabilmek için önce hesabına giriş yapmalısın.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Hesabın onaylandığında mevcut hesabın otomatik olarak Yayınlayıcı rolüne
              yükseltilir.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Link
                href="/giris"
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Giriş Yap
              </Link>
              <Link
                href="/kayit"
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700"
              >
                Hesap Oluştur
              </Link>
            </div>
          </div>
        ) : submitted ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-900">
            <strong>Başvurun alındı!</strong>
            <p className="mt-1">
              Yönetici ekibimiz bilgilerini inceledikten sonra hesabını{" "}
              <strong>Yayınlayıcı</strong> rolüne yükseltecektir.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Başvuru Türü
                </label>
                <select
                  value={applicantType}
                  onChange={(e) =>
                    setApplicantType(e.target.value as ApplicantType)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
                >
                  <option value="yurt-isletmesi">Yurt / Apart İşletmesi</option>
                  <option value="ev-sahibi">Ev Sahibi / Emlak</option>
                  <option value="isveren">İşveren (Kafe, Mağaza, Şirket)</option>
                  <option value="kampus-temsilcisi">Kampüs Temsilcisi</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Faaliyet Şehri
                </label>
                <select
                  value={citySlug}
                  onChange={(e) => setCitySlug(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
                >
                  {PILOT_CITIES.map((city) => (
                    <option key={city.slug} value={city.slug}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Ad Soyad / İşletme Adı
                </label>
                <input
                  required
                  type="text"
                  maxLength={LIMITS.title}
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  placeholder="Örn: Yıldız Kız Öğrenci Yurdu"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  İletişim Telefonu
                </label>
                <input
                  required
                  type="tel"
                  maxLength={LIMITS.phone}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05XX XXX XX XX"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Kısa Açıklama (Hangi tür ilanlar paylaşacaksınız?)
              </label>
              <textarea
                required
                rows={4}
                maxLength={LIMITS.note}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="İşletmeniz, mülkünüz veya üniversite topluluğunuz hakkında kısa bilgi verin..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting ? "Gönderiliyor..." : "Yayınlayıcı Başvurusunu Gönder"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
