import Link from "next/link";
import { notFound } from "next/navigation";

interface LegalDoc {
  slug: string;
  title: string;
  updatedAt: string;
  sections: { heading: string; body: string }[];
}

const LEGAL_DOCS: Record<string, LegalDoc> = {
  "kullanim-kosullari": {
    slug: "kullanim-kosullari",
    title: "Kullanım Koşulları",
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
    title: "Gizlilik Politikası",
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
    title: "KVKK Aydınlatma Metni",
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
    title: "Çerez Politikası",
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
    title: "İlan & Güvenlik Kuralları",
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

export function generateStaticParams() {
  return Object.keys(LEGAL_DOCS).map((slug) => ({ slug }));
}

export default async function YasalSayfa({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = LEGAL_DOCS[slug];

  if (!doc) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xs sm:p-10">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
          Yasal Bilgilendirme · Son Güncelleme: {doc.updatedAt}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
          {doc.title}
        </h1>

        <div className="mt-8 space-y-6">
          {doc.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-base font-bold text-slate-900">{section.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3 border-t border-slate-100 pt-6 text-xs font-semibold text-slate-500">
          {Object.values(LEGAL_DOCS).map((item) => (
            <Link
              key={item.slug}
              href={`/yasal/${item.slug}`}
              className={`rounded-full px-3 py-1.5 transition ${
                item.slug === doc.slug
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {item.title}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
