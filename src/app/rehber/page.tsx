import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/app/_ui/PageIntro";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { CITY_GUIDES } from "@/data/cityGuides";
import { PILOT_CITIES, universityLabel } from "@/data/pilotData";

export const metadata: Metadata = {
  title: "Şehir ve kampüs rehberi",
  description: "Kampüsler, öğrencilerin çok kaldığı mahalleler, ulaşım ve part-time iş bölgeleri.",
};

export default function RehberPage() {
  return (
    <>
      <PageIntro title="Şehir rehberi">
        Taşınmadan önce kampüsleri, öğrencilerin çok kaldığı mahalleleri ve ulaşımı öğren.
      </PageIntro>

      <nav aria-label="Şehirler" className="sticky top-16 z-30 border-b border-line bg-paper">
        <ul className="shell flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]">
          {CITY_GUIDES.map((guide) => (
            <li key={guide.slug} className="shrink-0">
              <a
                href={`#${guide.slug}`}
                className="inline-flex h-8 items-center rounded-md px-3 text-sm text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink"
              >
                {guide.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {CITY_GUIDES.map((guide, idx) => {
        const city = PILOT_CITIES.find((c) => c.slug === guide.slug);
        return (
          <article
            key={guide.slug}
            id={guide.slug}
            aria-labelledby={`${guide.slug}-baslik`}
            className={cn("scroll-mt-28 border-b border-line", idx % 2 === 1 && "bg-paper-2")}
          >
            <div className="shell grid gap-8 py-12 lg:grid-cols-12 lg:gap-8 lg:py-16">
              <div className="lg:col-span-5">
                <header className="flex flex-wrap items-baseline gap-3">
                  <h2 id={`${guide.slug}-baslik`} className="text-[1.75rem] leading-tight text-ink">
                    {guide.name}
                  </h2>
                  <span className="rounded border border-line-2 px-1.5 py-px font-mono text-xs text-ink-2">
                    Plaka {guide.plateCode}
                  </span>
                </header>
                <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
                  <div className="py-3">
                    <dt className="text-[13px] text-ink-2">Kampüsler</dt>
                    <dd className="mt-1 text-ink">
                      <ul className="space-y-0.5">
                        {city?.universities.map((u) => <li key={u.slug}>{universityLabel(u)}</li>)}
                      </ul>
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-[13px] text-ink-2">Aylık öğrenci bütçesi</dt>
                    <dd className="mt-1 tabular-nums text-ink">{guide.studentBudget}</dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-[13px] text-ink-2">Ulaşım kartı</dt>
                    <dd className="mt-1 text-ink">{guide.transportCard}</dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-[13px] text-ink-2">Öğrencilerin çok kaldığı yerler</dt>
                    <dd className="mt-1 text-ink">{guide.popularNeighborhoods.join(", ")}</dd>
                  </div>
                </dl>
              </div>

              <div className="space-y-8 lg:col-span-6 lg:col-start-7">
                <section>
                  <h3 className="text-base text-ink">Kampüs ve yaşam</h3>
                  <ul className="mt-3 space-y-2 leading-relaxed text-ink-2">
                    {guide.campusTips.map((tip) => (
                      <li key={tip} className="flex gap-3">
                        <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-line-strong" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h3 className="text-base text-ink">Part-time iş bölgeleri</h3>
                  <ul className="mt-3 space-y-2 leading-relaxed text-ink-2">
                    {guide.partTimeHotspots.map((spot) => (
                      <li key={spot} className="flex gap-3">
                        <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-line-strong" />
                        {spot}
                      </li>
                    ))}
                  </ul>
                </section>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/barinma?sehir=${guide.slug}`} className={buttonVariants()}>
                    {guide.name} ev ilanları
                  </Link>
                  <Link href={`/is-ilanlari?sehir=${guide.slug}`} className={buttonVariants({ variant: "outline" })}>
                    {guide.name} part-time işler
                  </Link>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </>
  );
}
