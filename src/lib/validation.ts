// Pure input validation shared by forms. No imports: tested with `node --test`.

export const LIMITS = {
  title: 150,
  summary: 500,
  description: 5000,
  features: 20,
  phone: 30,
  comment: 1000,
  reason: 1000,
  bio: 300,
  name: 100,
  shortText: 100,
  note: 1000,
  priceMax: 1_000_000,
  contactMessage: 2000,
} as const;

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const USERNAME_REGEX = /^[a-z0-9_.]{3,30}$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

/** Trims and checks length; `label` is the Turkish field name used in the error. */
export function cleanText(
  raw: string,
  label: string,
  max: number,
  { required = true }: { required?: boolean } = {}
): Result<string> {
  const value = raw.trim();
  if (required && value.length === 0) return { ok: false, error: `${label} boş bırakılamaz.` };
  if (value.length > max) {
    return { ok: false, error: `${label} en fazla ${max} karakter olabilir.` };
  }
  return { ok: true, value };
}

export function normalizeUsername(raw: string): Result<string> {
  const value = raw.trim().toLowerCase();
  if (!USERNAME_REGEX.test(value)) {
    return {
      ok: false,
      error:
        "Kullanıcı adı 3-30 karakter olmalı ve yalnızca küçük harf, rakam, _ veya . içermelidir.",
    };
  }
  return { ok: true, value };
}

/** Keeps digits and a single leading "+"; safe to put in a tel: link. */
export function sanitizePhone(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, "");
  return trimmed.startsWith("+") && digits ? `+${digits}` : digits;
}

export function validatePhone(raw: string): Result<string> {
  const value = raw.trim();
  if (value.length > LIMITS.phone) {
    return { ok: false, error: `Telefon en fazla ${LIMITS.phone} karakter olabilir.` };
  }
  if (!/^[+\d\s().-]*$/.test(value)) {
    return { ok: false, error: "Telefon yalnızca rakam, boşluk, +, -, ( ) içerebilir." };
  }
  const digitCount = value.replace(/\D/g, "").length;
  if (digitCount < 10 || digitCount > 15) {
    return { ok: false, error: "Geçerli bir telefon numarası gir (10-15 rakam)." };
  }
  return { ok: true, value };
}

/** Turkish numbers for wa.me: 05xx... -> 905xx..., 5xx... -> 905xx... */
export function toWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("90")) return digits;
  if (digits.startsWith("0")) return `90${digits.slice(1)}`;
  return `90${digits}`;
}

export function validatePrice(raw: string): Result<number> {
  const trimmed = raw.trim();
  const value = Number(trimmed);
  if (trimmed === "" || !Number.isFinite(value) || value < 0 || value > LIMITS.priceMax) {
    return {
      ok: false,
      error: `Ücret 0 ile ${LIMITS.priceMax.toLocaleString("tr-TR")} ₺ arasında bir sayı olmalıdır.`,
    };
  }
  return { ok: true, value: Math.round(value * 100) / 100 };
}

export function validateRating(value: number): Result<number> {
  return Number.isInteger(value) && value >= 1 && value <= 5
    ? { ok: true, value }
    : { ok: false, error: "Puan 1 ile 5 arasında olmalıdır." };
}

export interface ListingFormInput {
  title: string;
  subCategory: string;
  district: string;
  distanceToCampus: string;
  price: string;
  contactName: string;
  contactPhone: string;
  description: string;
  features?: string[];
}

export interface ListingFormValue {
  title: string;
  subCategory: string;
  district: string;
  distanceToCampus: string;
  price: number;
  contactName: string;
  contactPhone: string;
  description: string;
  summary: string;
  features: string[];
}

/** Returns the first error so the form can show one clear Turkish message. */
export function validateListingForm(input: ListingFormInput): Result<ListingFormValue> {
  const title = cleanText(input.title, "İlan başlığı", LIMITS.title);
  if (!title.ok) return title;
  const subCategory = cleanText(input.subCategory, "Alt tür", LIMITS.shortText);
  if (!subCategory.ok) return subCategory;
  const district = cleanText(input.district, "İlçe / mahalle", LIMITS.shortText);
  if (!district.ok) return district;
  const distance = cleanText(input.distanceToCampus, "Kampüse ulaşım", LIMITS.shortText, {
    required: false,
  });
  if (!distance.ok) return distance;
  const price = validatePrice(input.price);
  if (!price.ok) return price;
  const contactName = cleanText(input.contactName, "İletişim adı", LIMITS.name);
  if (!contactName.ok) return contactName;
  const phone = validatePhone(input.contactPhone);
  if (!phone.ok) return phone;
  const description = cleanText(input.description, "Açıklama", LIMITS.description);
  if (!description.ok) return description;

  const features = (input.features ?? []).map((f) => f.trim()).filter(Boolean);
  if (features.length > LIMITS.features) {
    return { ok: false, error: `En fazla ${LIMITS.features} özellik eklenebilir.` };
  }

  return {
    ok: true,
    value: {
      title: title.value,
      subCategory: subCategory.value,
      district: district.value,
      distanceToCampus: distance.value,
      price: price.value,
      contactName: contactName.value,
      contactPhone: phone.value,
      description: description.value,
      summary: description.value.slice(0, 140),
      features: [...new Set(features)],
    },
  };
}

/** "evet" / "hayir" from a select; anything else (including "") means "not stated". */
export function parseYesNo(raw: string): boolean | null {
  return raw === "evet" ? true : raw === "hayir" ? false : null;
}

export interface ListingDetailsInput {
  billsIncluded: string;
  furnished: string;
  travelMinutes: string;
  travelMode: string;
  roommatePreference: string;
}

export interface ListingDetailsValue {
  billsIncluded: boolean | null;
  furnished: boolean | null;
  travelMinutes: number | null;
  travelMode: "yurume" | "otobus" | null;
  roommatePreference: "kadin" | "erkek" | "farketmez" | null;
}

/** Mirrors the listings CHECK constraints in migration v6: travel minutes and mode go together. */
export function validateListingDetails(input: ListingDetailsInput): Result<ListingDetailsValue> {
  const minutesRaw = input.travelMinutes.trim();
  const mode = input.travelMode;
  let travelMinutes: number | null = null;
  let travelMode: ListingDetailsValue["travelMode"] = null;
  if (minutesRaw || mode) {
    const minutes = Number(minutesRaw);
    if (!minutesRaw || !Number.isInteger(minutes) || minutes < 1 || minutes > 180) {
      return { ok: false, error: "Kampüse ulaşım süresi 1 ile 180 dakika arasında tam sayı olmalıdır." };
    }
    if (mode !== "yurume" && mode !== "otobus") {
      return { ok: false, error: "Kampüse yürüyerek mi otobüsle mi gidildiğini seç." };
    }
    travelMinutes = minutes;
    travelMode = mode;
  }
  const pref = input.roommatePreference;
  if (pref && pref !== "kadin" && pref !== "erkek" && pref !== "farketmez") {
    return { ok: false, error: "Geçerli bir ev arkadaşı tercihi seç." };
  }
  return {
    ok: true,
    value: {
      billsIncluded: parseYesNo(input.billsIncluded),
      furnished: parseYesNo(input.furnished),
      travelMinutes,
      travelMode,
      roommatePreference: (pref || null) as ListingDetailsValue["roommatePreference"],
    },
  };
}

/** "12 dk yürüme" for display and for the legacy distance_to_campus text column. */
export function formatTravel(minutes: number, mode: "yurume" | "otobus"): string {
  return `${minutes} dk ${mode === "yurume" ? "yürüme" : "otobüs"}`;
}

export const CONTACT_TOPICS = ["soru", "ev-sahibi", "kvkk", "hata"] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export interface ContactFormValue {
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
}

/** Code points, like Postgres char_length (an emoji is 1, not 2 UTF-16 units). */
export function charLength(value: string): number {
  return [...value].length;
}

/** Same limits as the contact_messages table and submit_contact_message RPC (migration v6). */
export function validateContactForm(input: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): Result<ContactFormValue> & { field?: "name" | "email" | "topic" | "message" } {
  const name = input.name.trim();
  if (charLength(name) < 2 || charLength(name) > LIMITS.name) {
    return { ok: false, field: "name", error: `Adın 2 ile ${LIMITS.name} karakter arasında olmalı.` };
  }
  const email = input.email.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, field: "email", error: "Geçerli bir e-posta adresi yaz." };
  }
  if (!(CONTACT_TOPICS as readonly string[]).includes(input.topic)) {
    return { ok: false, field: "topic", error: "Bir konu seç." };
  }
  const message = input.message.trim();
  if (charLength(message) < 10 || charLength(message) > LIMITS.contactMessage) {
    return { ok: false, field: "message", error: `Mesajın 10 ile ${LIMITS.contactMessage} karakter arasında olmalı.` };
  }
  return { ok: true, value: { name, email, topic: input.topic as ContactTopic, message } };
}

/** Only same-origin relative paths; blocks "//evil.com", "/\\evil.com" and absolute URLs. */
export function safeRedirectPath(raw: string | null | undefined, fallback = "/"): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return fallback;
  }
  // Browsers strip tabs/newlines and treat "\" as "/", so either could turn this into "//host".
  if (raw.includes("\\") || [...raw].some((c) => c.charCodeAt(0) < 0x20)) return fallback;
  return raw;
}
