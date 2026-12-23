import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import { PILOT_CITIES } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/env";
import { isUuid } from "@/lib/validation";
import { Listing, ListingCategory, PilotCitySlug, RoommatePreference, TravelMode } from "@/types/listing";

interface DbListingRow {
  id: string;
  title: string;
  category: ListingCategory;
  sub_category: string;
  city_slug: PilotCitySlug;
  district: string;
  university: string;
  distance_to_campus: string;
  price: number;
  price_unit: "ay" | "saat" | "gun";
  summary: string;
  description?: string;
  features?: string[] | null;
  contact_name?: string;
  contact_phone?: string;
  created_at: string;
  bills_included: boolean | null;
  furnished: boolean | null;
  travel_minutes: number | null;
  travel_mode: TravelMode | null;
  roommate_preference: RoommatePreference | null;
  owner_edu_verified: boolean;
}

export const LISTINGS_PAGE_SIZE = 100;

// Cards never show description/contact, so the list query skips those (up to 5000 chars each).
const CARD_COLUMNS =
  "id, title, category, sub_category, city_slug, district, university, distance_to_campus, price, price_unit, summary, created_at, bills_included, furnished, travel_minutes, travel_mode, roommate_preference, owner_edu_verified";
const DETAIL_COLUMNS = `${CARD_COLUMNS}, description, features, contact_name, contact_phone`;

export function mapDbRowToListing(row: DbListingRow): Listing {
  const city = PILOT_CITIES.find((c) => c.slug === row.city_slug);
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    subCategory: row.sub_category,
    citySlug: row.city_slug,
    cityName: city?.name ?? row.city_slug,
    district: row.district,
    university: row.university,
    distanceToCampus: row.distance_to_campus,
    price: row.price,
    priceUnit: row.price_unit,
    summary: row.summary,
    description: row.description ?? "",
    features: row.features ?? [],
    contactName: row.contact_name ?? "",
    contactPhone: row.contact_phone ?? "",
    postedAt: new Date(row.created_at).toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }),
    billsIncluded: row.bills_included ?? null,
    furnished: row.furnished ?? null,
    travelMinutes: row.travel_minutes ?? null,
    travelMode: row.travel_mode ?? null,
    roommatePreference: row.roommate_preference ?? null,
    ownerEduVerified: row.owner_edu_verified === true,
  };
}

/** Newest approved listings for cards. Throws on failure so callers can show an error, not "no listings". */
export async function fetchApprovedListings(): Promise<Listing[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("listings")
    .select(CARD_COLUMNS)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(LISTINGS_PAGE_SIZE);

  if (error) throw new Error(error.message);
  return ((data ?? []) as DbListingRow[]).map(mapDbRowToListing);
}

/**
 * Single listing visible to the caller's session (RLS decides: approved, or own/staff).
 * Returns null when missing; throws on query failure.
 */
export async function fetchListingById(
  supabase: SupabaseClient,
  id: string
): Promise<Listing | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await supabase
    .from("listings")
    .select(DETAIL_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapDbRowToListing(data as DbListingRow) : null;
}

/** Cookie-free anon client for prerender/metadata/sitemap; RLS limits it to public rows. */
export function createAnonClient(): SupabaseClient {
  return createSupabaseClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Approved listing as an anonymous visitor sees it. Null when missing/not approved; throws on query failure. */
export async function fetchPublicListingById(id: string): Promise<Listing | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await createAnonClient()
    .from("listings")
    .select(CARD_COLUMNS)
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapDbRowToListing(data as DbListingRow) : null;
}

/** Newest approved housing listings as an anonymous visitor sees them. Throws on query failure. */
export async function fetchLatestHousingListings(limit = 5): Promise<Listing[]> {
  const { data, error } = await createAnonClient()
    .from("listings")
    .select(CARD_COLUMNS)
    .eq("status", "approved")
    .in("category", ["ev-oda", "yurt"])
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return ((data ?? []) as DbListingRow[]).map(mapDbRowToListing);
}

/** Newest approved listings for the sitemap (anon, bounded). Throws on query failure. */
export async function fetchSitemapListings(
  limit = 500
): Promise<{ id: string; createdAt: string }[]> {
  const { data, error } = await createAnonClient()
    .from("listings")
    .select("id, created_at")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []).map((r: { id: string; created_at: string }) => ({
    id: r.id,
    createdAt: r.created_at,
  }));
}
