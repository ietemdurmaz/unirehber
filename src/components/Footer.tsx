import Link from "next/link";
import { PILOT_CITIES } from "@/data/pilotData";

const COLUMNS = [
  {
    title: "İlanlar",
    links: [
      { href: "/kesfet", label: "Tüm ilanlar" },
      { href: "/barinma?tur=ev-oda", label: "Kiralık ev ve oda" },
      { href: "/barinma?tur=yurt", label: "KYK ve özel yurtlar" },
      { href: "/is-ilanlari", label: "Part-time işler" },
      { href: "/rehber", label: "Şehir rehberi" },
    ],
  },
  {
    title: "UniRehber",
    links: [
      { href: "/hakkimizda", label: "Hakkımızda" },
      { href: "/basvuru", label: "Yayınlayıcı başvurusu" },
      { href: "/katki", label: "Pilot sürüm ve katkı" },
      { href: "/iletisim", label: "İletişim ve destek" },
    ],
  },
  {
    title: "Yasal",
    links: [
      { href: "/yasal/ilan-kurallari", label: "İlan ve güvenlik kuralları" },
      { href: "/yasal/kullanim-kosullari", label: "Kullanım koşulları" },
      { href: "/yasal/gizlilik-politikasi", label: "Gizlilik politikası" },
      { href: "/yasal/kvkk", label: "KVKK aydınlatma metni" },
      { href: "/yasal/cerez-politikasi", label: "Çerez politikası" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="on-ink mt-auto bg-ink text-on-ink">
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))]">
          <div>
            <Link
              href="/"
              className="inline-block rounded-sm bg-placard px-2.5 py-1 font-display text-[26px] text-ink"
            >
              UniRehber
            </Link>
            <p className="mt-4 max-w-xs leading-relaxed">
              Başka şehirde okuyacak öğrenciler için ev, yurt ve part-time iş ilanları.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Pilot şehirler">
              {PILOT_CITIES.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={`/kesfet?sehir=${city.slug}`}
                    className="flex min-h-11 items-center rounded-sm border border-ink-2 px-2.5 text-sm hover:border-placard hover:text-placard"
                  >
                    {city.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="font-semibold text-surface">{col.title}</h2>
              <ul className="mt-3">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex min-h-11 items-center hover:text-placard hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <p className="mt-12 border-t border-ink-2 pt-6 text-sm">© 2026 UniRehber</p>
      </div>
    </footer>
  );
}
