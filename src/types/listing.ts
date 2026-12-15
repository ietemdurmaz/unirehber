export type ListingCategory = "ev-oda" | "yurt" | "part-time";

export type PilotCitySlug =
  | "erzincan"
  | "istanbul"
  | "ankara"
  | "manisa"
  | "kocaeli"
  | "hakkari";

export interface PilotCity {
  slug: PilotCitySlug;
  name: string;
  plateCode: string;
  universities: string[];
  tagline: string;
}

export interface Listing {
  id: string;
  title: string;
  category: ListingCategory;
  subCategory: string;
  citySlug: PilotCitySlug;
  cityName: string;
  district: string;
  university: string;
  distanceToCampus: string;
  price: number;
  priceUnit: "ay" | "saat" | "gun";
  summary: string;
  description: string;
  features: string[];
  contactName: string;
  contactPhone: string;
  postedAt: string;
  badge?: string;
}
