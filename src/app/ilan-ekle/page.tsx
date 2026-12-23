"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
import { PILOT_CITIES, campusHint } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
import {
  LIMITS,
  cleanText,
  formatTravel,
  validateListingDetails,
  validateListingForm,
  validatePhone,
  validatePrice,
} from "@/lib/validation";
import { useUnsavedWarning } from "@/lib/useUnsavedWarning";
import { ROLE_HIERARCHY, UserRole, hasMinimumRole } from "@/types/roles";

type Category = "ev-oda" | "yurt" | "part-time";
type PriceUnit = "ay" | "saat" | "gun";

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "ev-oda", label: "Daire, oda ya da ev arkadaşı" },
  { value: "yurt", label: "Yurt ya da apart" },
  { value: "part-time", label: "Part-time iş" },
];

// Stored in sub_category; the listing filters read these words back (see listingFilters.ts).
const HOUSING_TYPES = ["Daire", "Oda", "Ev arkadaşı"];

export default function IlanEklePage() {
  const [state, setState] = useState<"loading" | "guest" | "ready" | "error">("loading");
  const [userId, setUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole>("student");

  const [category, setCategory] = useState<Category>("ev-oda");
  const [subCategory, setSubCategory] = useState(HOUSING_TYPES[0]);
  const [citySlug, setCitySlug] = useState<string>(PILOT_CITIES[0]?.slug ?? "");
  const [district, setDistrict] = useState("");
  const [university, setUniversity] = useState(PILOT_CITIES[0]?.universities[0]?.name ?? "");
  const [travelMinutes, setTravelMinutes] = useState("");
  const [travelMode, setTravelMode] = useState("");
  const [billsIncluded, setBillsIncluded] = useState("");
  const [furnished, setFurnished] = useState("");
  const [roommatePreference, setRoommatePreference] = useState("");
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [priceUnit, setPriceUnit] = useState<PriceUnit>("ay");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [description, setDescription] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ id: string; status: "approved" | "pending" } | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [dirty, setDirty] = useState(false);
  useUnsavedWarning(dirty);

  useEffect(() => {
    let active = true;
    async function loadSession() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) return setState("guest");

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", user.id)
        .maybeSingle();
      if (!active) return;
      if (profileError) return setState("error");

      setUserId(user.id);
      const r = profile?.role;
      setUserRole(typeof r === "string" && r in ROLE_HIERARCHY ? (r as UserRole) : "student");
      if (profile?.full_name) setContactName(profile.full_name);
      setState("ready");
    }
    loadSession().catch(() => {
      if (active) setState("error");
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  const selectedCity = PILOT_CITIES.find((c) => c.slug === citySlug) ?? PILOT_CITIES[0];
  const campusHintText = campusHint(selectedCity?.universities.find((u) => u.name === university));

  const handleCategoryChange = (val: Category) => {
    setCategory(val);
    setPriceUnit(val === "part-time" ? "saat" : "ay");
    setSubCategory(val === "ev-oda" ? HOUSING_TYPES[0] : "");
    setErrors((prev) => ({ ...prev, sub_category: undefined }));
  };

  const handleCityChange = (slug: string) => {
    setCitySlug(slug);
    const found = PILOT_CITIES.find((c) => c.slug === slug);
    setUniversity(found?.universities[0]?.name ?? "");
  };

  const resetForm = () => {
    setCreated(null);
    setErrors({});
    setTitle("");
    setDescription("");
    setPrice("");
    setDistrict("");
    setTravelMinutes("");
    setTravelMode("");
    setBillsIncluded("");
    setFurnished("");
    setRoommatePreference("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || submitting) return;
    setError(null);
    const formElement = e.currentTarget as HTMLFormElement;

    const isHousingNow = category !== "part-time";
    const details = validateListingDetails({
      travelMinutes,
      travelMode,
      // Only housing listings carry these; part-time ads store them as "not stated".
      billsIncluded: isHousingNow ? billsIncluded : "",
      furnished: isHousingNow ? furnished : "",
      roommatePreference: isHousingNow ? roommatePreference : "",
    });
    const travel =
      details.ok && details.value.travelMinutes !== null && details.value.travelMode !== null
        ? formatTravel(details.value.travelMinutes, details.value.travelMode)
        : "";
    const validated = validateListingForm({
      title,
      subCategory,
      district,
      distanceToCampus: travel,
      price,
      contactName,
      contactPhone,
      description,
    });
    // Field by field, so every wrong field is marked at once; same labels and limits as validateListingForm.
    const message = (r: { ok: true } | { ok: false; error: string }) => (r.ok ? undefined : r.error);
    const minutes = Number(travelMinutes);
    const travelField =
      Number.isInteger(minutes) && minutes >= 1 && minutes <= 180 ? "travel_mode" : "travel_minutes";
    const invalid: FieldErrors = {
      sub_category: message(cleanText(subCategory, "Alt tür", LIMITS.shortText)),
      title: message(cleanText(title, "İlan başlığı", LIMITS.title)),
      university: selectedCity?.universities.some((u) => u.name === university)
        ? undefined
        : "Seçtiğin şehir için listeden bir kampüs seç.",
      district: message(cleanText(district, "İlçe / mahalle", LIMITS.shortText)),
      price: message(validatePrice(price)),
      contact_phone: message(validatePhone(contactPhone)),
      contact_name: message(cleanText(contactName, "İletişim adı", LIMITS.name)),
      description: message(cleanText(description, "Açıklama", LIMITS.description)),
      ...(details.ok ? {} : { [travelField]: details.error }),
    };
    setErrors(invalid);
    // Never fail silently on a rule that has no field above.
    if (!validated.ok && !Object.values(invalid).some(Boolean)) return setError(validated.error);
    if (!validated.ok || !details.ok || !selectedCity || Object.values(invalid).some(Boolean)) {
      return focusFirstInvalid(formElement);
    }
    const extra = details.value;
    const form = validated.value;

    setSubmitting(true);
    try {
      const targetStatus = hasMinimumRole(userRole, "publisher") ? "approved" : "pending";
      const { data, error: insertError } = await createClient()
        .from("listings")
        .insert({
          owner_id: userId,
          title: form.title,
          category,
          sub_category: form.subCategory,
          city_slug: selectedCity.slug,
          district: form.district,
          university,
          distance_to_campus: form.distanceToCampus,
          travel_minutes: extra.travelMinutes,
          travel_mode: extra.travelMode,
          bills_included: extra.billsIncluded,
          furnished: extra.furnished,
          roommate_preference: extra.roommatePreference,
          // listings.price is an integer column.
          price: Math.round(form.price),
          price_unit: priceUnit,
          summary: form.summary,
          description: form.description,
          features: form.features,
          contact_name: form.contactName,
          contact_phone: form.contactPhone,
          status: targetStatus,
        })
        .select("id")
        .single();

      if (insertError || !data) {
        setError("İlan kaydedilemedi. Bilgileri kontrol edip tekrar dene; sorun sürerse bize yaz.");
        return;
      }
      setDirty(false);
      setCreated({ id: data.id as string, status: targetStatus });
    } catch {
      setError("Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.");
    } finally {
      setSubmitting(false);
    }
  };

  const shell = (children: React.ReactNode) => (
    <div className="shell pb-16 pt-10 lg:pt-14">{children}</div>
  );

  if (state === "loading") {
    return shell(
      <p role="status" className="text-ink-2">
        Hesap kontrol ediliyor…
      </p>
    );
  }
  if (state === "error") {
    return shell(
      <Alert tone="error" className="max-w-xl">
        Hesap bilgilerin yüklenemedi. Sayfayı yenileyip tekrar dene.
      </Alert>
    );
  }
  if (state === "guest" || !hasMinimumRole(userRole, "publisher")) {
    return shell(
      <div className="max-w-xl">
        <h1 className="text-[2rem] leading-tight text-ink">İlan ver</h1>
        <p className="mt-3 text-base leading-relaxed text-ink-2 sm:text-lg">
          İlanı yalnızca başvurusu onaylanan ev sahipleri, apartlar ve işverenler verebilir.
          {state === "guest" ? " Önce giriş yap." : " Hesabın henüz ilan vermeye açık değil."}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {state === "guest" && (
            <Link href="/giris?next=%2Filan-ekle" className={buttonVariants()}>
              Giriş yap
            </Link>
          )}
          <Link
            href="/ev-sahipleri#basvuru"
            className={buttonVariants({ variant: state === "guest" ? "outline" : "default" })}
          >
            Başvuru yap
          </Link>
        </div>
      </div>
    );
  }

  if (created) {
    return shell(
      <div className="max-w-xl space-y-5">
        <h1 className="text-[2rem] leading-tight text-ink">
          {created.status === "approved" ? "İlanın yayında" : "İlanın onaya gönderildi"}
        </h1>
        <Alert tone="success">
          {created.status === "approved"
            ? "Öğrenciler ilanını şimdi görebilir."
            : "Ekibimiz inceledikten sonra yayına alınacak."}
        </Alert>
        <div className="flex flex-wrap gap-2">
          <Link href={`/ilan/${created.id}`} className={buttonVariants({ variant: "outline" })}>
            İlanı gör
          </Link>
          <Button variant="ghost" onClick={resetForm}>
            Yeni ilan ekle
          </Button>
        </div>
      </div>
    );
  }

  const isHousing = category !== "part-time";

  return shell(
    <>
      <div className="max-w-2xl">
        <h1 className="text-[2rem] leading-tight text-ink">Yeni ilan</h1>
        <p className="mt-2 text-sm text-ink-2">Hesabın onaylı olduğu için ilanın kaydettiğin anda yayına girer.</p>
      </div>

      <form
        method="post"
        onSubmit={handleSubmit}
        onChange={() => setDirty(true)}
        noValidate
        className="mt-8 max-w-3xl rounded-lg border border-line"
      >
        {error && (
          <Alert tone="error" ref={errorRef} tabIndex={-1} className="m-5 mb-0 sm:m-6 sm:mb-0">
            {error}
          </Alert>
        )}

        <fieldset className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <legend className="float-left mb-1 w-full text-base font-semibold tracking-[-0.01em] text-ink sm:col-span-2">Ne veriyorsun?</legend>
          <div>
            <Label htmlFor="i-kategori">Kategori</Label>
            <NativeSelect id="i-kategori" name="category" autoComplete="off" value={category} onChange={(e) => handleCategoryChange(e.target.value as Category)}>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div>
            <Label htmlFor="i-tur">{category === "part-time" ? "İş türü" : "Tür"}</Label>
            {category === "ev-oda" ? (
              <NativeSelect id="i-tur" name="sub_category" autoComplete="off" value={subCategory} onChange={(e) => setSubCategory(e.target.value)}>
                {HOUSING_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </NativeSelect>
            ) : (
              <Input
                id="i-tur"
                name="sub_category"
                autoComplete="off"
                maxLength={LIMITS.shortText}
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                placeholder={category === "yurt" ? "Örnek: Özel kız yurdu…" : "Örnek: Barista…"}
                {...errorProps("i-tur", errors.sub_category)}
              />
            )}
            <FieldError id="i-tur">{errors.sub_category}</FieldError>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="i-baslik">İlan başlığı</Label>
            <Input
              id="i-baslik"
              name="title" autoComplete="off"
              maxLength={LIMITS.title}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örnek: Kampüse 10 dakika yürüme, eşyalı 2+1…"
              {...errorProps("i-baslik", errors.title)}
            />
            <FieldError id="i-baslik">{errors.title}</FieldError>
          </div>
        </fieldset>

        <fieldset className="grid gap-5 border-t border-line p-5 sm:grid-cols-2 sm:p-6">
          <legend className="float-left mb-1 w-full text-base font-semibold tracking-[-0.01em] text-ink sm:col-span-2">Nerede?</legend>
          <div>
            <Label htmlFor="i-sehir">Şehir</Label>
            <NativeSelect id="i-sehir" name="city_slug" autoComplete="off" value={citySlug} onChange={(e) => handleCityChange(e.target.value)}>
              {PILOT_CITIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div>
            <Label htmlFor="i-kampus">En yakın kampüs</Label>
            <NativeSelect
              id="i-kampus"
              name="university" autoComplete="off"
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              {...errorProps("i-kampus", errors.university, campusHintText ? "i-kampus-ipucu" : undefined)}
            >
              {selectedCity?.universities.map((u) => (
                <option key={u.slug} value={u.name}>
                  {u.name}
                </option>
              ))}
            </NativeSelect>
            <FieldError id="i-kampus">{errors.university}</FieldError>
            {campusHintText && <FieldHint id="i-kampus-ipucu">{campusHintText}</FieldHint>}
          </div>
          <div>
            <Label htmlFor="i-mahalle">Mahalle</Label>
            <Input
              id="i-mahalle"
              name="district" autoComplete="off"
              maxLength={LIMITS.shortText}
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="Örnek: Yenişehir Mah.…"
              {...errorProps("i-mahalle", errors.district)}
            />
            <FieldError id="i-mahalle">{errors.district}</FieldError>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_9rem] gap-2">
            <div>
              <Label htmlFor="i-ulasim">Kampüse kaç dakika</Label>
              <Input
                id="i-ulasim"
                name="travel_minutes" autoComplete="off"
                type="number"
                inputMode="numeric"
                min={1}
                max={180}
                step={1}
                value={travelMinutes}
                onChange={(e) => setTravelMinutes(e.target.value)}
                placeholder="Örnek: 10…"
                className="tabular-nums"
                {...errorProps("i-ulasim", errors.travel_minutes, "i-ulasim-ipucu")}
              />
              <FieldError id="i-ulasim">{errors.travel_minutes}</FieldError>
            </div>
            <div>
              <Label htmlFor="i-ulasim-tur">Nasıl</Label>
              <NativeSelect
                id="i-ulasim-tur"
                name="travel_mode"
                autoComplete="off"
                value={travelMode}
                onChange={(e) => setTravelMode(e.target.value)}
                {...errorProps("i-ulasim-tur", errors.travel_mode)}
              >
                <option value="">Seç</option>
                <option value="yurume">Yürüyerek</option>
                <option value="otobus">Otobüsle</option>
              </NativeSelect>
              <FieldError id="i-ulasim-tur">{errors.travel_mode}</FieldError>
            </div>
            <FieldHint id="i-ulasim-ipucu" className="col-span-2 mt-0">
              İsteğe bağlı. Boş bırakırsan ilanda ulaşım süresi görünmez.
            </FieldHint>
          </div>
        </fieldset>

        {isHousing && (
          <fieldset className="grid gap-5 border-t border-line p-5 sm:grid-cols-3 sm:p-6">
            <legend className="float-left mb-1 w-full text-base font-semibold tracking-[-0.01em] text-ink sm:col-span-3">Ev hakkında</legend>
            <div>
              <Label htmlFor="i-fatura">Faturalar</Label>
              <NativeSelect id="i-fatura" name="bills_included" autoComplete="off" value={billsIncluded} onChange={(e) => setBillsIncluded(e.target.value)}>
                <option value="">Belirtmiyorum</option>
                <option value="evet">Kiraya dahil</option>
                <option value="hayir">Kiraya dahil değil</option>
              </NativeSelect>
            </div>
            <div>
              <Label htmlFor="i-esya">Eşya</Label>
              <NativeSelect id="i-esya" name="furnished" autoComplete="off" value={furnished} onChange={(e) => setFurnished(e.target.value)}>
                <option value="">Belirtmiyorum</option>
                <option value="evet">Eşyalı</option>
                <option value="hayir">Eşyasız</option>
              </NativeSelect>
            </div>
            <div>
              <Label htmlFor="i-arkadas">Kimler kalabilir</Label>
              <NativeSelect
                id="i-arkadas"
                name="roommate_preference" autoComplete="off"
                value={roommatePreference}
                onChange={(e) => setRoommatePreference(e.target.value)}
              >
                <option value="">Belirtmiyorum</option>
                <option value="kadin">Kadın</option>
                <option value="erkek">Erkek</option>
                <option value="farketmez">Fark etmez</option>
              </NativeSelect>
            </div>
            <FieldHint className="mt-0 sm:col-span-3">
              Belirttiğin bilgiler ilanda ve filtrelerde görünür. Belirtmediğin ilanlar bu filtrelerde
              çıkmaz.
            </FieldHint>
          </fieldset>
        )}

        <fieldset className="grid gap-5 border-t border-line p-5 sm:grid-cols-2 sm:p-6">
          <legend className="float-left mb-1 w-full text-base font-semibold tracking-[-0.01em] text-ink sm:col-span-2">Ücret ve iletişim</legend>
          <div className="grid grid-cols-[minmax(0,1fr)_8rem] gap-2">
            <div>
              <Label htmlFor="i-ucret">{isHousing ? "Kira (₺)" : "Ücret (₺)"}</Label>
              <Input
                id="i-ucret"
                name="price" autoComplete="off"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                max={LIMITS.priceMax}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="tabular-nums"
                {...errorProps("i-ucret", errors.price)}
              />
              <FieldError id="i-ucret">{errors.price}</FieldError>
            </div>
            <div>
              <Label htmlFor="i-birim">Birim</Label>
              <NativeSelect id="i-birim" name="price_unit" autoComplete="off" value={priceUnit} onChange={(e) => setPriceUnit(e.target.value as PriceUnit)}>
                <option value="ay">Aylık</option>
                <option value="saat">Saatlik</option>
                <option value="gun">Günlük</option>
              </NativeSelect>
            </div>
          </div>
          <div>
            <Label htmlFor="i-telefon">Telefon</Label>
            <Input
              id="i-telefon"
              name="contact_phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={LIMITS.phone}
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="05xx xxx xx xx"
              {...errorProps("i-telefon", errors.contact_phone)}
            />
            <FieldError id="i-telefon">{errors.contact_phone}</FieldError>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="i-ad">İlanda görünecek ad</Label>
            <Input
              id="i-ad"
              name="contact_name"
              autoComplete="name"
              maxLength={LIMITS.name}
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              {...errorProps("i-ad", errors.contact_name, "i-ad-ipucu")}
            />
            <FieldError id="i-ad">{errors.contact_name}</FieldError>
            <FieldHint id="i-ad-ipucu">Ad ve telefon ilan sayfasında herkese açık görünür.</FieldHint>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="i-aciklama">Açıklama</Label>
            <Textarea
              id="i-aciklama"
              name="description" autoComplete="off"
              rows={6}
              maxLength={LIMITS.description}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              {...errorProps("i-aciklama", errors.description, "i-aciklama-ipucu")}
            />
            <FieldError id="i-aciklama">{errors.description}</FieldError>
            <FieldHint id="i-aciklama-ipucu">
              {isHousing
                ? "Depozitoyu, aidatı ve sözleşme süresini yaz."
                : "Çalışma saatlerini ve günlerini yaz."}{" "}
              <span className="font-mono text-xs tabular-nums">
                {description.length}/{LIMITS.description}
              </span>
            </FieldHint>
          </div>
        </fieldset>

        <div className="flex justify-end border-t border-line bg-paper-2 px-5 py-4 sm:px-6">
          <Button type="submit" loading={submitting} className="w-full sm:w-auto">
            İlanı yayınla
          </Button>
        </div>
      </form>
    </>
  );
}
