"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  FieldError,
  FieldErrors,
  Input,
  Label,
  errorProps,
  focusFirstInvalid,
} from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { safeRedirectPath } from "@/lib/validation";

export default function GirisPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  // Navigation only hides this page and keeps its state, so the next visitor would find the password.
  useLayoutEffect(
    () => () => {
      setPassword("");
      setShowPassword(false);
      setLoading(false);
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    const invalid: FieldErrors = {
      email: !email.trim()
        ? "E-posta adresini yaz."
        : !email.includes("@")
          ? "Geçerli bir e-posta adresi yaz."
          : undefined,
      password: password ? undefined : "Şifreni yaz.",
    };
    setErrors(invalid);
    if (invalid.email || invalid.password) return focusFirstInvalid(e.currentTarget as HTMLFormElement);
    setLoading(true);

    try {
      const { error: signInError } = await createClient().auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(
          signInError.code === "email_not_confirmed"
            ? "E-posta adresini henüz onaylamadın. Gelen kutundaki onay bağlantısına tıkla."
            : signInError.status === 0
              ? "Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene."
              : signInError.status === 400
                ? "E-posta ya da şifre yanlış. Tekrar dene."
                : "Şu anda giriş yapılamıyor. Biraz sonra tekrar dene."
        );
        setLoading(false);
        return;
      }

      setEmail("");
      // Read at submit time: avoids useSearchParams, which would need a Suspense boundary here.
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(safeRedirectPath(next));
      router.refresh();
    } catch {
      setError("Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.");
      setLoading(false);
    }
  };

  return (
    <div className="border-b border-line bg-paper-2">
      <div className="shell flex justify-center py-10 sm:py-16 lg:py-20">
      <div className="w-full max-w-sm rounded-lg border border-line bg-surface p-5 sm:p-8">
        <h1 className="text-2xl text-ink">Giriş yap</h1>
        <p className="mt-2 text-ink-2">ÜniAlo hesabınla devam et.</p>

        <form method="post" onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          {error && (
            <Alert tone="error">
              {error}
            </Alert>
          )}
          <div>
            <Label htmlFor="g-eposta">E-posta</Label>
            <Input
              id="g-eposta"
              name="email"
              type="email"
              spellCheck={false}
              autoCapitalize="none"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              {...errorProps("g-eposta", errors.email)}
            />
            <FieldError id="g-eposta">{errors.email}</FieldError>
          </div>
          <div>
            <Label htmlFor="g-sifre">Şifre</Label>
            <div className="relative">
              <Input
                id="g-sifre"
                name="password"
                spellCheck={false}
                autoCapitalize="none"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                {...errorProps("g-sifre", errors.password)}
                className="pr-20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-0 min-w-11 rounded-md px-3 text-sm text-ink-2 hover:bg-paper-3 hover:text-ink"
              >
                {showPassword ? "Gizle" : "Göster"}
                <span className="sr-only"> şifreyi</span>
              </button>
            </div>
            <FieldError id="g-sifre">{errors.password}</FieldError>
          </div>
          <Button type="submit" loading={loading} className="w-full">
            Giriş yap
          </Button>
        </form>

        <p className="mt-8 border-t border-line pt-5 text-sm text-ink-2">
          Hesabın yok mu?{" "}
          <Link href="/kayit" className="text-accent underline hover:text-accent-hover max-sm:inline-block max-sm:py-3">
            Hesap aç
          </Link>
        </p>
      </div>
    </div>
    </div>
  );
}
