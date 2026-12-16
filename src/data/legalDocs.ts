import { COMPANY } from "@/data/site";

export interface LegalDoc {
  slug: string;
  title: string;
  updatedAt: string;
  sections: { heading: string; body: string }[];
}

const DRAFT_NOTE = {
  heading: "Taslak hakkında",
  body: "Bu metin taslaktır. Köşeli parantez içindeki [YER TUTUCU] alanlar şirket bilgileri kesinleşince doldurulacak ve metin bir hukukçu tarafından gözden geçirilecek.",
};

export const LEGAL_DOCS: Record<string, LegalDoc> = {
  "kullanim-kosullari": {
    slug: "kullanim-kosullari",
    title: "Kullanım koşulları",
    updatedAt: "16 Aralık 2026",
    sections: [
      DRAFT_NOTE,
      {
        heading: "1. Hizmet",
        body: `ÜniAlo, öğrencilerle ev sahiplerini, apartları ve yurtları buluşturan bir ilan sitesidir. Siteyi ${COMPANY.legalName} işletir. ÜniAlo kira ya da iş sözleşmelerinin tarafı değildir.`,
      },
      {
        heading: "2. Hesap",
        body: "Hesap açarken doğru bilgi verirsin. Başkasını taklit eden, hakaret içeren ya da yanıltıcı kullanıcı adları kapatılabilir. Şifreni kimseyle paylaşma.",
      },
      {
        heading: "3. İlan verenin sorumluluğu",
        body: "İlan yalnızca başvurusu onaylanan hesaplarca verilir. İlandaki fiyatın, adresin, fotoğrafın ve iletişim bilgisinin doğru olmasından ilanı veren sorumludur.",
      },
      {
        heading: "4. Yasak kullanım",
        body: "Sahte ilan, başka bir yerin fotoğrafı, evi göstermeden ön ödeme isteme ve yasa dışı iş teklifi yasaktır. Bu ilanlar kaldırılır, hesap kapatılabilir.",
      },
      {
        heading: "5. İletişim",
        body: `Bu koşullarla ilgili soruların için: ${COMPANY.email}`,
      },
    ],
  },
  "gizlilik-politikasi": {
    slug: "gizlilik-politikasi",
    title: "Gizlilik politikası",
    updatedAt: "16 Aralık 2026",
    sections: [
      DRAFT_NOTE,
      {
        heading: "1. Hangi bilgileri alıyoruz?",
        body: "Hesap açarken ad soyad, kullanıcı adı, şehir ve e-posta adresini alırız. Yayıncı başvurusunda ayrıca telefon numarası ve kısa açıklama alırız. E-posta adresin diğer kullanıcılara gösterilmez.",
      },
      {
        heading: "2. Bilgileri nerede saklıyoruz?",
        body: "Veriler, barındırma hizmeti aldığımız Supabase altyapısında saklanır. Erişim, veritabanı düzeyinde satır güvenliği kurallarıyla sınırlanır.",
      },
      {
        heading: "3. Kimlerle paylaşıyoruz?",
        body: "Kişisel verilerini reklam ağlarına satmayız. Yasal zorunluluk olduğunda yetkili kurumlarla paylaşabiliriz. İlan sayfasındaki iletişim adı ve telefon, ilan veren tarafından herkese açık olarak yayımlanır.",
      },
    ],
  },
  kvkk: {
    slug: "kvkk",
    title: "KVKK aydınlatma metni",
    updatedAt: "16 Aralık 2026",
    sections: [
      DRAFT_NOTE,
      {
        heading: "1. Veri sorumlusu",
        body: `6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında veri sorumlusu ${COMPANY.legalName} (adres: ${COMPANY.address}, MERSİS: ${COMPANY.mersis}).`,
      },
      {
        heading: "2. Hangi verileri, hangi amaçla işliyoruz?",
        body: "Kimlik (ad soyad, kullanıcı adı), iletişim (e-posta, telefon) ve işlem güvenliği verilerini; hesap açmak, oturumu yönetmek, onaylı e-posta adresinin .edu.tr ile bitip bitmediğini işaretlemek, yayıncı başvurularını değerlendirmek, ilan güvenliğini sağlamak, şikayetleri incelemek ve iletişim formundan gelen mesajlara yanıt vermek için işleriz. İletişim formu mesajlarını [YER TUTUCU: saklama süresi] boyunca saklarız.",
      },
      {
        heading: "3. Hukuki sebep",
        body: "Verileri, sözleşmenin kurulması ve ifası, hukuki yükümlülüğün yerine getirilmesi ve meşru menfaat sebeplerine dayanarak işleriz (KVKK madde 5/2).",
      },
      {
        heading: "4. Aktarım",
        body: "Veriler, barındırma hizmeti aldığımız Supabase'in sunucularında saklanır. Bu sunucuların yurt dışında bulunması halinde aktarım KVKK madde 9 kapsamında yapılır. [YER TUTUCU: sunucu bölgesi ve aktarım dayanağı]",
      },
      {
        heading: "5. Hakların",
        body: `KVKK madde 11 kapsamında verilerinin işlenip işlenmediğini öğrenme, düzeltilmesini ya da silinmesini isteme ve itiraz etme hakkın var. Taleplerini ${COMPANY.email} adresine ya da ${COMPANY.kep} KEP adresine iletebilirsin.`,
      },
    ],
  },
  "cerez-politikasi": {
    slug: "cerez-politikasi",
    title: "Çerez politikası",
    updatedAt: "16 Aralık 2026",
    sections: [
      DRAFT_NOTE,
      {
        heading: "1. Kullandığımız çerezler",
        body: "Yalnızca giriş yaptığında oturumunu sürdürmek için gerekli olan zorunlu çerezleri kullanırız. Reklam ya da takip çerezi kullanmayız.",
      },
      {
        heading: "2. Çerezleri yönetmek",
        body: "Çerezleri tarayıcı ayarlarından silebilir ya da engelleyebilirsin. Zorunlu çerezleri engellersen giriş yapamazsın.",
      },
    ],
  },
  "ilan-kurallari": {
    slug: "ilan-kurallari",
    title: "İlan kuralları",
    updatedAt: "16 Aralık 2026",
    sections: [
      {
        heading: "1. Kim ilan verebilir?",
        body: "Başvurusu ekibimizce incelenip onaylanan ev sahipleri, apartlar, yurtlar ve işverenler ilan verebilir.",
      },
      {
        heading: "2. Yasak olanlar",
        body: "Gerçeğe aykırı fiyat, başka bir yerin fotoğrafı, evi göstermeden kapora ya da ön ödeme isteme ve yasa dışı iş teklifi yasaktır. Bu ilanlar kaldırılır, tekrarında hesap kapatılır.",
      },
      {
        heading: "3. Öğrenciler için",
        body: "Evi görmeden ve sözleşme imzalamadan para gönderme. Şüphelendiğin ilanı ilan sayfasındaki “İlanı bildir” bağlantısıyla bize ilet. Ayrıntılı kontrol listesi Güvenlik sayfasında.",
      },
    ],
  },
};
