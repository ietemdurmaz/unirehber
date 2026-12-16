"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { FieldHint, Input, Label, NativeSelect } from "@/components/ui/input";
import { WRITABLE_CITIES } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
import { LIMITS, cleanText, normalizeUsername } from "@/lib/validation";

type Field = "name" | "username" | "email" | "password" | null;

const MIN_PASSWORD = 8;

export default function KayitPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [citySlug, setCitySlug] = useState<string>(WRITABLE_CITIES[0]?.slug ?? "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<{ field: Field; text: string } | null>(null);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const fail = (field: Field, text: string) => setError({ field, text });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);

    const name = cleanText(fullName, "Ad soyad", LIMITS.name);
    if (!name.ok) return fail("name", name.error);
    const handle = normalizeUsername(username);
    if (!handle.ok) return fail("username", handle.error);
    const mail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return fail("email", "Geçerli bir e-posta adresi yaz.");
    if (password.length < MIN_PASSWORD) {
      return fail("password", `Şifre en az ${MIN_PASSWORD} karakter olmalı.`);
    }
    if (!WRITABLE_CITIES.some((c) => c.slug === citySlug)) return fail(null, "Listeden bir şehir seç.");

    setLoading(true);
    try {
      const { data, error: signUpError } = await createClient().auth.signUp({
        email: mail,
        password,
        options: { data: { full_name: name.value, username: handle.value, city_slug: citySlug } },
      });

      if (signUpError) {
        const msg = signUpError.message.toLowerCase();
        if (msg.includes("already registered")) {
          fail("email", "Bu e-posta adresiyle zaten bir hesap var. Giriş yapmayı dene.");
        } else if (msg.includes("database error")) {
          fail("username", "Bu kullanıcı adı alınmış olabilir. Başka bir kullanıcı adı dene.");
        } else if (msg.includes("password")) {
          fail("password", "Şifre yeterince güçlü değil. Harf ve rakam karıştırarak daha uzun bir şifre seç.");
        } else {
          fail(null, "Hesap açılamadı. Bilgilerini kontrol edip tekrar dene.");
        }
        setLoading(false);
        return;
      }

      if (data.session) {
        router.push("/profil");
        router.refresh();
        return;
      }
      setNeedsConfirm(true);
      setLoading(false);
    } catch {
      fail(null, "Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.");
      setLoading(false);
    }
  };

  const invalid = (field: Field) => (error?.field === field ? true : undefined);
  const describedBy = (field: Field, hint?: string) =>
    [error?.field === field ? "kayit-hata" : null, hint].filter(Boolean).join(" ") || undefined;

  return (
    <div className="border-b border-line bg-paper-2">
      <div className="shell flex justify-center py-10 sm:py-16 lg:py-20">
      <div className="w-full max-w-md rounded-lg border border-line bg-surface p-5 sm:p-8">
        <h1 className="text-2xl text-ink">Hesap aç</h1>
        <p className="mt-2 text-ink-2">
          E-posta adresin gizli kalır. Toplulukta yalnızca kullanıcı adın görünür.
        </p>

        {needsConfirm ? (
          <div className="mt-8 space-y-4">
            <Alert tone="success">
              Hesabın oluşturuldu. {email.trim()} adresine bir onay bağlantısı gönderdik; bağlantıya
              tıkladıktan sonra giriş yapabilirsin.
            </Alert>
            <Link href="/giris" className={buttonVariants({ variant: "outline" })}>
              Giriş sayfasına git
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {error && (
              <Alert tone="error" id="kayit-hata">
                {error.text}
              </Alert>
            )}
            <div>
              <Label htmlFor="k-ad">Ad soyad</Label>
              <Input
                id="k-ad"
                autoComplete="name"
                maxLength={LIMITS.name}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                aria-invalid={invalid("name")}
                aria-describedby={describedBy("name")}
              />
            </div>
            <div>
              <Label htmlFor="k-kullanici">Kullanıcı adı</Label>
              <Input
                id="k-kullanici"
                autoComplete="username"
                autoCapitalize="none"
                maxLength={30}
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                aria-invalid={invalid("username")}
                aria-describedby={describedBy("username", "k-kullanici-ipucu")}
              />
              <FieldHint id="k-kullanici-ipucu">3-30 karakter: küçük harf, rakam, alt çizgi ya da nokta.</FieldHint>
            </div>
            <div>
              <Label htmlFor="k-sehir">Okuduğun ya da okuyacağın şehir</Label>
              <NativeSelect id="k-sehir" value={citySlug} onChange={(e) => setCitySlug(e.target.value)}>
                {WRITABLE_CITIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div>
              <Label htmlFor="k-eposta">E-posta</Label>
              <Input
                id="k-eposta"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={invalid("email")}
                aria-describedby={describedBy("email", "k-eposta-ipucu")}
              />
              <FieldHint id="k-eposta-ipucu">
                Üniversite adresini (.edu.tr) kullanmanı öneririz. Bu adresle doğrulama işareti
                henüz verilmiyor.
              </FieldHint>
            </div>
            <div>
              <Label htmlFor="k-sifre">Şifre</Label>
              <Input
                id="k-sifre"
                type="password"
                autoComplete="new-password"
                minLength={MIN_PASSWORD}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={invalid("password")}
                aria-describedby={describedBy("password", "k-sifre-ipucu")}
              />
              <FieldHint id="k-sifre-ipucu">En az {MIN_PASSWORD} karakter.</FieldHint>
            </div>

            <p className="text-sm leading-relaxed text-ink-2">
              Hesap açarak{" "}
              <Link href="/yasal/kullanim-kosullari" className="underline">
                kullanım koşullarını
              </Link>{" "}
              kabul etmiş olursun. Verilerini nasıl işlediğimiz{" "}
              <Link href="/yasal/kvkk" className="underline">
                KVKK aydınlatma metninde
              </Link>
              .
            </p>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Hesap açılıyor…" : "Hesap aç"}
            </Button>
          </form>
        )}

        <p className="mt-8 border-t border-line pt-5 text-sm text-ink-2">
          Zaten hesabın var mı?{" "}
          <Link href="/giris" className="text-accent underline">
            Giriş yap
          </Link>
        </p>
      </div>
    </div>
    </div>
  );
}
