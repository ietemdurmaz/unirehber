import Link from "next/link";
import { HeroMarketplaceSearch } from "@/components/HeroMarketplaceSearch";
import { PILOT_CITIES } from "@/data/pilotData";

const STEPS = [
  {
    title: "Başvuru",
    body: "Yurt işletmesi, ev sahibi, işveren ya da kampüs temsilcisi yayınlayıcı başvurusu yapar.",
  },
  {
    title: "İnceleme",
    body: "Ekibimiz başvuruyu kontrol eder. Onaylanan hesap yayınlayıcı olur.",
  },
  {
    title: "Yayın",
    body: "Yayınlayıcı ilanını ekler. Şüpheli bir ilanı detay sayfasından bize bildirebilirsin.",
  },
];

const KINDS = [
  {
    title: "Kiralık ev ve oda",
    body: "Daire, oda ve ev arkadaşı ilanları.",
    href: "/barinma?tur=ev-oda",
    cta: "Ev ve oda ilanları",
  },
  {
    title: "Yurtlar",
    body: "KYK ve özel yurtların yemek, servis ve oda bilgileri.",
    href: "/barinma?tur=yurt",
    cta: "Yurt ilanları",
  },
  {
    title: "Part-time iş",
    body: "Ders saatlerine uyan kafe, mağaza, özel ders ve uzaktan işler.",
    href: "/is-ilanlari",
    cta: "İş ilanları",
  },
];

const FAQS = [
  {
    q: "İlanlara bakmak için üye olmam gerekiyor mu?",
    a: "Hayır. Ev, yurt ve iş ilanlarını ve şehir rehberini üye olmadan görebilirsin. Favorilere eklemek ve yorum yazmak için ücretsiz öğrenci hesabı yeterli.",
  },
  {
    q: "Neden herkes ilan veremiyor?",
    a: "Sahte ve dolandırıcı ilanları önlemek için. İlan verme yetkisi yalnızca yayınlayıcı başvurusu onaylanan yurtlara, ev sahiplerine, işverenlere ve kampüs temsilcilerine açılır.",
  },
  {
    q: "Hangi şehirlerdesiniz?",
    a: "Şu an 6 pilot şehirdeyiz: Erzincan, İstanbul, Ankara, Manisa, Kocaeli ve Hakkari.",
  },
  {
    q: "Yurdum ya da işyerim için nasıl ilan veririm?",
    a: "Yayınlayıcı başvurusu formunu gönder. Ekibimiz başvurunu onayladığında hesabın yayınlayıcı olur ve ilanını kendin eklersin.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="bg-placard">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 lg:pb-14 lg:pt-14">
          <h1 className="max-w-[13ch] font-display text-[clamp(2.75rem,8.5vw,5.75rem)] text-ink">
            Kampüse yakın ev, yurt ve iş
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-snug text-ink sm:text-xl">
            İlanları yalnızca başvurusu onaylanan yayınlayıcılar verir. Bakmak için üye olman
            gerekmez.
          </p>

          <div className="mt-7">
            <HeroMarketplaceSearch />
          </div>

          <div className="mt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="text-lg font-semibold text-ink">Pilot şehirler</h2>
              <Link
                href="/rehber"
                className="flex min-h-11 items-center font-semibold text-ink underline decoration-2 hover:no-underline"
              >
                Şehir rehberini aç
              </Link>
            </div>
            <ul className="relative mt-3 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6 lg:before:absolute lg:before:left-0 lg:before:right-[calc((100%-5rem)/6-1.75rem)] lg:before:top-[21px] lg:before:h-[3px] lg:before:bg-ink">
              {PILOT_CITIES.map((city) => (
                <li key={city.slug}>
                  <Link href={`/kesfet?sehir=${city.slug}`} className="group flex flex-col items-start">
                    <span className="relative flex h-11 min-w-14 items-center justify-center rounded-sm border-2 border-ink bg-surface px-2 font-display text-2xl tabular-nums text-ink transition-colors group-hover:bg-ink group-hover:text-placard">
                      <span className="sr-only">Plaka </span>
                      {city.plateCode}
                    </span>
                    <span className="mt-2 text-lg font-semibold leading-tight text-ink group-hover:underline">
                      {city.name}
                    </span>
                    <span className="text-sm text-ink-2">
                      {city.universities.length} üniversite
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-24">
          <div>
            <h2 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] text-ink">
              Herkes ilan veremez
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-2">
              Sahte ilanı ve kapora dolandırıcılığını azaltmak için ilan verme yetkisi
              başvuruyla açılır.
            </p>
          </div>

          <ol className="border-t-2 border-ink">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3 border-b border-line py-5"
              >
                <span aria-hidden="true" className="font-display text-3xl tabular-nums text-ink">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1 leading-relaxed text-ink-2">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="flex flex-col gap-4 rounded-md border border-signal bg-signal-soft p-5 sm:flex-row sm:items-center sm:p-6 lg:col-span-2">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-7 w-7 shrink-0 text-signal"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3 2 20h20L12 3zM12 10v4M12 17.5v.01" />
            </svg>
            <p className="flex-1 leading-relaxed text-ink">
              <strong className="font-semibold">Evi ya da yurdu görmeden kapora gönderme.</strong>{" "}
              Sözleşmeden önce ön ödeme isteyen ilanı bize bildir.
            </p>
            <Link
              href="/yasal/ilan-kurallari"
              className="flex min-h-11 shrink-0 items-center font-semibold text-ink underline decoration-2 hover:no-underline"
            >
              Güvenlik kurallarını oku
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <h2 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] text-ink">
            Ne tür ilanlar var?
          </h2>
          <ul className="mt-8 border-t-2 border-ink">
            {KINDS.map((kind) => (
              <li
                key={kind.title}
                className="grid gap-3 border-b border-line py-6 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_12rem] md:items-center md:gap-8"
              >
                <h3 className="font-display text-3xl text-ink sm:text-4xl">{kind.title}</h3>
                <p className="text-lg leading-relaxed text-ink-2">{kind.body}</p>
                <Link
                  href={kind.href}
                  className="flex min-h-12 items-center justify-center rounded-sm border-2 border-ink px-5 font-semibold text-ink transition-colors hover:bg-ink hover:text-placard"
                >
                  {kind.cta}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <h2 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] text-ink">
              Sık sorulan sorular
            </h2>
            <div className="border-t-2 border-ink">
              {FAQS.map((item) => (
                <details key={item.q} className="group border-b border-line">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      className="h-5 w-5 shrink-0 transition-transform group-open:rotate-45"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                    >
                      <path d="M10 3v14M3 10h14" />
                    </svg>
                  </summary>
                  <p className="max-w-[65ch] pb-5 pr-8 leading-relaxed text-ink-2">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-placard">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] text-ink">
              Yurdun, evin ya da işyerin mi var?
            </h2>
            <p className="mt-3 text-lg leading-relaxed text-ink">
              İlan vermek için önce yayınlayıcı başvurusu yap. Onaylandığında ilanlarını kendin
              eklersin.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/basvuru"
              className="flex min-h-12 items-center rounded-sm bg-ink px-6 font-semibold text-placard transition-colors hover:bg-ink-2"
            >
              Yayınlayıcı başvurusu yap
            </Link>
            <Link
              href="/iletisim"
              className="flex min-h-12 items-center rounded-sm border-2 border-ink px-5 font-semibold text-ink transition-colors hover:bg-surface"
            >
              Bize yaz
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
