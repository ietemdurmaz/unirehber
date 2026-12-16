import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/app/_ui/PageIntro";
import { buttonVariants } from "@/components/ui/button";
import { CITY_GUIDES } from "@/data/cityGuides";
import { PILOT_CITIES, universityLabel } from "@/data/pilotData";

export const metadata: Metadata = {
  title: "Şehir ve kampüs rehberi",
  description: "Kampüsler, öğrencilerin çok kaldığı mahalleler, ulaşım ve part-time iş bölgeleri.",
};

export default function RehberPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="Şehir rehberi">
        Taşınmadan önce kampüsleri, öğrencilerin çok kaldığı mahalleleri ve ulaşımı öğren.
      </PageIntro>

      <nav aria-label="Şehirler" className="mb-12 border-y border-line py-3">
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {CITY_GUIDES.map((guide) => (
            <li key={guide.slug}>
              <a href={`#${guide.slug}`} className="inline-flex min-h-10 items-center text-[15px] text-ink hover:underline">
                {guide.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-16">
        {CITY_GUIDES.map((guide) => {
          const city = PILOT_CITIES.find((c) => c.slug === guide.slug);
          return (
            <article key={guide.slug} id={guide.slug} className="scroll-mt-24 border-t border-ink pt-6">
              <header className="flex flex-wrap items-baseline gap-3">
                <h2 className="text-3xl font-bold text-ink">{guide.name}</h2>
                <span className="text-sm tabular-nums text-ink-2">Plaka {guide.plateCode}</span>
              </header>

              <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
                <dl className="grid content-start gap-y-4 text-[15px]">
                  <div className="border-b border-line pb-3">
                    <dt className="text-sm text-ink-2">Kampüsler</dt>
                    <dd className="mt-1 text-ink">
                      <ul>
                        {city?.universities.map((u) => <li key={u.slug}>{universityLabel(u)}</li>)}
                      </ul>
                    </dd>
                  </div>
                  <div className="border-b border-line pb-3">
                    <dt className="text-sm text-ink-2">Aylık öğrenci bütçesi</dt>
                    <dd className="mt-1 tabular-nums text-ink">{guide.studentBudget}</dd>
                  </div>
                  <div className="border-b border-line pb-3">
                    <dt className="text-sm text-ink-2">Ulaşım kartı</dt>
                    <dd className="mt-1 text-ink">{guide.transportCard}</dd>
                  </div>
                  <div className="border-b border-line pb-3">
                    <dt className="text-sm text-ink-2">Öğrencilerin çok kaldığı yerler</dt>
                    <dd className="mt-1 text-ink">{guide.popularNeighborhoods.join(", ")}</dd>
                  </div>
                </dl>

                <div className="space-y-6">
                  <section>
                    <h3 className="text-lg font-semibold text-ink">Kampüs ve yaşam</h3>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed text-ink-2 marker:text-line-strong">
                      {guide.campusTips.map((tip) => (
                        <li key={tip}>{tip}</li>
                      ))}
                    </ul>
                  </section>
                  <section>
                    <h3 className="text-lg font-semibold text-ink">Part-time iş bölgeleri</h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed text-ink-2 marker:text-line-strong">
                      {guide.partTimeHotspots.map((spot) => (
                        <li key={spot}>{spot}</li>
                      ))}
                    </ul>
                  </section>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Link href={`/barinma?sehir=${guide.slug}`} className={buttonVariants({ variant: "outline" })}>
                      {guide.name} ev ilanları
                    </Link>
                    <Link href={`/is-ilanlari?sehir=${guide.slug}`} className={buttonVariants({ variant: "ghost" })}>
                      {guide.name} part-time işler
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
