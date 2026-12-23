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
  Textarea,
  errorProps,
  focusFirstInvalid,
} from "@/components/ui/input";
import { PILOT_CITIES } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
import { useUnsavedWarning } from "@/lib/useUnsavedWarning";
import { LIMITS, cleanText, validatePhone } from "@/lib/validation";
import { ROLE_HIERARCHY, UserRole, hasMinimumRole } from "@/types/roles";

const APPLICANT_TYPES = [
  { value: "ev-sahibi", label: "Ev sahibi" },
  { value: "yurt-isletmesi", label: "Apart ya da yurt işletmesi" },
  { value: "isveren", label: "İşveren (part-time iş ilanı için)" },
  { value: "kampus-temsilcisi", label: "Kampüs temsilcisi" },
] as const;
type ApplicantType = (typeof APPLICANT_TYPES)[number]["value"];

type LastApplication = "pending" | "approved" | "rejected" | null;

const LOGIN_NEXT = `/giris?next=${encodeURIComponent("/ev-sahipleri#basvuru")}`;

export function PublisherApplicationForm() {
  const [state, setState] = useState<"loading" | "guest" | "ready" | "error">("loading");
  const [userId, setUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole>("student");
  const [lastApplication, setLastApplication] = useState<LastApplication>(null);

  const [applicantType, setApplicantType] = useState<ApplicantType>("ev-sahibi");
  const [organizationName, setOrganizationName] = useState("");
  const [citySlug, setCitySlug] = useState<string>(PILOT_CITIES[0]?.slug ?? "");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [dirty, setDirty] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  // A sent (or already pending) application replaces the form, so nothing is left to lose.
  useUnsavedWarning(dirty && !submitted && lastApplication !== "pending");

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) return setState("guest");

      const [profileRes, appRes] = await Promise.all([
        supabase.from("profiles").select("role").eq("id", user.id).maybeSingle(),
        supabase
          .from("publisher_applications")
          .select("status")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);
      if (!active) return;
      if (profileRes.error || appRes.error) return setState("error");

      const role = profileRes.data?.role;
      setUserId(user.id);
      setUserRole(typeof role === "string" && role in ROLE_HIERARCHY ? (role as UserRole) : "student");
      setLastApplication((appRes.data?.status as LastApplication) ?? null);
      setState("ready");
    }
    load().catch(() => {
      if (active) setState("error");
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || submitting) return;
    setError(null);

    const form = e.currentTarget as HTMLFormElement;
    const org = cleanText(organizationName, "Ad soyad ya da işletme adı", LIMITS.title);
    const tel = validatePhone(phone);
    const text = cleanText(note, "Kısa açıklama", LIMITS.note);
    const invalid: FieldErrors = {
      applicant_type: APPLICANT_TYPES.some((t) => t.value === applicantType)
        ? undefined
        : "Geçerli bir başvuru türü seç.",
      city_slug: PILOT_CITIES.some((c) => c.slug === citySlug) ? undefined : "Geçerli bir şehir seç.",
      organization_name: !org.ok
        ? org.error
        : org.value.length < 2
          ? "Ad soyad ya da işletme adı en az 2 karakter olmalı."
          : undefined,
      phone: tel.ok ? undefined : tel.error,
      note: text.ok ? undefined : text.error,
    };
    setErrors(invalid);
    if (!org.ok || !tel.ok || !text.ok || Object.values(invalid).some(Boolean)) return focusFirstInvalid(form);

    setSubmitting(true);
    try {
      const { error: insertError } = await createClient().from("publisher_applications").insert({
        user_id: userId,
        applicant_type: applicantType,
        organization_name: org.value,
        city_slug: citySlug,
        phone: tel.value,
        note: text.value,
        status: "pending",
      });

      if (insertError) {
        if (insertError.code === "23505") {
          setLastApplication("pending");
          return;
        }
        setError("Başvuru gönderilemedi. Bilgilerini kontrol edip tekrar dene.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.");
    } finally {
      setSubmitting(false);
    }
  };

  if (state === "loading") {
    return (
      <p role="status" className="py-6 text-ink-2">
        Hesap bilgilerin kontrol ediliyor…
      </p>
    );
  }

  if (state === "error") {
    return (
      <Alert tone="error">
        Hesap bilgilerin yüklenemedi. Sayfayı yenileyip tekrar dene.
      </Alert>
    );
  }

  if (state === "guest") {
    return (
      <div className="border-t border-line pt-6">
        <p className="text-lg text-ink">Başvuru için önce hesabına giriş yap.</p>
        <p className="mt-1 text-ink-2">Onaylanınca aynı hesapla ilan verirsin.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href={LOGIN_NEXT} className={buttonVariants()}>
            Giriş yap
          </Link>
          <Link href="/kayit" className={buttonVariants({ variant: "outline" })}>
            Hesap aç
          </Link>
        </div>
      </div>
    );
  }

  if (hasMinimumRole(userRole, "publisher")) {
    return (
      <Alert tone="success">
        Hesabın ilan vermeye açık.{" "}
        <Link href="/ilan-ekle" className="font-medium underline">
          Yeni ilan ver
        </Link>
      </Alert>
    );
  }

  if (submitted || lastApplication === "pending") {
    return (
      <Alert tone="success">
        {submitted ? "Başvurun alındı. " : "Bekleyen bir başvurun var. "}
        Ekibimiz inceleyince hesabın ilan vermeye açılır; sonucu bu sayfada görürsün.
      </Alert>
    );
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      onChange={() => setDirty(true)}
      noValidate
      className="grid gap-5 sm:grid-cols-2"
    >
      {lastApplication === "rejected" && (
        <Alert tone="info" className="sm:col-span-2">
          Önceki başvurun onaylanmadı. Bilgileri güncelleyip yeniden başvurabilirsin.
        </Alert>
      )}
      {error && (
        <Alert tone="error" className="sm:col-span-2">
          {error}
        </Alert>
      )}

      <div>
        <Label htmlFor="b-tur">Başvuru türü</Label>
        <NativeSelect
          id="b-tur"
          name="applicant_type"
          autoComplete="off"
          {...errorProps("b-tur", errors.applicant_type)}
          value={applicantType}
          onChange={(e) => setApplicantType(e.target.value as ApplicantType)}
        >
          {APPLICANT_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </NativeSelect>
        <FieldError id="b-tur">{errors.applicant_type}</FieldError>
      </div>

      <div>
        <Label htmlFor="b-sehir">Şehir</Label>
        <NativeSelect
          id="b-sehir"
          name="city_slug"
          autoComplete="off"
          value={citySlug}
          onChange={(e) => setCitySlug(e.target.value)}
          {...errorProps("b-sehir", errors.city_slug)}
        >
          {PILOT_CITIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </NativeSelect>
        <FieldError id="b-sehir">{errors.city_slug}</FieldError>
      </div>

      <div>
        <Label htmlFor="b-ad">Ad soyad ya da işletme adı</Label>
        <Input
          id="b-ad"
          name="organization_name"
          autoComplete="organization"
          maxLength={LIMITS.title}
          value={organizationName}
          onChange={(e) => setOrganizationName(e.target.value)}
          {...errorProps("b-ad", errors.organization_name)}
        />
        <FieldError id="b-ad">{errors.organization_name}</FieldError>
      </div>

      <div>
        <Label htmlFor="b-tel">Telefon</Label>
        <Input
          id="b-tel"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          maxLength={LIMITS.phone}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="05xx xxx xx xx"
          {...errorProps("b-tel", errors.phone)}
        />
        <FieldError id="b-tel">{errors.phone}</FieldError>
      </div>

      <div className="sm:col-span-2">
        <Label htmlFor="b-not">Kısa açıklama</Label>
        <Textarea
          id="b-not"
          name="note"
          autoComplete="off"
          rows={4}
          maxLength={LIMITS.note}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          {...errorProps("b-not", errors.note, "b-not-ipucu")}
        />
        <FieldError id="b-not">{errors.note}</FieldError>
        <FieldHint id="b-not-ipucu">
          Kaç daire ya da oda verdiğinizi ve hangi kampüse yakın olduğunu yazın.
        </FieldHint>
      </div>

      <div className="sm:col-span-2">
        <Button type="submit" loading={submitting} className="w-full sm:w-auto">
          Başvuruyu gönder
        </Button>
      </div>
    </form>
  );
}
