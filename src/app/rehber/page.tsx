import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/app/_ui/PageIntro";
import { CITY_GUIDES } from "@/data/cityGuides";

export const metadata: Metadata = {
  title: "Şehir ve kampüs rehberi",
  description:
    "6 pilot şehirde öğrenci bütçesi, ulaşım kartı, öğrenci mahalleleri ve part-time iş bölgeleri.",
};

export default function RehberPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="Şehir rehberi">
        Gideceğin şehrin aylık öğrenci bütçesini, ulaşım kartını, öğrenci mahallelerini ve
        part-time iş bölgelerini taşınmadan önce öğren.
      </PageIntro>

      <nav aria-label="Şehirler" className="mb-10">
        <ul className="flex flex-wrap gap-2">
          {CITY_GUIDES.map((guide) => (
            <li key={guide.slug}>
              <a
                href={`#${guide.slug}`}
                className="flex min-h-11 items-center gap-2 rounded-sm border border-line-strong bg-surface px-3 font-medium text-ink transition-colors hover:border-ink"
              >
                <span className="font-display text-xl tabular-nums">{guide.plateCode}</span>
                {guide.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-16">
        {CITY_GUIDES.map((guide) => (
          <article
            key={guide.slug}
            id={guide.slug}
            className="scroll-mt-24 border-t-2 border-ink pt-6"
          >
            <header className="flex flex-wrap items-center gap-3">
              <span className="flex h-11 min-w-14 items-center justify-center rounded-sm border-2 border-ink px-2 font-display text-2xl tabular-nums text-ink">
                <span className="sr-only">Plaka </span>
                {guide.plateCode}
              </span>
              <h2 className="font-display text-4xl text-ink">{guide.name}</h2>
            </header>

            <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <dl className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <div className="rounded-sm bg-placard-soft p-4">
                  <dt className="text-sm text-ink-2">Aylık öğrenci bütçesi, tahmini</dt>
                  <dd className="mt-1 font-display text-2xl tabular-nums text-ink">
                    {guide.studentBudget}
                  </dd>
                </div>
                <div className="rounded-sm bg-surface p-4">
                  <dt className="text-sm text-ink-2">Ulaşım kartı</dt>
                  <dd className="mt-1 text-lg font-semibold text-ink">{guide.transportCard}</dd>
                </div>
              </dl>

              <div className="space-y-6">
                <section>
                  <h3 className="font-semibold text-ink">Öğrencilerin çok kaldığı bölgeler</h3>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {guide.popularNeighborhoods.map((n) => (
                      <li
                        key={n}
                        className="rounded-sm border border-line px-2.5 py-1 text-sm text-ink"
                      >
                        {n}
                      </li>
                    ))}
                  </ul>
                </section>

                <section>
                  <h3 className="font-semibold text-ink">Kampüs ve yaşam ipuçları</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed text-ink-2 marker:text-ink-3">
                    {guide.campusTips.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </section>

                <section>
                  <h3 className="font-semibold text-ink">Part-time iş bölgeleri</h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed text-ink-2 marker:text-ink-3">
                    {guide.partTimeHotspots.map((spot) => (
                      <li key={spot}>{spot}</li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-5">
              <Link
                href={`/kesfet?sehir=${guide.slug}`}
                className="flex min-h-12 items-center rounded-sm bg-ink px-5 font-semibold text-placard transition-colors hover:bg-ink-2"
              >
                {guide.name} ilanları
              </Link>
              <Link
                href={`/is-ilanlari?sehir=${guide.slug}`}
                className="flex min-h-12 items-center rounded-sm border-2 border-ink px-5 font-semibold text-ink transition-colors hover:bg-placard"
              >
                {guide.name} part-time işleri
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
