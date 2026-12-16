export type ListingCategory = "ev-oda" | "yurt" | "part-time";

export type PilotCitySlug =
  | "kirsehir"
  | "erzincan"
  | "istanbul"
  | "ankara"
  | "manisa"
  | "kocaeli"
  | "hakkari";

export interface University {
  slug: string;
  name: string;
  /** Named campuses (yerleşke). Empty when we have not confirmed the campus names yet. */
  campuses: string[];
}

export interface PilotCity {
  slug: PilotCitySlug;
  name: string;
  plateCode: string;
  universities: University[];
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
  /** null = the publisher did not say. */
  billsIncluded: boolean | null;
  furnished: boolean | null;
  travelMinutes: number | null;
  travelMode: TravelMode | null;
  roommatePreference: RoommatePreference | null;
  /** Set by the database from the owner's confirmed .edu.tr e-mail; never written by the client. */
  ownerEduVerified: boolean;
}

export type TravelMode = "yurume" | "otobus";
export type RoommatePreference = "kadin" | "erkek" | "farketmez";
