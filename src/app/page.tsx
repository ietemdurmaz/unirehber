import Link from "next/link";
import { ListingCard } from "@/components/ListingCard";
import { PILOT_CITIES, SAMPLE_LISTINGS } from "@/data/pilotData";

export default function HomePage() {
  const featuredListings = SAMPLE_LISTINGS.slice(0, 6);

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-indigo-50/70 to-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <span className="inline-flex items-center rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-semibold text-indigo-700">
            6 Pilot Şehirde Yayında · Erzincan, İstanbul, Ankara, Manisa, Kocaeli, Hakkari
          </span>

          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Üniversiteye geçtiğin şehirde{" "}
            <span className="text-indigo-600">ev, yurt ve part-time iş</span> tek yerde.
          </h1>

          <p className="mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
            Kampüsüne yakın kiralık evleri, ev arkadaşı ilanlarını, yurtları ve ders
            programına uyumlu part-time iş fırsatlarını tek platformda keşfet.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/barinma"
              className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Ev &amp; Yurt İlanlarını İncele
            </Link>
            <Link
              href="/is-ilanlari"
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-indigo-300 hover:text-indigo-600"
            >
              Part-Time İşlere Bak
            </Link>
          </div>
        </div>
      </section>

      {/* Kategoriler */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-3">
          <Link
            href="/barinma?tur=ev-oda"
            className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-emerald-300 hover:shadow-md"
          >
            <span className="inline-block rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              Barınma
            </span>
            <h2 className="mt-3 text-lg font-bold text-slate-900">
              Kiralık Ev &amp; Ev Arkadaşı
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Eşyalı 1+1/2+1 öğrenci daireleri ve kampüse yakın ev arkadaşı ilanları.
            </p>
          </Link>

          <Link
            href="/barinma?tur=yurt"
            className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-amber-300 hover:shadow-md"
          >
            <span className="inline-block rounded-lg bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              Yurt &amp; Apart
            </span>
            <h2 className="mt-3 text-lg font-bold text-slate-900">KYK &amp; Özel Yurtlar</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Kız, erkek ve karma yurtlar; yemek, servis ve oda seçenekleriyle.
            </p>
          </Link>

          <Link
            href="/is-ilanlari"
            className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-md"
          >
            <span className="inline-block rounded-lg bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              Gelir &amp; Deneyim
            </span>
            <h2 className="mt-3 text-lg font-bold text-slate-900">Part-Time İşler</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Kafe, mağaza, özel ders ve uzaktan çalışabileceğin öğrenci dostu işler.
            </p>
          </Link>
        </div>
      </section>

      {/* Pilot Şehirler */}
      <section id="pilot-sehirler" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Pilot Şehirler</h2>
            <p className="mt-1 text-sm text-slate-600">
              İlk aşamada 6 şehirde başlıyoruz; şehrini seçip ilanlara hemen ulaşabilirsin.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PILOT_CITIES.map((city) => {
            const count = SAMPLE_LISTINGS.filter((l) => l.citySlug === city.slug).length;
            return (
              <Link
                key={city.slug}
                href={`/barinma?sehir=${city.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600">
                    {city.name}
                  </h3>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                    {city.plateCode} · {count} ilan
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">{city.tagline}</p>
                <p className="mt-3 text-xs font-medium text-indigo-600">
                  {city.universities[0]}
                  {city.universities.length > 1
                    ? ` +${city.universities.length - 1} üniversite`
                    : ""}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Öne Çıkan İlanlar */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Öne Çıkan İlanlar</h2>
            <p className="mt-1 text-sm text-slate-600">
              Pilot şehirlerden güncel örnek ev, yurt ve part-time iş ilanları.
            </p>
          </div>
          <Link
            href="/barinma"
            className="text-sm font-semibold text-indigo-600 hover:underline"
          >
            Tümünü Gör →
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>
    </div>
  );
}
