import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/app/_ui/PageIntro";
import { PILOT_CITIES } from "@/data/pilotData";

export const metadata: Metadata = {
  title: "Pilot sürüm ve katkı",
  description: "UniRehber pilot sürümde. Ne anlama geldiği ve nasıl katkı verebileceğin.",
};

const WAYS = [
  {
    title: "Yayınlayıcı ol",
    body: "Yurt işletmesi, ev sahibi, işveren ya da kampüs temsilcisiysen başvur ve gerçek ilan paylaş.",
    href: "/basvuru",
    cta: "Başvuru yap",
  },
  {
    title: "Geri bildirim ver",
    body: "Karşılaştığın hataları, yeni şehir isteklerini ve önerilerini bize yaz.",
    href: "/iletisim",
    cta: "İletişime geç",
  },
  {
    title: "Hesap aç",
    body: "Öğrenci hesabıyla ilanlara deneyimini yazabilir, şüpheli ilanları bildirebilirsin.",
    href: "/kayit",
    cta: "Hesap oluştur",
  },
];

export default function KatkiPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="Bu bir pilot sürüm" />

      <div className="max-w-[65ch] space-y-4 text-lg leading-relaxed text-ink-2">
        <p>
          UniRehber, başka şehirde okuyacak öğrencilerin ev, yurt ve part-time iş bulmasını daha
          güvenli hale getirmek için geliştirdiğimiz bir deneme sürümü.
        </p>
        <p>
          <strong className="font-semibold text-ink">Sitede sahte ya da örnek ilan yok.</strong>{" "}
          Gördüğün her ilanı başvurusu onaylanan bir yayınlayıcı ekler ve ekibimiz denetler. Bu
          yüzden bazı şehirlerde henüz hiç ilan görmeyebilirsin.
        </p>
      </div>

      <section className="mt-12 border-t-2 border-ink pt-6">
        <h2 className="text-lg font-semibold text-ink">Denediğimiz 6 şehir</h2>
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

      <section className="mt-12">
        <h2 className="font-display text-4xl text-ink">Nasıl katkı verirsin?</h2>
        <ul className="mt-6 grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-3">
          {WAYS.map((way) => (
            <li key={way.title} className="flex flex-col bg-surface p-6">
              <h3 className="text-lg font-semibold text-ink">{way.title}</h3>
              <p className="mt-2 flex-1 leading-relaxed text-ink-2">{way.body}</p>
              <Link
                href={way.href}
                className="mt-4 inline-flex min-h-11 items-center self-start font-semibold text-ink underline decoration-2 hover:no-underline"
              >
                {way.cta}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
