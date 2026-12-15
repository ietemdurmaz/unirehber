import { PILOT_CITIES } from "@/data/pilotData";
import { createClient } from "@/lib/supabase/client";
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
  description: string;
  features: string[] | null;
  contact_name: string;
  contact_phone: string;
  created_at: string;
}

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
    description: row.description,
    features: row.features ?? [],
    contactName: row.contact_name,
    contactPhone: row.contact_phone,
    postedAt: new Date(row.created_at).toLocaleDateString("tr-TR"),
  };
}

export async function fetchApprovedListings(): Promise<Listing[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("listings")
      .select(
        "id, title, category, sub_category, city_slug, district, university, distance_to_campus, price, price_unit, summary, description, features, contact_name, contact_phone, created_at"
      )
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error || !data) {
      return [];
    }

    return (data as DbListingRow[]).map(mapDbRowToListing);
  } catch {
    return [];
  }
}

export async function fetchListingById(id: string): Promise<Listing | null> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("listings")
      .select(
        "id, title, category, sub_category, city_slug, district, university, distance_to_campus, price, price_unit, summary, description, features, contact_name, contact_phone, created_at"
      )
      .eq("id", id)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return mapDbRowToListing(data as DbListingRow);
  } catch {
    return null;
  }
}
