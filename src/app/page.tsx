import Image from "next/image";
import Link from "next/link";
import { HeroMarketplaceSearch } from "@/components/HeroMarketplaceSearch";
import { PILOT_CITIES } from "@/data/pilotData";

const MODULES = [
  {
    tag: "Konaklama",
    title: "Kiralık Ev & Ev Arkadaşı",
    desc: "Kampüse ulaşımı kolay, eşyalı 1+1/2+1 öğrenci daireleri ve güvenilir ev arkadaşı seçenekleri.",
    image: "/images/cat-apartment.jpg",
    href: "/barinma?tur=ev-oda",
    cta: "Ev ilanlarını incele",
  },
  {
    tag: "Yurt & Apart",
    title: "KYK & Özel Yurtlar",
    desc: "Kız, erkek ve karma yurtların yemek, servis, güvenlik ve oda özelliklerini şeffafça karşılaştır.",
    image: "/images/cat-dorm.jpg",
    href: "/barinma?tur=yurt",
    cta: "Yurtları incele",
  },
  {
    tag: "Part-Time",
    title: "Yarı Zamanlı Öğrenci İşleri",
    desc: "Ders programına uyumlu kafe, mağaza, özel ders ve uzaktan (remote) esnek çalışma fırsatları.",
    image: "/images/cat-parttime.jpg",
    href: "/is-ilanlari",
    cta: "İş ilanlarına bak",
  },
];

const FAQS = [
  {
    q: "İlanları görmek için üye olmam gerekiyor mu?",
    a: "Hayır. Tüm kiralık ev, yurt, part-time iş ilanlarını ve şehir rehberini üye olmadan da özgürce inceleyebilirsin. Favorilere kaydetmek ve yorum yapmak için ücretsiz öğrenci hesabı açman yeterli.",
  },
  {
    q: "Neden herkes doğrudan ilan ekleyemiyor?",
    a: "Sahte ve dolandırıcı ilanları önlemek için ilan yayınlama yetkisi yalnızca 'Yayınlayıcı Başvurusu' onaylanan yurt işletmeleri, ev sahipleri, işverenler ve kampüs temsilcilerine verilir.",
  },
  {
    q: "Hangi şehirlerde hizmet veriyorsunuz?",
    a: "İlk aşamada 6 pilot şehirde yayındayız: Erzincan, İstanbul, Ankara, Manisa, Kocaeli ve Hakkari. Yakında tüm üniversite şehirleri eklenecek.",
  },
  {
    q: "Yurt veya işveren olarak nasıl ilan verebilirim?",
    a: "Üst menüdeki 'Yayınlayıcı Ol' sayfasından 1 dakikalık başvurunu gönder. Ekibimiz doğruladıktan sonra hesabın Yayınlayıcı rolüne yükseltilir.",
  },
];

export default function HomePage() {
  return (
    <div className="bg-[#F8FAFC] text-slate-900">
      {/* 1. Konsept A Split Hero */}
      <section className="border-b border-slate-200/80 bg-gradient-to-b from-white via-white to-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-20 lg:pt-14">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Sol: Başlık + Sekmeli Arama Kartı */}
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-xs font-bold tracking-wide text-blue-700">
                TÜRKİYE&apos;NİN ÖĞRENCİ PLATFORMU · 6 PİLOT ŞEHİR
              </span>

              <h1 className="mt-5 text-3xl font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl">
                Üniversite Hayatını Kolaylaştır:{" "}
                <span className="text-blue-600">Ev, Yurt ve İş</span> Tek Adreste
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
                Pilot şehirlerde onaylı öğrenci evleri, özel yurtlar, yarı zamanlı iş
                fırsatları ve kampüs rehberini oturum açmadan bile güvenle keşfet.
              </p>

              <HeroMarketplaceSearch />
            </div>

            {/* Sağ: Çift Fotoğraflı Modern Vitrin */}
            <div className="lg:col-span-5">
              <div className="relative grid grid-cols-2 gap-3 rounded-3xl border border-slate-200/80 bg-white p-3 shadow-xl shadow-slate-900/5">
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-slate-100">
                  <Image
                    src="/images/cat-apartment.jpg"
                    alt="Onaylı öğrenci evi"
                    fill
                    priority
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                  <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-white/95 p-2.5 shadow-sm backdrop-blur">
                    <p className="text-[11px] font-bold text-slate-900">
                      Onaylı Ev &amp; Yurtlar
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Kampüse yakın doğrulanmış ilanlar
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="relative flex-1 overflow-hidden rounded-2xl bg-slate-100">
                    <Image
                      src="/images/cat-parttime.jpg"
                      alt="Part-time öğrenci işleri"
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                    <div className="absolute right-2.5 top-2.5 rounded-lg bg-white/95 px-2.5 py-1 text-[10px] font-bold text-blue-700 shadow-xs">
                      Esnek Vardiya
                    </div>
                  </div>
                  <div className="relative flex-1 overflow-hidden rounded-2xl bg-slate-100">
                    <Image
                      src="/images/cat-dorm.jpg"
                      alt="Modern öğrenci yurdu"
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Güven & İstatistik Bandı (Konsept A) */}
          <div className="mt-12 grid grid-cols-2 divide-y divide-slate-100 rounded-2xl border border-slate-200/90 bg-white shadow-sm sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="p-5">
              <p className="text-2xl font-extrabold text-slate-900">6 Şehir</p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                Pilot Üniversite Ağı
              </p>
            </div>
            <div className="p-5">
              <p className="text-2xl font-extrabold text-slate-900">Pilot / Beta</p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                Sıfır Sahte Veri İlkesi
              </p>
            </div>
            <div className="p-5">
              <p className="text-2xl font-extrabold text-blue-600">%100 Onaylı</p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                Yayınlayıcı Doğrulaması
              </p>
            </div>
            <div className="p-5">
              <p className="text-2xl font-extrabold text-slate-900">Ücretsiz</p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                Tüm Öğrenciler İçin
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Platform Kategorileri (Tanıtım) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Platform Modülleri
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Üniversite hayatın için ihtiyacın olan her şey
            </h2>
          </div>
          <Link
            href="/kesfet"
            className="text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline"
          >
            Tüm İlanları Keşfet →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {MODULES.map((mod) => (
            <Link
              key={mod.title}
              href={mod.href}
              className="group overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] bg-slate-100">
                <Image
                  src={mod.image}
                  alt={mod.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute left-3 top-3 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-bold text-blue-700 shadow-xs">
                  {mod.tag}
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600">
                  {mod.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {mod.desc}
                </p>
                <span className="mt-4 inline-block text-sm font-bold text-blue-600">
                  {mod.cta} →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. 6 Pilot Şehir */}
      <section className="border-y border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Pilot Şehirler
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                6 şehirde aktif öğrenci ağı
              </h2>
            </div>
            <Link
              href="/rehber"
              className="text-sm font-bold text-blue-600 hover:underline"
            >
              Şehir &amp; Kampüs Rehberi →
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PILOT_CITIES.map((city) => (
              <Link
                key={city.slug}
                href={`/kesfet?sehir=${city.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-[#F8FAFC] p-5 transition hover:border-blue-300 hover:bg-white hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600">
                      {city.name}
                    </h3>
                    <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600">
                      {city.plateCode}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{city.tagline}</p>
                </div>
                <p className="mt-4 text-xs font-semibold text-blue-600">
                  {city.universities[0]}
                  {city.universities.length > 1
                    ? ` +${city.universities.length - 1} üniversite`
                    : ""}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Yayınlayıcı & Güvenlik Çağrısı */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-600 to-blue-700 p-8 text-white shadow-lg sm:p-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Yurt, öğrenci evi veya part-time iş ilanı mı yayınlamak istiyorsun?
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
              Öğrencilerin güvenliği için ilanlar yalnızca başvurusu onaylanan Yayınlayıcılar
              tarafından eklenir. 1 dakikalık başvurunu gönder, hesabın onaylandığında
              ilanlarını doğrudan yayınla.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Link
              href="/basvuru"
              className="rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-700 shadow-sm transition hover:bg-blue-50"
            >
              Yayınlayıcı Başvurusu Yap
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Sıkça Sorulan Sorular */}
      <section className="border-t border-slate-200/80 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Sıkça Sorulan Sorular
          </h2>
          <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-900 sm:text-base">
                  <span>{item.q}</span>
                  <span className="text-lg font-normal text-blue-600 transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2.5 pr-8 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
