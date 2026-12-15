import Link from "next/link";
import { PILOT_CITIES } from "@/data/pilotData";

const MODULES = [
  {
    tag: "Barınma",
    title: "Kiralık Ev & Ev Arkadaşı",
    desc: "Kampüse ulaşımı kolay eşyalı öğrenci daireleri ve güvenilir ev arkadaşı seçeneklerini tek yerden karşılaştır.",
    href: "/barinma?tur=ev-oda",
    cta: "Ev ilanlarını gör",
  },
  {
    tag: "Yurt & Apart",
    title: "KYK & Özel Yurtlar",
    desc: "Kız, erkek ve karma yurtların yemek, servis, güvenlik ve oda özelliklerini şeffaf biçimde incele.",
    href: "/barinma?tur=yurt",
    cta: "Yurtları incele",
  },
  {
    tag: "Gelir & Deneyim",
    title: "Part-Time İş Fırsatları",
    desc: "Ders programına uyumlu kafe, mağaza, özel ders ve uzaktan (remote) öğrenci dostu çalışma imkanları.",
    href: "/is-ilanlari",
    cta: "İş ilanlarına bak",
  },
  {
    tag: "Yaşam",
    title: "Şehir & Kampüs Rehberi",
    desc: "Ulaşım kartı, öğrenci bütçesi, popüler mahalleler ve kampüs içi ipuçlarıyla şehrini gelmeden tanı.",
    href: "/rehber",
    cta: "Rehberi oku",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Şehrini ve Üniversiteni Seç",
    desc: "Pilot şehirlerden kazanmış olduğun şehri seç, kampüs çevresindeki tüm seçenekleri anında gör. Oturum açmadan bile gezebilirsin.",
  },
  {
    num: "02",
    title: "Doğrulanmış İlanları Karşılaştır",
    desc: "Fiyat, kampüse mesafe ve gerçek öğrenci yorumlarıyla karar ver; beğendiklerini favori listene kaydet.",
  },
  {
    num: "03",
    title: "Güvenle İletişime Geç",
    desc: "Yalnızca yöneticiler tarafından onaylanmış yayınlayıcıların ilanlarına tek tıkla ulaş, şüpheli ilanları anında raporla.",
  },
];

const FAQS = [
  {
    q: "İlanları görmek için üye olmam gerekiyor mu?",
    a: "Hayır. Tüm kiralık ev, yurt, part-time iş ilanlarını ve şehir rehberini üye olmadan da özgürce inceleyebilirsin. Favorilere kaydetmek ve yorum yapmak için ücretsiz öğrenci hesabı oluşturman yeterli.",
  },
  {
    q: "Neden herkes doğrudan ilan ekleyemiyor?",
    a: "Sahte ve dolandırıcı ilanları önlemek için ilan yayınlama yetkisi yalnızca 'Yayınlayıcı Başvurusu' onaylanan yurt işletmeleri, ev sahipleri, işverenler ve kampüs temsilcilerine verilir.",
  },
  {
    q: "Hangi şehirlerde hizmet veriyorsunuz?",
    a: "İlk aşamada 6 pilot şehirde yayındayız: Erzincan, İstanbul, Ankara, Manisa, Kocaeli ve Hakkari. Yakında tüm Türkiye üniversite şehirleri eklenecek.",
  },
  {
    q: "Yurt veya işveren olarak nasıl ilan verebilirim?",
    a: "Üst menüdeki 'Yayınlayıcı Ol' sayfasından 1 dakikalık başvurunu gönder. Ekibimiz doğruladıktan sonra hesabın Yayınlayıcı rolüne yükseltilir.",
  },
];

export default function HomePage() {
  return (
    <div className="bg-white">
      {/* 1. Hero — Saf Tanıtım */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-white">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-indigo-200 backdrop-blur">
              6 Pilot Şehirde Yayında · Öğrenci Odaklı Platform
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
              Üniversiteye geçtiğin şehirde{" "}
              <span className="bg-gradient-to-r from-indigo-300 to-emerald-300 bg-clip-text text-transparent">
                yeni hayatına güvenle başla.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              UniRehber; yeni şehrinde kiralık ev, yurt, part-time iş ve kampüs rehberini
              doğrulanmış yayınlayıcılarla tek çatı altında toplayan öğrenci platformudur.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/kesfet"
                className="rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-indigo-50"
              >
                İlanları Keşfet
              </Link>
              <Link
                href="/rehber"
                className="rounded-2xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
              >
                Şehir Rehberini İncele
              </Link>
              <Link
                href="/basvuru"
                className="rounded-2xl border border-indigo-400/30 bg-indigo-600/20 px-6 py-3.5 text-sm font-semibold text-indigo-100 transition hover:bg-indigo-600/35"
              >
                Yayınlayıcı Ol →
              </Link>
            </div>
          </div>

          {/* Özet Metrik Bandı */}
          <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur sm:grid-cols-4">
            <div className="text-center">
              <p className="text-2xl font-extrabold text-white">6</p>
              <p className="mt-1 text-xs text-slate-300">Pilot Şehir</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold text-white">14+</p>
              <p className="mt-1 text-xs text-slate-300">Üniversite Çevresi</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold text-white">%100</p>
              <p className="mt-1 text-xs text-slate-300">Onaylı Yayınlayıcı</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold text-white">Ücretsiz</p>
              <p className="mt-1 text-xs text-slate-300">Öğrenciler İçin</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Platform Modülleri */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Tek Platform, Dört Temel İhtiyaç
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Üniversite öğrencisinin aradığı her şey düzenli ve şeffaf.
          </h2>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((mod) => (
            <Link
              key={mod.title}
              href={mod.href}
              className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
            >
              <div>
                <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {mod.tag}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{mod.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{mod.desc}</p>
              </div>
              <span className="mt-6 inline-flex items-center text-sm font-semibold text-indigo-600 group-hover:underline">
                {mod.cta} →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Nasıl Çalışır */}
      <section className="border-y border-slate-200/70 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Nasıl Çalışır?
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              3 adımda yeni şehrine yerleş.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs"
              >
                <span className="text-3xl font-black text-indigo-200">{step.num}</span>
                <h3 className="mt-3 text-lg font-bold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. 6 Pilot Şehir Vitrini */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Pilot Şehirlerimiz
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Hangi şehirde okuyacaksın?
            </h2>
          </div>
          <Link
            href="/rehber"
            className="text-sm font-semibold text-indigo-600 hover:underline"
          >
            Tüm şehir rehberlerini incele →
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PILOT_CITIES.map((city) => (
            <Link
              key={city.slug}
              href={`/kesfet?sehir=${city.slug}`}
              className="group rounded-3xl border border-slate-200/80 bg-white p-6 transition hover:border-slate-900 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600">
                  {city.name}
                </h3>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                  Plaka {city.plateCode}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{city.tagline}</p>
              <p className="mt-4 text-xs font-medium text-slate-400">
                {city.universities.slice(0, 2).join(" · ")}
                {city.universities.length > 2
                  ? ` +${city.universities.length - 2} üniversite`
                  : ""}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Güven & Doğrulama */}
      <section className="border-y border-slate-200/70 bg-slate-950 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div>
            <span className="inline-block rounded-full bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-300">
              Güvenlik Önceliğimiz
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight">
              Yol geçen hanı değil, doğrulanmış yayınlayıcı ekosistemi.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              UniRehber&apos;de rastgele hesaplar ilan paylaşamaz. Ev sahipleri, yurt
              işletmeleri ve işverenler önce Yayınlayıcı Başvurusu yapar; yönetici ekibimiz
              tarafından onaylandıktan sonra ilan yayınlayabilir.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/basvuru"
                className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                Yayınlayıcı Başvurusu Yap
              </Link>
              <Link
                href="/yasal/ilan-kurallari"
                className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
              >
                Güvenlik Kurallarını Oku
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h3 className="font-bold text-white">Yetkili Moderasyon</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Kurucu, Admin ve Yönetici hiyerarşisiyle ilanlar ve başvurular düzenli
                denetlenir.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h3 className="font-bold text-white">Tek Tıkla Şikayet</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Şüpheli gördüğün herhangi bir ilanı raporla, ekibimiz anında incelemeye
                alsın.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h3 className="font-bold text-white">Gerçek Öğrenci Yorumları</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Yurtlar ve iş yerleri hakkında diğer öğrencilerin 1–5 yıldızlı deneyimlerini
                oku.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h3 className="font-bold text-white">Gizlilik Odaklı</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                E-posta adresin gizli kalır; toplulukta yalnızca seçtiğin @kullaniciadi
                görünür.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SSS */}
      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Sıkça Sorulan Sorular
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Aklındaki soruların kısa cevapları
          </h2>
        </div>

        <div className="mt-10 space-y-4">
          {FAQS.map((item) => (
            <div
              key={item.q}
              className="rounded-2xl border border-slate-200/80 bg-white p-6"
            >
              <h3 className="text-base font-bold text-slate-900">{item.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
