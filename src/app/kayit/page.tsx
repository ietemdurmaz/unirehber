"use client";

import Link from "next/link";
import { useState } from "react";
import { PILOT_CITIES } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
import { LIMITS, cleanText, normalizeUsername } from "@/lib/validation";

export default function KayitPage() {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [citySlug, setCitySlug] = useState("erzincan");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);

    const name = cleanText(fullName, "Ad soyad", LIMITS.name);
    if (!name.ok) {
      setError(name.error);
      return;
    }
    const handle = normalizeUsername(username);
    if (!handle.ok) {
      setError(handle.error);
      return;
    }
    if (!PILOT_CITIES.some((c) => c.slug === citySlug)) {
      setError("Geçerli bir şehir seç.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.value,
            username: handle.value,
            city_slug: citySlug,
          },
        },
      });

      if (signUpError) {
        const msg = signUpError.message.toLowerCase();
        setError(
          msg.includes("already registered")
            ? "Bu e-posta adresiyle zaten bir hesap var. Giriş yapmayı dene."
            : msg.includes("password")
            ? "Şifre yeterince güçlü değil. En az 6 karakterlik daha güçlü bir şifre seç."
            : msg.includes("database error")
            ? "Bu kullanıcı adı alınmış olabilir. Başka bir kullanıcı adı dene."
            : "Kayıt tamamlanamadı. Bilgilerini kontrol edip tekrar dene."
        );
        setLoading(false);
        return;
      }

      setSuccess(true);
      setLoading(false);
    } catch {
      setError("Kayıt sırasında bir hata oluştu.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xs">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Öğrenci Hesabı Oluştur
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          E-posta adresin gizli kalır; toplulukta seçtiğin @kullaniciadi görünür.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        {success ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800">
            <strong>Hesabın oluşturuldu!</strong> E-posta doğrulaması açıksa gelen kutunu
            kontrol edebilir veya doğrudan{" "}
            <Link href="/giris" className="font-semibold underline">
              giriş yapabilirsin
            </Link>
            .
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Ad Soyad
              </label>
              <input
                type="text"
                required
                maxLength={LIMITS.name}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Adın Soyadın"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Kullanıcı Adı (Instagram tarzı)
              </label>
              <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 focus-within:border-slate-900 focus-within:bg-white">
                <span className="text-sm font-semibold text-slate-400">@</span>
                <input
                  type="text"
                  required
                  maxLength={30}
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  placeholder="kullaniciadin"
                  className="w-full bg-transparent py-2.5 pl-1 text-sm text-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Şehir
              </label>
              <select
                value={citySlug}
                onChange={(e) => setCitySlug(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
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
                E-posta
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ogrenci@universite.edu.tr"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Şifre
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="En az 6 karakter"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
              />
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500">
              Kayıt olarak{" "}
              <Link href="/yasal/kullanim-kosullari" className="underline">
                Kullanım Koşulları
              </Link>
              ,{" "}
              <Link href="/yasal/gizlilik-politikasi" className="underline">
                Gizlilik Politikası
              </Link>{" "}
              ve{" "}
              <Link href="/yasal/kvkk" className="underline">
                KVKK Aydınlatma Metni
              </Link>
              &apos;ni kabul etmiş sayılırsın.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? "Oluşturuluyor..." : "Hesap Oluştur"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-500">
          Zaten hesabın var mı?{" "}
          <Link href="/giris" className="font-semibold text-slate-900 hover:underline">
            Giriş Yap
          </Link>
        </p>
      </div>
    </div>
  );
}
