// Pure listing filters. Type-only imports: runs under `node --test` without the path alias.
import type { Listing, ListingCategory } from "@/types/listing";

export type ListingType = "daire" | "oda" | "ev-arkadasi" | "yurt" | "part-time";
export type TypeFilter = "all" | ListingType;
export type SortOrder = "new" | "price-asc" | "price-desc";

export const TYPE_LABELS: Record<ListingType, string> = {
  daire: "Daire",
  oda: "Oda",
  "ev-arkadasi": "Ev arkadaşı",
  yurt: "Yurt",
  "part-time": "Part-time iş",
};

export interface ListingFilters {
  city: string; // "all" or a city slug
  universityName: string | null;
  type: TypeFilter;
  maxPrice: number | null; // monthly rent ceiling in TL
  maxTravel: number | null; // minutes to campus
  furnished: "all" | "evet" | "hayir";
  roommate: "all" | "kadin" | "erkek";
  query: string;
  sort: SortOrder;
}

type FilterableListing = Pick<
  Listing,
  | "category"
  | "subCategory"
  | "citySlug"
  | "university"
  | "price"
  | "priceUnit"
  | "title"
  | "summary"
  | "district"
  | "cityName"
  | "travelMinutes"
  | "furnished"
  | "roommatePreference"
>;

const LETTER = "a-zçğıöşü";
const ROOM_WORD = new RegExp(`(^|[^${LETTER}])oda([^${LETTER}]|$)`);

/**
 * Housing listings store their kind in free-text sub_category ("Daire", "Oda", "Ev arkadaşı",
 * older rows "1+1 Kiralık"). Anything that is not a room or a roommate ad counts as a flat.
 */
export function listingType(item: Pick<Listing, "category" | "subCategory">): ListingType {
  if (item.category === "yurt") return "yurt";
  if (item.category === "part-time") return "part-time";
  const sub = item.subCategory.toLocaleLowerCase("tr-TR");
  if (sub.includes("arkadaş") || sub.includes("arkadas")) return "ev-arkadasi";
  if (ROOM_WORD.test(sub)) return "oda";
  return "daire";
}

// Query params can arrive as arrays (?tip=a&tip=b); anything but a plain string is ignored.
export function parseTypeFilter(raw: unknown): TypeFilter {
  return typeof raw === "string" && Object.hasOwn(TYPE_LABELS, raw) ? (raw as ListingType) : "all";
}

/** Positive whole TL amount, or null for empty/invalid input. */
export function parseBudget(raw: unknown): number | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const value = Number(raw.trim());
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : null;
}

export function filterListings<T extends FilterableListing>(
  items: T[],
  filters: ListingFilters,
  allowed: ListingCategory[]
): T[] {
  const q = filters.query.trim().toLocaleLowerCase("tr-TR");
  const out = items.filter((item) => {
    if (!allowed.includes(item.category)) return false;
    if (filters.city !== "all" && item.citySlug !== filters.city) return false;
    if (filters.universityName && item.university !== filters.universityName) return false;
    if (filters.type !== "all" && listingType(item) !== filters.type) return false;
    if (filters.maxPrice !== null && (item.priceUnit !== "ay" || item.price > filters.maxPrice)) {
      return false;
    }
    // Unstated travel time / furniture never matches an active filter: we cannot promise it.
    if (filters.maxTravel !== null && (item.travelMinutes === null || item.travelMinutes > filters.maxTravel)) {
      return false;
    }
    if (filters.furnished !== "all" && item.furnished !== (filters.furnished === "evet")) return false;
    if (
      filters.roommate !== "all" &&
      item.roommatePreference !== filters.roommate &&
      item.roommatePreference !== "farketmez"
    ) {
      return false;
    }
    if (q) {
      const haystack =
        `${item.title} ${item.summary} ${item.university} ${item.district} ${item.subCategory} ${item.cityName}`.toLocaleLowerCase(
          "tr-TR"
        );
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  if (filters.sort === "price-asc") return out.sort((a, b) => a.price - b.price);
  if (filters.sort === "price-desc") return out.sort((a, b) => b.price - a.price);
  return out;
}

export const TRAVEL_OPTIONS = [10, 15, 20, 30] as const;

/** One of TRAVEL_OPTIONS from a query param, else null, so the select always shows the active filter. */
export function parseMaxTravel(raw: unknown): number | null {
  if (typeof raw !== "string") return null;
  const value = Number(raw);
  return (TRAVEL_OPTIONS as readonly number[]).includes(value) ? value : null;
}
