import { PilotCitySlug } from "@/types/listing";

export interface CityGuide {
  slug: PilotCitySlug;
  name: string;
  plateCode: string;
  studentBudget: string;
  transportCard: string;
  popularNeighborhoods: string[];
  campusTips: string[];
  partTimeHotspots: string[];
}

export const CITY_GUIDES: CityGuide[] = [
  {
    slug: "erzincan",
    name: "Erzincan",
    plateCode: "24",
    studentBudget: "8.500 ₺ – 13.000 ₺ / ay",
    transportCard: "CanKart (Öğrenci İndirimli)",
    popularNeighborhoods: ["İnönü Mah.", "Karaağaç Mah.", "Atatürk Mah.", "Yalnızbağ"],
    campusTips: [
      "Yalnızbağ yerleşkesine merkezden düzenli belediye otobüsleri kalkar.",
      "Kış ayları sert geçtiği için ev seçerken doğalgaz yalıtımını mutlaka sor.",
      "Şehir düz ve kompakt olduğu için merkezde yürüyerek veya bisikletle ulaşım çok rahattır.",
    ],
    partTimeHotspots: ["Ordu Caddesi kafeleri", "Erzincan Park AVM", "Merkez kırtasiye & kitap kafeler"],
  },
  {
    slug: "istanbul",
    name: "İstanbul",
    plateCode: "34",
    studentBudget: "16.000 ₺ – 28.000 ₺ / ay",
    transportCard: "İstanbulkart Öğrenci Abonmanı",
    popularNeighborhoods: ["Beşiktaş", "Kadıköy", "Avcılar", "Üsküdar", "Şişli"],
    campusTips: [
      "Ev veya yurt seçerken kampüse metro/metrobüs/Marmaray hattı üzerinde olmasına dikkat et.",
      "Öğrenci abonmanı aylık ulaşım maliyetini ciddi şekilde düşürür.",
      "İBB ve KYK yurt başvurularını takvim açılır açılmaz takip et.",
    ],
    partTimeHotspots: ["Beşiktaş & Kadıköy kafeleri", "Uzaktan (Remote) ajans & sosyal medya", "Özel ders & fuar etkinlikleri"],
  },
  {
    slug: "ankara",
    name: "Ankara",
    plateCode: "06",
    studentBudget: "13.000 ₺ – 22.000 ₺ / ay",
    transportCard: "Ankarakart Öğrenci Abonmanı",
    popularNeighborhoods: ["Bahçelievler", "100. Yıl", "Cebeci", "Beşevler", "Emek"],
    campusTips: [
      "Ankaray ve M1/M2 metro hatları neredeyse tüm ana kampüsleri birbirine bağlar.",
      "100. Yıl ve Bahçelievler öğrenci yoğunluğu ve sosyal alan bakımından en canlı bölgelerdir.",
      "Kütüphane ağı (Millet Kütüphanesi, üniversite merkez kütüphaneleri) 7/24 çalışma imkanı sunar.",
    ],
    partTimeHotspots: ["Bahçelievler 7. Cadde & Tunalı", "TYT/AYT matematik ve dil özel ders", "Teknokent staj & part-time roller"],
  },
  {
    slug: "manisa",
    name: "Manisa",
    plateCode: "45",
    studentBudget: "10.000 ₺ – 16.000 ₺ / ay",
    transportCard: "Manisa Kart (Öğrenci)",
    popularNeighborhoods: ["Muradiye", "Yunusemre", "Uncubozköy", "Şehzadeler"],
    campusTips: [
      "MCBÜ Muradiye Kampüsü çevresinde yeni öğrenci apartları ve 1+1 daireler yoğundur.",
      "İzmir'e tren ve otobüsle yaklaşık 40-50 dakikada ulaşılabilir.",
      "Uncubozköy sosyal kafeler ve öğrenci yaşamı açısından en hareketli bölgedir.",
    ],
    partTimeHotspots: ["Uncubozköy & Magnesia AVM", "Muradiye kampüs çevresi işletmeler", "İzmir-Manisa hattı hafta sonu işleri"],
  },
  {
    slug: "kocaeli",
    name: "Kocaeli",
    plateCode: "41",
    studentBudget: "12.000 ₺ – 19.000 ₺ / ay",
    transportCard: "Kocaeli Kart (Öğrenci)",
    popularNeighborhoods: ["Kabaoğlu", "Umuttepe", "İzmit Merkez", "Yahya Kaptan", "Gebze"],
    campusTips: [
      "Umuttepe yerleşkesi yüksekte olduğu için rüzgarlı ve serindir; Kabaoğlu yürüme mesafesindedir.",
      "İzmit merkezden Umuttepe'ye sık belediye otobüsü ve Yahya Kaptan'dan tramvay hattı bulunur.",
      "Gebze Teknik Üniversitesi öğrencileri için Marmaray hattı İstanbul'a doğrudan bağlantı sağlar.",
    ],
    partTimeHotspots: ["İzmit Merkez & 41 Burda / Symbol AVM", "Yahya Kaptan kafeleri", "Gebze Bilişim Vadisi öğrenci rolleri"],
  },
  {
    slug: "hakkari",
    name: "Hakkari",
    plateCode: "30",
    studentBudget: "7.500 ₺ – 12.000 ₺ / ay",
    transportCard: "Belediye Ulaşım & Kampüs Servisleri",
    popularNeighborhoods: ["Bulak Mah.", "Pehlivan Mah.", "Cumhuriyet Cad.", "Merkez"],
    campusTips: [
      "Zeynel Bey yerleşkesine şehir merkezinden düzenli servis ve minibüs seferleri vardır.",
      "Kış koşulları için merkezi ısıtmalı ve yalıtımlı apart/yurtları önceliklendir.",
      "Şehir merkezi kompakt olduğu için temel market, kırtasiye ve kafelere yürüyerek ulaşılabilir.",
    ],
    partTimeHotspots: ["Cumhuriyet Caddesi kitap kafeler", "Kırtasiye & fotokopi merkezleri", "Özel ders & uzaktan dijital işler"],
  },
];
