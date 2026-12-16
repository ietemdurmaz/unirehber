"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { FieldHint, Input, Label, NativeSelect, Textarea } from "@/components/ui/input";
import { WRITABLE_CITIES } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
import { LIMITS, cleanText, validatePhone } from "@/lib/validation";
import { ROLE_HIERARCHY, UserRole, hasMinimumRole } from "@/types/roles";

const APPLICANT_TYPES = [
  { value: "ev-sahibi", label: "Ev sahibi" },
  { value: "yurt-isletmesi", label: "Apart ya da yurt işletmesi" },
  { value: "isveren", label: "İşveren (part-time iş ilanı için)" },
  { value: "kampus-temsilcisi", label: "Kampüs temsilcisi" },
] as const;
type ApplicantType = (typeof APPLICANT_TYPES)[number]["value"];

type Field = "org" | "phone" | "note";
type LastApplication = "pending" | "approved" | "rejected" | null;

const LOGIN_NEXT = `/giris?next=${encodeURIComponent("/ev-sahipleri#basvuru")}`;

export function PublisherApplicationForm() {
  const [state, setState] = useState<"loading" | "guest" | "ready" | "error">("loading");
  const [userId, setUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole>("student");
  const [lastApplication, setLastApplication] = useState<LastApplication>(null);

  const [applicantType, setApplicantType] = useState<ApplicantType>("ev-sahibi");
  const [organizationName, setOrganizationName] = useState("");
  const [citySlug, setCitySlug] = useState<string>(WRITABLE_CITIES[0]?.slug ?? "");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ field: Field | null; text: string } | null>(null);
  const [submitted, setSubmitted] = useState(false);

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

    const org = cleanText(organizationName, "Ad soyad ya da işletme adı", LIMITS.title);
    if (!org.ok) return setError({ field: "org", text: org.error });
    if (org.value.length < 2) {
      return setError({ field: "org", text: "Ad soyad ya da işletme adı en az 2 karakter olmalı." });
    }
    const tel = validatePhone(phone);
    if (!tel.ok) return setError({ field: "phone", text: tel.error });
    const text = cleanText(note, "Kısa açıklama", LIMITS.note);
    if (!text.ok) return setError({ field: "note", text: text.error });
    if (!APPLICANT_TYPES.some((t) => t.value === applicantType)) {
      return setError({ field: null, text: "Geçerli bir başvuru türü seç." });
    }
    if (!WRITABLE_CITIES.some((c) => c.slug === citySlug)) {
      return setError({ field: null, text: "Geçerli bir şehir seç." });
    }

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
        setError({ field: null, text: "Başvuru gönderilemedi. Bilgilerini kontrol edip tekrar dene." });
        return;
      }
      setSubmitted(true);
    } catch {
      setError({ field: null, text: "Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene." });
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

  const describedBy = (field: Field, hint?: string) =>
    [error?.field === field ? "basvuru-hata" : null, hint].filter(Boolean).join(" ") || undefined;

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      {lastApplication === "rejected" && (
        <Alert tone="info" className="sm:col-span-2">
          Önceki başvurun onaylanmadı. Bilgileri güncelleyip yeniden başvurabilirsin.
        </Alert>
      )}
      {error && (
        <Alert tone="error" id="basvuru-hata" className="sm:col-span-2">
          {error.text}
        </Alert>
      )}

      <div>
        <Label htmlFor="b-tur">Başvuru türü</Label>
        <NativeSelect
          id="b-tur"
          value={applicantType}
          onChange={(e) => setApplicantType(e.target.value as ApplicantType)}
        >
          {APPLICANT_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div>
        <Label htmlFor="b-sehir">Şehir</Label>
        <NativeSelect id="b-sehir" value={citySlug} onChange={(e) => setCitySlug(e.target.value)}>
          {WRITABLE_CITIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div>
        <Label htmlFor="b-ad">Ad soyad ya da işletme adı</Label>
        <Input
          id="b-ad"
          autoComplete="organization"
          maxLength={LIMITS.title}
          value={organizationName}
          onChange={(e) => setOrganizationName(e.target.value)}
          aria-invalid={error?.field === "org" || undefined}
          aria-describedby={describedBy("org")}
        />
      </div>

      <div>
        <Label htmlFor="b-tel">Telefon</Label>
        <Input
          id="b-tel"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          maxLength={LIMITS.phone}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="05xx xxx xx xx"
          aria-invalid={error?.field === "phone" || undefined}
          aria-describedby={describedBy("phone")}
        />
      </div>

      <div className="sm:col-span-2">
        <Label htmlFor="b-not">Kısa açıklama</Label>
        <Textarea
          id="b-not"
          rows={4}
          maxLength={LIMITS.note}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-invalid={error?.field === "note" || undefined}
          aria-describedby={describedBy("note", "b-not-ipucu")}
        />
        <FieldHint id="b-not-ipucu">
          Kaç daire ya da oda verdiğinizi ve hangi kampüse yakın olduğunu yazın.
        </FieldHint>
      </div>

      <div className="sm:col-span-2">
        <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? "Gönderiliyor…" : "Başvuruyu gönder"}
        </Button>
      </div>
    </form>
  );
}
