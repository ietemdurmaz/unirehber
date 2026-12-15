import Link from "next/link";
import { HeroSearch } from "@/components/HeroSearch";
import { ListingCard } from "@/components/ListingCard";
import { PILOT_CITIES, SAMPLE_LISTINGS } from "@/data/pilotData";

export default function HomePage() {
  const featuredListings = SAMPLE_LISTINGS.slice(0, 6);

  return (
    <div className="bg-white">
      {/* Sade & Ferah Hero */}
      <section className="border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Üniversite Öğrenci Platformu
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Yeni şehrinde ev, yurt ve part-time iş bulmanın en sade yolu.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-500">
            Kampüsüne yakın barınma seçeneklerini ve ders programına uyumlu iş ilanlarını
            tek yerden keşfet.
          </p>

          <HeroSearch />

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {PILOT_CITIES.map((city) => (
              <Link
                key={city.slug}
                href={`/barinma?sehir=${city.slug}`}
                className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-900 hover:text-slate-900"
              >
                {city.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Öne Çıkan İlanlar */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Güncel İlanlar
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              6 pilot şehirden seçilmiş barınma ve part-time fırsatları.
            </p>
          </div>
          <Link
            href="/barinma"
            className="text-sm font-semibold text-slate-900 hover:underline"
          >
            Tümünü gör →
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>

      {/* Sade 3'lü Bilgi Bandı */}
      <section className="border-t border-slate-100 bg-slate-50/70">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-14 sm:grid-cols-3 sm:px-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Kiralık Ev &amp; Oda</h3>
            <p className="mt-1.5 text-sm text-slate-500">
              Eşyalı öğrenci daireleri ve güvenilir ev arkadaşı ilanları.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">KYK &amp; Özel Yurtlar</h3>
            <p className="mt-1.5 text-sm text-slate-500">
              Kampüse ulaşım, yemek ve oda özellikleriyle karşılaştır.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Part-Time İşler</h3>
            <p className="mt-1.5 text-sm text-slate-500">
              Esnek vardiyalı kafe, mağaza, özel ders ve uzaktan işler.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
