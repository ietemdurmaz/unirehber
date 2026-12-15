import type { SupabaseClient } from "@supabase/supabase-js";
import { PILOT_CITIES } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
import { isUuid } from "@/lib/validation";
import { Listing, ListingCategory, PilotCitySlug } from "@/types/listing";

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
}

export const LISTINGS_PAGE_SIZE = 100;

// Cards never show description/contact, so the list query skips those (up to 5000 chars each).
const CARD_COLUMNS =
  "id, title, category, sub_category, city_slug, district, university, distance_to_campus, price, price_unit, summary, created_at";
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
    postedAt: new Date(row.created_at).toLocaleDateString("tr-TR"),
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
