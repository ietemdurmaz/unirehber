import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/app/_ui/PageIntro";
import { PILOT_CITIES } from "@/data/pilotData";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description:
    "UniRehber, başka şehirde okuyacak öğrencilerin ev, yurt ve part-time iş aramasını tek yerde toplar.",
};

export default function HakkimizdaPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="Yeni şehre taşınan öğrenci için" />

      <div className="max-w-[65ch] space-y-4 text-lg leading-relaxed text-ink-2">
        <p>
          Üniversiteyi kazanıp başka bir şehre taşınan öğrencinin ilk üç sorusu genelde aynı:
          nerede kalacağım, nasıl para kazanacağım, şehir nasıl bir yer? UniRehber{" "}
          <strong className="font-semibold text-ink">barınma</strong>,{" "}
          <strong className="font-semibold text-ink">part-time iş</strong> ve{" "}
          <strong className="font-semibold text-ink">şehir rehberini</strong> tek yerde toplar.
        </p>
        <p>
          Klasik ilan sitelerindeki sahte ilan riskini azaltmak için yayınlayıcı başvurusu ve 5
          seviyeli bir moderasyon düzeniyle çalışıyoruz. Öğrenciler ilanları ücretsiz inceler,
          yorumları okur ve ilan sahibiyle iletişime geçer.
        </p>
      </div>

      <section className="mt-12 border-t-2 border-ink pt-6">
        <h2 className="text-lg font-semibold text-ink">Pilot şehirler</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {PILOT_CITIES.map((city) => (
            <li key={city.slug}>
              <Link
                href={`/kesfet?sehir=${city.slug}`}
                className="flex min-h-11 items-center gap-2 rounded-sm border border-line-strong bg-surface px-3 font-medium text-ink transition-colors hover:border-ink"
              >
                <span className="font-display text-xl tabular-nums">{city.plateCode}</span>
                {city.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
