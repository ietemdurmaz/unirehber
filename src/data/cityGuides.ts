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

// Earlier budget figures had no source; they stay hidden until real data replaces them.
const BUDGET_PLACEHOLDER = "[YER TUTUCU: kaynağı belli aylık bütçe]";

export const CITY_GUIDES: CityGuide[] = [
  {
    slug: "kirsehir",
    name: "Kırşehir",
    plateCode: "40",
    studentBudget: BUDGET_PLACEHOLDER,
    transportCard: "[YER TUTUCU: şehir içi ulaşım kartı]",
    popularNeighborhoods: ["Merkez", "Bağbaşı", "Cacabey Yerleşkesi çevresi"],
    campusTips: [
      "Kırşehir Ahi Evran Üniversitesi'nin ana yerleşkesi Bağbaşı'ndadır; Cacabey Yerleşkesi şehir merkezine yakındır.",
      "Ev bakarken hangi yerleşkede okuyacağını netleştir; iki yerleşke arasında yol süresi farklıdır.",
      "[YER TUTUCU: otobüs hatları ve sefer sıklığı]",
    ],
    partTimeHotspots: ["[YER TUTUCU: part-time iş bölgeleri]"],
  },
  {
    slug: "erzincan",
    name: "Erzincan",
    plateCode: "24",
    studentBudget: BUDGET_PLACEHOLDER,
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
    studentBudget: BUDGET_PLACEHOLDER,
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
    studentBudget: BUDGET_PLACEHOLDER,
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
    studentBudget: BUDGET_PLACEHOLDER,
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
    studentBudget: BUDGET_PLACEHOLDER,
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
    studentBudget: BUDGET_PLACEHOLDER,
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
