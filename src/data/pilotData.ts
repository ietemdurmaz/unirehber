import { Listing, PilotCity } from "@/types/listing";

// Nationwide structure: city -> universities -> campuses. Kırşehir is the first fully described city.
export const PILOT_CITIES: PilotCity[] = [
  {
    slug: "kirsehir",
    name: "Kırşehir",
    plateCode: "40",
    universities: [
      {
        slug: "ahi-evran",
        name: "Kırşehir Ahi Evran Üniversitesi",
        campuses: ["Bağbaşı Yerleşkesi", "Cacabey Yerleşkesi"],
      },
    ],
    tagline: "Merkez ve Bağbaşı çevresinde öğrenci evi ve oda",
    // shortcut: no `cities` row in the live DB yet; drop this flag once migration v6 has run.
    inCitiesTable: false,
  },
  {
    slug: "erzincan",
    name: "Erzincan",
    plateCode: "24",
    universities: [
      {
        slug: "ebyu",
        name: "Erzincan Binali Yıldırım Üniversitesi",
        campuses: ["Yalnızbağ Yerleşkesi"],
      },
    ],
    tagline: "Yalnızbağ ve Merkez kampüs çevresi",
  },
  {
    slug: "istanbul",
    name: "İstanbul",
    plateCode: "34",
    universities: [
      { slug: "itu", name: "İstanbul Teknik Üniversitesi", campuses: [] },
      { slug: "iu", name: "İstanbul Üniversitesi", campuses: [] },
      { slug: "bogazici", name: "Boğaziçi Üniversitesi", campuses: [] },
      { slug: "ytu", name: "Yıldız Teknik Üniversitesi", campuses: [] },
      { slug: "marmara", name: "Marmara Üniversitesi", campuses: [] },
    ],
    tagline: "Avrupa ve Anadolu yakasında kampüse yakın evler",
  },
  {
    slug: "ankara",
    name: "Ankara",
    plateCode: "06",
    universities: [
      { slug: "odtu", name: "Orta Doğu Teknik Üniversitesi", campuses: [] },
      { slug: "hacettepe", name: "Hacettepe Üniversitesi", campuses: [] },
      { slug: "ankara-uni", name: "Ankara Üniversitesi", campuses: [] },
      { slug: "gazi", name: "Gazi Üniversitesi", campuses: [] },
    ],
    tagline: "Çankaya, Bahçelievler ve Cebeci çevresi",
  },
  {
    slug: "manisa",
    name: "Manisa",
    plateCode: "45",
    universities: [
      { slug: "mcbu", name: "Manisa Celal Bayar Üniversitesi", campuses: ["Muradiye Yerleşkesi"] },
    ],
    tagline: "Muradiye ve Yunusemre çevresi",
  },
  {
    slug: "kocaeli",
    name: "Kocaeli",
    plateCode: "41",
    universities: [
      { slug: "kou", name: "Kocaeli Üniversitesi", campuses: ["Umuttepe Yerleşkesi"] },
      { slug: "gtu", name: "Gebze Teknik Üniversitesi", campuses: [] },
    ],
    tagline: "Umuttepe, İzmit merkez ve Gebze hattı",
  },
  {
    slug: "hakkari",
    name: "Hakkari",
    plateCode: "30",
    universities: [
      { slug: "hakkari-uni", name: "Hakkari Üniversitesi", campuses: ["Zeynel Bey Yerleşkesi"] },
    ],
    tagline: "Zeynel Bey yerleşkesi ve şehir merkezi",
  },
];

/** Cities that exist in the `cities` table, so city_slug writes will not fail the foreign key. */
export const WRITABLE_CITIES = PILOT_CITIES.filter((c) => c.inCitiesTable !== false);

export function getCityBySlug(slug?: string): PilotCity | undefined {
  if (!slug) return undefined;
  return PILOT_CITIES.find((c) => c.slug === slug);
}

export function universityLabel(u: { name: string; campuses: string[] }): string {
  return u.campuses.length ? `${u.name} (${u.campuses.join(", ")})` : u.name;
}

/** Campus names for a hint under a select; options show only the short university name. */
export function campusHint(u: { campuses: string[] } | null | undefined): string {
  if (!u?.campuses.length) return "";
  return `${u.campuses.length > 1 ? "Yerleşkeler" : "Yerleşke"}: ${u.campuses.join(", ")}`;
}

export const PRICE_UNIT_LABEL: Record<Listing["priceUnit"], string> = { ay: "ay", saat: "saat", gun: "gün" };

export function formatPrice(price: number, unit: Listing["priceUnit"]): string {
  const formatted = new Intl.NumberFormat("tr-TR").format(price);
  return `${formatted} ₺ / ${PRICE_UNIT_LABEL[unit]}`;
}
