"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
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
import { PILOT_CITIES } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
import { LIMITS, cleanText, normalizeUsername } from "@/lib/validation";

const MIN_PASSWORD = 8;
const DEFAULT_CITY: string = PILOT_CITIES[0]?.slug ?? "";

export default function KayitPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [citySlug, setCitySlug] = useState(DEFAULT_CITY);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  // null: show the form; "": account created, but the page was left since, so no address is shown.
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const visit = useRef(0);
  const attempt = useRef(0);

  // Navigation only hides this page and keeps its state, so the next visitor would find the password
  // and the "check your inbox" screen; an unfinished form keeps its other fields.
  useLayoutEffect(
    () => () => {
      visit.current += 1;
      setPassword("");
      setLoading(false);
      setConfirmEmail(null);
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    const form = e.currentTarget as HTMLFormElement;
    const fail = (field: string, text: string) => {
      setErrors({ [field]: text });
      focusFirstInvalid(form);
    };

    const name = cleanText(fullName, "Ad soyad", LIMITS.name);
    const handle = normalizeUsername(username);
    const mail = email.trim();
    const invalid: FieldErrors = {
      full_name: name.ok ? undefined : name.error,
      username: handle.ok ? undefined : handle.error,
      city_slug: PILOT_CITIES.some((c) => c.slug === citySlug) ? undefined : "Listeden bir şehir seç.",
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) ? undefined : "Geçerli bir e-posta adresi yaz.",
      password: password.length < MIN_PASSWORD ? `Şifre en az ${MIN_PASSWORD} karakter olmalı.` : undefined,
    };
    setErrors(invalid);
    if (!name.ok || !handle.ok || Object.values(invalid).some(Boolean)) return focusFirstInvalid(form);

    const submittedVisit = visit.current;
    // Leaving re-enables the form, so an older attempt can still answer after a newer one is sent.
    const thisAttempt = (attempt.current += 1);
    setLoading(true);
    try {
      const { data, error: signUpError } = await createClient().auth.signUp({
        email: mail,
        password,
        options: { data: { full_name: name.value, username: handle.value, city_slug: citySlug } },
      });
      if (attempt.current !== thisAttempt) return;

      if (signUpError) {
        const msg = signUpError.message.toLowerCase();
        if (msg.includes("already registered")) {
          fail("email", "Bu e-posta adresiyle zaten bir hesap var. Giriş yapmayı dene.");
        } else if (msg.includes("database error")) {
          fail("username", "Bu kullanıcı adı alınmış olabilir. Başka bir kullanıcı adı dene.");
        } else if (msg.includes("password")) {
          fail("password", "Şifre yeterince güçlü değil. Harf ve rakam karıştırarak daha uzun bir şifre seç.");
        } else if (signUpError.status === 0) {
          setError("Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.");
        } else {
          setError("Hesap açılamadı. Bilgilerini kontrol edip tekrar dene.");
        }
        setLoading(false);
        return;
      }

      setFullName("");
      setUsername("");
      setCitySlug(DEFAULT_CITY);
      setEmail("");
      if (data.session) {
        router.push("/profil");
        router.refresh();
        return;
      }
      setConfirmEmail(visit.current === submittedVisit ? mail : "");
      setLoading(false);
    } catch {
      if (attempt.current !== thisAttempt) return;
      setError("Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.");
      setLoading(false);
    }
  };

  return (
    <div className="border-b border-line bg-paper-2">
      <div className="shell flex justify-center py-10 sm:py-16 lg:py-20">
      <div className="w-full max-w-md rounded-lg border border-line bg-surface p-5 sm:p-8">
        <h1 className="text-2xl text-ink">Hesap aç</h1>
        <p className="mt-2 text-ink-2">
          E-posta adresin gizli kalır. Toplulukta yalnızca kullanıcı adın görünür.
        </p>

        {confirmEmail !== null ? (
          <div className="mt-8 space-y-4">
            <Alert tone="success">
              Hesabın oluşturuldu. {confirmEmail || "E-posta"} adresine bir onay bağlantısı gönderdik; bağlantıya
              tıkladıktan sonra giriş yapabilirsin.
            </Alert>
            <Link href="/giris" className={buttonVariants({ variant: "outline" })}>
              Giriş sayfasına git
            </Link>
          </div>
        ) : (
          <form method="post" onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {error && (
              <Alert tone="error">
                {error}
              </Alert>
            )}
            <div>
              <Label htmlFor="k-ad">Ad soyad</Label>
              <Input
                id="k-ad"
                name="full_name"
                autoComplete="name"
                maxLength={LIMITS.name}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                {...errorProps("k-ad", errors.full_name)}
              />
              <FieldError id="k-ad">{errors.full_name}</FieldError>
            </div>
            <div>
              <Label htmlFor="k-kullanici">Kullanıcı adı</Label>
              <Input
                id="k-kullanici"
                name="username"
                spellCheck={false}
                autoComplete="username"
                autoCapitalize="none"
                maxLength={30}
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                {...errorProps("k-kullanici", errors.username, "k-kullanici-ipucu")}
              />
              <FieldError id="k-kullanici">{errors.username}</FieldError>
              <FieldHint id="k-kullanici-ipucu">3-30 karakter: küçük harf, rakam, alt çizgi ya da nokta.</FieldHint>
            </div>
            <div>
              <Label htmlFor="k-sehir">Okuduğun ya da okuyacağın şehir</Label>
              <NativeSelect
                id="k-sehir"
                name="city_slug"
                autoComplete="off"
                value={citySlug}
                onChange={(e) => setCitySlug(e.target.value)}
                {...errorProps("k-sehir", errors.city_slug)}
              >
                {PILOT_CITIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>
              <FieldError id="k-sehir">{errors.city_slug}</FieldError>
            </div>
            <div>
              <Label htmlFor="k-eposta">E-posta</Label>
              <Input
                id="k-eposta"
                name="email"
                type="email"
                spellCheck={false}
                autoCapitalize="none"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                {...errorProps("k-eposta", errors.email, "k-eposta-ipucu")}
              />
              <FieldError id="k-eposta">{errors.email}</FieldError>
              <FieldHint id="k-eposta-ipucu">
                Üniversite adresini (.edu.tr) yazarsan, onayladığında hesabına “.edu.tr doğrulamalı”
                işareti eklenir.
              </FieldHint>
            </div>
            <div>
              <Label htmlFor="k-sifre">Şifre</Label>
              <Input
                id="k-sifre"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={MIN_PASSWORD}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                {...errorProps("k-sifre", errors.password, "k-sifre-ipucu")}
              />
              <FieldError id="k-sifre">{errors.password}</FieldError>
              <FieldHint id="k-sifre-ipucu">En az {MIN_PASSWORD} karakter.</FieldHint>
            </div>

            <p className="text-sm leading-relaxed text-ink-2">
              Hesap açarak{" "}
              <Link href="/yasal/kullanim-kosullari" className="underline hover:text-ink">
                kullanım koşullarını
              </Link>{" "}
              kabul etmiş olursun. Verilerini nasıl işlediğimiz{" "}
              <Link href="/yasal/kvkk" className="underline hover:text-ink">
                KVKK aydınlatma metninde
              </Link>
              .
            </p>

            <Button type="submit" loading={loading} className="w-full">
              Hesap aç
            </Button>
          </form>
        )}

        <p className="mt-8 border-t border-line pt-5 text-sm text-ink-2">
          Zaten hesabın var mı?{" "}
          <Link href="/giris" className="text-accent underline hover:text-accent-hover max-sm:inline-block max-sm:py-3">
            Giriş yap
          </Link>
        </p>
      </div>
    </div>
    </div>
  );
}
