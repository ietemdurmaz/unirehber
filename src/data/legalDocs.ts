export interface LegalDoc {
  slug: string;
  title: string;
  updatedAt: string;
  sections: { heading: string; body: string }[];
}

export const LEGAL_DOCS: Record<string, LegalDoc> = {
  "kullanim-kosullari": {
    slug: "kullanim-kosullari",
    title: "Kullanım koşulları",
    updatedAt: "15 Aralık 2026",
    sections: [
      {
        heading: "1. Platformun Kapsamı",
        body: "UniRehber, üniversite öğrencileri ile doğrulanmış barınma sağlayıcıları ve işverenleri bir araya getiren bir bilgi ve ilan platformudur. UniRehber, taraflar arasındaki kira veya iş sözleşmelerinin doğrudan tarafı değildir.",
      },
      {
        heading: "2. Hesap ve @kullaniciadi Kuralları",
        body: "Kullanıcılar kayıt sırasında doğru bilgi vermekle ve topluluk kurallarına uygun bir @kullaniciadi seçmekle yükümlüdür. Hakaret, taklit veya yanıltıcı kullanıcı adları yönetim tarafından askıya alınabilir.",
      },
      {
        heading: "3. Yayınlayıcı Sorumluluğu",
        body: "Yalnızca Yayınlayıcı Başvurusu onaylanan hesaplar ilan paylaşabilir. İlan içeriğinin, fiyat bilgisinin ve iletişim bilgilerinin doğruluğundan ilanı yayınlayan kişi veya kurum sorumludur.",
      },
    ],
  },
  "gizlilik-politikasi": {
    slug: "gizlilik-politikasi",
    title: "Gizlilik politikası",
    updatedAt: "15 Aralık 2026",
    sections: [
      {
        heading: "1. Toplanan Veriler",
        body: "Kayıt sırasında ad soyad, @kullaniciadi, şehir tercihi ve e-posta adresiniz alınır. E-posta adresiniz diğer kullanıcılara gösterilmez; yalnızca hesap güvenliği ve oturum doğrulaması için kullanılır.",
      },
      {
        heading: "2. Veri Güvenliği",
        body: "Tüm kullanıcı oturumları ve veritabanı kayıtları Supabase altyapısı üzerinde satır düzeyi güvenlik (RLS) kurallarıyla korunur.",
      },
      {
        heading: "3. Üçüncü Taraflarla Paylaşım",
        body: "Kişisel verileriniz yasal zorunluluklar dışında üçüncü şahıs veya reklam ağlarıyla satılmaz veya paylaşılmaz.",
      },
    ],
  },
  kvkk: {
    slug: "kvkk",
    title: "KVKK aydınlatma metni",
    updatedAt: "15 Aralık 2026",
    sections: [
      {
        heading: "1. Veri Sorumlusu",
        body: "6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) uyarınca kişisel verileriniz, UniRehber platform hizmetlerinin sunulması amacıyla işlenmektedir.",
      },
      {
        heading: "2. İşleme Amaçları",
        body: "Üyelik oluşturma, oturum yönetimi, Yayınlayıcı Başvurularının değerlendirilmesi, ilan güvenliği ve şikayet süreçlerinin yürütülmesi.",
      },
      {
        heading: "3. İlgili Kişinin Hakları (Madde 11)",
        body: "KVKK'nın 11. maddesi kapsamında verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini talep etme hakkına sahipsiniz. Taleplerinizi destek@unirehber.app adresine iletebilirsiniz.",
      },
    ],
  },
  "cerez-politikasi": {
    slug: "cerez-politikasi",
    title: "Çerez politikası",
    updatedAt: "15 Aralık 2026",
    sections: [
      {
        heading: "1. Zorunlu Oturum Çerezleri",
        body: "UniRehber, hesabınıza giriş yaptığınızda oturumunuzu güvenli şekilde sürdürmek için yalnızca zorunlu kimlik doğrulama çerezlerini (Supabase Auth) kullanır.",
      },
      {
        heading: "2. Çerez Yönetimi",
        body: "Tarayıcı ayarlarınızdan çerezleri dilediğiniz zaman silebilir veya engelleyebilirsiniz; ancak zorunlu çerezlerin kapatılması oturum açma işlevini etkileyebilir.",
      },
    ],
  },
  "ilan-kurallari": {
    slug: "ilan-kurallari",
    title: "İlan ve güvenlik kuralları",
    updatedAt: "15 Aralık 2026",
    sections: [
      {
        heading: "1. Doğrulanmış Yayınlayıcı Şartı",
        body: "Platformda ilan paylaşabilmek için Yayınlayıcı Başvurusu yapılması ve yönetici onayından geçilmesi zorunludur.",
      },
      {
        heading: "2. Yasaklı İçerikler",
        body: "Gerçeğe aykırı fiyat, başkasına ait mülk/yurt görselleri, ön ödeme/kapora tuzağı içeren ilanlar ve yasa dışı iş teklifleri kesinlikle yasaktır; tespit edildiğinde hesap kalıcı olarak kapatılır.",
      },
      {
        heading: "3. Öğrenciler İçin Güvenlik Tavsiyeleri",
        body: "Evi veya yurdu bizzat görmeden ve resmi sözleşme yapmadan kesinlikle kapora veya ön ödeme göndermeyin. Şüpheli bulduğunuz her ilanı detay sayfasındaki 'Şikayet Et' butonuyla bize bildirin.",
      },
    ],
  },
};
