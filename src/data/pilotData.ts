import { Listing, PilotCity } from "@/types/listing";

export const PILOT_CITIES: PilotCity[] = [
  {
    slug: "erzincan",
    name: "Erzincan",
    plateCode: "24",
    universities: ["Erzincan Binali Yıldırım Üniversitesi"],
    tagline: "Yalnızbağ ve Merkez kampüs çevresi barınma ve iş fırsatları",
  },
  {
    slug: "istanbul",
    name: "İstanbul",
    plateCode: "34",
    universities: [
      "İstanbul Teknik Üniversitesi",
      "İstanbul Üniversitesi",
      "Boğaziçi Üniversitesi",
      "Yıldız Teknik Üniversitesi",
      "Marmara Üniversitesi",
    ],
    tagline: "Avrupa ve Anadolu yakasında kampüse yakın ev, yurt ve part-time işler",
  },
  {
    slug: "ankara",
    name: "Ankara",
    plateCode: "06",
    universities: [
      "Orta Doğu Teknik Üniversitesi",
      "Hacettepe Üniversitesi",
      "Ankara Üniversitesi",
      "Gazi Üniversitesi",
    ],
    tagline: "Çankaya, Bahçelievler, Cebeci ve kampüs hatlarında öğrenci ilanları",
  },
  {
    slug: "manisa",
    name: "Manisa",
    plateCode: "45",
    universities: ["Manisa Celal Bayar Üniversitesi"],
    tagline: "Muradiye ve Yunusemre çevresinde öğrenci dostu seçenekler",
  },
  {
    slug: "kocaeli",
    name: "Kocaeli",
    plateCode: "41",
    universities: ["Kocaeli Üniversitesi", "Gebze Teknik Üniversitesi"],
    tagline: "Umuttepe, İzmit merkez ve Gebze hattında barınma ve çalışma imkanları",
  },
  {
    slug: "hakkari",
    name: "Hakkari",
    plateCode: "30",
    universities: ["Hakkari Üniversitesi"],
    tagline: "Zeynel Bey yerleşkesi ve şehir merkezinde güvenli barınma ve işler",
  },
];

export function getCityBySlug(slug?: string): PilotCity | undefined {
  if (!slug) return undefined;
  return PILOT_CITIES.find((c) => c.slug === slug);
}

export function formatPrice(price: number, unit: Listing["priceUnit"]): string {
  const formatted = new Intl.NumberFormat("tr-TR").format(price);
  const unitLabel = unit === "ay" ? "/ ay" : unit === "saat" ? "/ saat" : "/ gün";
  return `${formatted} ₺ ${unitLabel}`;
}
