import Link from "next/link";
import { LISTING_LINKS } from "@/data/nav";
import { PILOT_CITIES } from "@/data/pilotData";
import { COMPANY } from "@/data/site";

const COLUMNS = [
  { title: "İlanlar", links: LISTING_LINKS },
  {
    title: "ÜniAlo",
    links: [
      { href: "/ev-sahipleri", label: "Ev sahipleri ve apartlar" },
      { href: "/guvenlik", label: "Güvenlik ve hakkımızda" },
      { href: "/katki", label: "Pilot sürüm ve katkı" },
      { href: "/iletisim", label: "İletişim" },
    ],
  },
  {
    title: "Yasal",
    links: [
      { href: "/yasal/ilan-kurallari", label: "İlan kuralları" },
      { href: "/yasal/kullanim-kosullari", label: "Kullanım koşulları" },
      { href: "/yasal/gizlilik-politikasi", label: "Gizlilik politikası" },
      { href: "/yasal/kvkk", label: "KVKK aydınlatma metni" },
      { href: "/yasal/cerez-politikasi", label: "Çerez politikası" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-paper">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div>
            <Link href="/" className="font-display text-xl font-bold tracking-tight text-ink">
              ÜniAlo
            </Link>
            <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-ink-2">
              Kampüsüne yakın ev, oda ve ev arkadaşı ilanları. Pilot sürümdeyiz.
            </p>
            <p className="mt-5 text-sm text-ink-2">Şehirler</p>
            <ul className="mt-1 flex flex-wrap gap-x-3 text-sm" aria-label="Şehirler">
              {PILOT_CITIES.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={`/kesfet?sehir=${city.slug}`}
                    className="inline-flex min-h-8 items-center text-ink hover:underline"
                  >
                    {city.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="font-sans text-sm font-medium tracking-normal text-ink-2">{col.title}</h2>
              <ul className="mt-2">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-9 items-center text-[15px] text-ink hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-1 border-t border-line pt-5 text-sm text-ink-2 sm:flex-row sm:justify-between">
          <p>© 2026 ÜniAlo · {COMPANY.legalName}</p>
          <p>{COMPANY.email}</p>
        </div>
      </div>
    </footer>
  );
}
