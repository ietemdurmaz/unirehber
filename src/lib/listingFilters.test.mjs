import { test } from "node:test";
import assert from "node:assert/strict";
import { filterListings, listingType, parseBudget, parseMaxTravel, parseTypeFilter } from "./listingFilters.ts";

const base = {
  category: "ev-oda",
  subCategory: "Daire",
  citySlug: "kirsehir",
  university: "Kırşehir Ahi Evran Üniversitesi",
  price: 8000,
  priceUnit: "ay",
  title: "Bağbaşı 2+1",
  summary: "",
  district: "Bağbaşı",
  cityName: "Kırşehir",
  travelMinutes: null,
  furnished: null,
  roommatePreference: null,
};
const all = {
  city: "all",
  universityName: null,
  type: "all",
  maxPrice: null,
  maxTravel: null,
  furnished: "all",
  roommate: "all",
  query: "",
  sort: "new",
};
const housing = ["ev-oda", "yurt"];

test("listingType reads free-text sub categories", () => {
  assert.equal(listingType({ category: "ev-oda", subCategory: "1+1 Kiralık" }), "daire");
  assert.equal(listingType({ category: "ev-oda", subCategory: "Kiralık oda" }), "oda");
  assert.equal(listingType({ category: "ev-oda", subCategory: "3 odalı daire" }), "daire");
  assert.equal(listingType({ category: "ev-oda", subCategory: "Ev Arkadaşı" }), "ev-arkadasi");
  assert.equal(listingType({ category: "yurt", subCategory: "Oda" }), "yurt");
  assert.equal(listingType({ category: "part-time", subCategory: "Barista" }), "part-time");
});

test("parsers reject junk", () => {
  assert.equal(parseTypeFilter("oda"), "oda");
  assert.equal(parseTypeFilter("toString"), "all");
  assert.equal(parseTypeFilter(undefined), "all");
  assert.equal(parseBudget("12000"), 12000);
  assert.equal(parseBudget("-5"), null);
  assert.equal(parseBudget("abc"), null);
  assert.equal(parseBudget(""), null);
  assert.equal(parseBudget(["1", "2"]), null);
  assert.equal(parseTypeFilter(["oda"]), "all");
});

test("filters by city, university, type and budget", () => {
  const items = [
    base,
    { ...base, subCategory: "Oda", price: 4000 },
    { ...base, citySlug: "ankara", university: "Gazi Üniversitesi" },
    { ...base, category: "part-time", priceUnit: "saat", price: 100 },
  ];
  assert.equal(filterListings(items, all, housing).length, 3);
  assert.equal(filterListings(items, { ...all, city: "kirsehir" }, housing).length, 2);
  assert.equal(filterListings(items, { ...all, universityName: "Gazi Üniversitesi" }, housing).length, 1);
  assert.equal(filterListings(items, { ...all, type: "oda" }, housing).length, 1);
  assert.equal(filterListings(items, { ...all, maxPrice: 5000 }, ["ev-oda", "yurt", "part-time"]).length, 1);
});

test("search is Turkish case-insensitive and sort does not mutate input", () => {
  const items = [base, { ...base, title: "Merkez oda", price: 3000 }];
  assert.equal(filterListings(items, { ...all, query: "BAĞBAŞI" }, housing).length, 2);
  const sorted = filterListings(items, { ...all, sort: "price-asc" }, housing);
  assert.equal(sorted[0].price, 3000);
  assert.equal(items[0].price, 8000);
});

test("travel, furniture and roommate filters skip listings that do not state them", () => {
  const items = [
    { ...base, travelMinutes: 10, furnished: true, roommatePreference: "kadin" },
    { ...base, travelMinutes: 25, furnished: false, roommatePreference: "farketmez" },
    { ...base, roommatePreference: "erkek" },
  ];
  assert.equal(filterListings(items, { ...all, maxTravel: 15 }, housing).length, 1);
  assert.equal(filterListings(items, { ...all, maxTravel: 30 }, housing).length, 2);
  assert.equal(filterListings(items, { ...all, furnished: "evet" }, housing).length, 1);
  assert.equal(filterListings(items, { ...all, furnished: "hayir" }, housing).length, 1);
  assert.equal(filterListings(items, { ...all, roommate: "kadin" }, housing).length, 2);
  assert.equal(filterListings(items, { ...all, roommate: "erkek" }, housing).length, 2);
  assert.equal(parseMaxTravel("15"), 15);
  assert.equal(parseMaxTravel("0"), null);
  assert.equal(parseMaxTravel("25"), null);
  assert.equal(parseMaxTravel(["15"]), null);
});
