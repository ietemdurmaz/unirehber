import { test } from "node:test";
import assert from "node:assert/strict";
import {
  LIMITS,
  cleanText,
  isUuid,
  normalizeUsername,
  safeRedirectPath,
  sanitizePhone,
  toWhatsAppNumber,
  validateListingForm,
  validatePhone,
  validatePrice,
  validateRating,
  validateListingDetails,
  validateContactForm,
  formatTravel,
} from "./validation.ts";

const validListing = {
  title: "  Kampüse 5 dk 1+1  ",
  subCategory: "1+1 Kiralık",
  district: "Merkez",
  distanceToCampus: "",
  price: "9500",
  contactName: "Ali Veli",
  contactPhone: "0532 123 45 67",
  description: "Eşyalı daire",
};

test("cleanText trims, requires and caps length", () => {
  assert.deepEqual(cleanText("  a  ", "X", 5), { ok: true, value: "a" });
  assert.equal(cleanText("   ", "X", 5).ok, false);
  assert.deepEqual(cleanText("", "X", 5, { required: false }), { ok: true, value: "" });
  assert.equal(cleanText("a".repeat(6), "X", 5).ok, false);
});

test("normalizeUsername enforces ^[a-z0-9_.]{3,30}$", () => {
  assert.deepEqual(normalizeUsername("  Ali.Veli_1 "), { ok: true, value: "ali.veli_1" });
  assert.equal(normalizeUsername("ab").ok, false);
  assert.equal(normalizeUsername("a".repeat(31)).ok, false);
  assert.equal(normalizeUsername("çağrı").ok, false);
  assert.equal(normalizeUsername("ali veli").ok, false);
});

test("phone helpers", () => {
  assert.equal(sanitizePhone("0532 123-45-67"), "05321234567");
  assert.equal(sanitizePhone("+90 (532) 123"), "+90532123");
  assert.equal(sanitizePhone("javascript:alert(1)"), "1");
  assert.equal(sanitizePhone(""), "");
  assert.equal(validatePhone("0532 123 45 67").ok, true);
  assert.equal(validatePhone("123").ok, false);
  assert.equal(validatePhone("0532abc1234567").ok, false);
  assert.equal(validatePhone("1".repeat(31)).ok, false);
  assert.equal(toWhatsAppNumber("0532 123 45 67"), "905321234567");
  assert.equal(toWhatsAppNumber("+90 532 123 45 67"), "905321234567");
  assert.equal(toWhatsAppNumber("5321234567"), "905321234567");
  assert.equal(toWhatsAppNumber(""), "");
});

test("validatePrice bounds", () => {
  assert.deepEqual(validatePrice("9500"), { ok: true, value: 9500 });
  assert.deepEqual(validatePrice("0"), { ok: true, value: 0 });
  assert.equal(validatePrice("").ok, false);
  assert.equal(validatePrice("-1").ok, false);
  assert.equal(validatePrice("abc").ok, false);
  assert.equal(validatePrice("Infinity").ok, false);
  assert.equal(validatePrice(String(LIMITS.priceMax + 1)).ok, false);
});

test("validateRating", () => {
  assert.equal(validateRating(5).ok, true);
  assert.equal(validateRating(0).ok, false);
  assert.equal(validateRating(2.5).ok, false);
});

test("validateListingForm returns cleaned value or first error", () => {
  const ok = validateListingForm(validListing);
  assert.equal(ok.ok, true);
  assert.equal(ok.value.title, "Kampüse 5 dk 1+1");
  assert.equal(ok.value.distanceToCampus, "");
  assert.equal(ok.value.price, 9500);
  assert.equal(ok.value.summary, "Eşyalı daire");
  assert.deepEqual(ok.value.features, []);

  assert.equal(validateListingForm({ ...validListing, title: "x".repeat(151) }).ok, false);
  assert.equal(
    validateListingForm({ ...validListing, description: "x".repeat(5001) }).ok,
    false
  );
  assert.equal(validateListingForm({ ...validListing, price: "-5" }).ok, false);
  assert.equal(validateListingForm({ ...validListing, contactPhone: "12" }).ok, false);
  assert.equal(
    validateListingForm({ ...validListing, features: Array.from({ length: 21 }, (_, i) => `f${i}`) })
      .ok,
    false
  );
  const dup = validateListingForm({ ...validListing, features: [" a ", "a", ""] });
  assert.deepEqual(dup.value.features, ["a"]);
  const long = validateListingForm({ ...validListing, description: "y".repeat(600) });
  assert.equal(long.value.summary.length, 140);
});

test("safeRedirectPath blocks open redirects", () => {
  assert.equal(safeRedirectPath("/profil"), "/profil");
  assert.equal(safeRedirectPath("/ilan/abc?x=1"), "/ilan/abc?x=1");
  assert.equal(safeRedirectPath(null), "/");
  assert.equal(safeRedirectPath("https://evil.com"), "/");
  assert.equal(safeRedirectPath("//evil.com"), "/");
  assert.equal(safeRedirectPath("/\\evil.com"), "/");
  assert.equal(safeRedirectPath("/\tevil"), "/");
  assert.equal(safeRedirectPath("/a\\b"), "/");
  assert.equal(safeRedirectPath("javascript:alert(1)"), "/");
});

test("isUuid", () => {
  assert.equal(isUuid("123e4567-e89b-12d3-a456-426614174000"), true);
  assert.equal(isUuid("abc"), false);
});

const details = (over = {}) => ({
  billsIncluded: "",
  furnished: "",
  travelMinutes: "",
  travelMode: "",
  roommatePreference: "",
  ...over,
});

test("validateListingDetails: empty means not stated", () => {
  const r = validateListingDetails(details());
  assert.deepEqual(r, {
    ok: true,
    value: { billsIncluded: null, furnished: null, travelMinutes: null, travelMode: null, roommatePreference: null },
  });
});

test("validateListingDetails: parses yes/no, travel and preference", () => {
  const r = validateListingDetails(
    details({ billsIncluded: "evet", furnished: "hayir", travelMinutes: " 12 ", travelMode: "otobus", roommatePreference: "kadin" })
  );
  assert.ok(r.ok);
  assert.deepEqual(r.value, {
    billsIncluded: true,
    furnished: false,
    travelMinutes: 12,
    travelMode: "otobus",
    roommatePreference: "kadin",
  });
});

test("validateListingDetails: travel minutes and mode must come together and stay in range", () => {
  assert.equal(validateListingDetails(details({ travelMinutes: "10" })).ok, false);
  assert.equal(validateListingDetails(details({ travelMode: "yurume" })).ok, false);
  assert.equal(validateListingDetails(details({ travelMinutes: "0", travelMode: "yurume" })).ok, false);
  assert.equal(validateListingDetails(details({ travelMinutes: "181", travelMode: "yurume" })).ok, false);
  assert.equal(validateListingDetails(details({ travelMinutes: "7.5", travelMode: "yurume" })).ok, false);
  assert.equal(validateListingDetails(details({ travelMinutes: "10", travelMode: "araba" })).ok, false);
  assert.equal(validateListingDetails(details({ roommatePreference: "x" })).ok, false);
});

test("formatTravel", () => {
  assert.equal(formatTravel(8, "yurume"), "8 dk yürüme");
  assert.equal(formatTravel(20, "otobus"), "20 dk otobüs");
});

test("validateContactForm: trims, lowercases e-mail, enforces limits", () => {
  const ok = validateContactForm({ name: " Ayşe ", email: " Ayse@Ornek.COM ", topic: "kvkk", message: "  Verilerimi silin lütfen.  " });
  assert.deepEqual(ok, {
    ok: true,
    value: { name: "Ayşe", email: "ayse@ornek.com", topic: "kvkk", message: "Verilerimi silin lütfen." },
  });
  const base = { name: "Ayşe", email: "a@b.co", topic: "soru", message: "Yeterince uzun mesaj." };
  assert.equal(validateContactForm({ ...base, name: "A" }).ok, false);
  assert.equal(validateContactForm({ ...base, email: "gecersiz" }).ok, false);
  assert.equal(validateContactForm({ ...base, topic: "reklam" }).ok, false);
  assert.equal(validateContactForm({ ...base, message: "kısa" }).ok, false);
  assert.equal(validateContactForm({ ...base, message: "x".repeat(2001) }).ok, false);
});

test("validateContactForm counts code points like Postgres char_length", () => {
  const base = { name: "Ayşe", email: "a@b.co", topic: "soru", message: "Yeterince uzun mesaj." };
  assert.equal(validateContactForm({ ...base, message: "Merhaba 😀" }).ok, false); // 9
  assert.equal(validateContactForm({ ...base, message: "Merhaba 😀!" }).ok, true);
  assert.equal(validateContactForm({ ...base, message: "😀".repeat(2000) }).ok, true);
  assert.equal(validateContactForm({ ...base, message: "😀".repeat(2001) }).ok, false);
  assert.equal(validateContactForm({ ...base, name: "😀" }).ok, false);
  assert.equal(validateContactForm({ ...base, name: "😀".repeat(100) }).ok, true);
});
