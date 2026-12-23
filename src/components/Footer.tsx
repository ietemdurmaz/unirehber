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
    <footer className="mt-auto border-t border-line bg-paper-2">
      <div className="shell pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pt-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Link href="/" translate="no" className="inline-flex items-center text-[17px] font-semibold tracking-[-0.04em] text-ink hover:text-ink-2 max-lg:min-h-11">
              ÜniAlo
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-2">
              Kampüsüne yakın ev, oda ve ev arkadaşı ilanları. Pilot sürümdeyiz.
            </p>
            <p className="mt-6 text-[13px] font-medium text-ink">Şehirler</p>
            <ul className="mt-1 flex flex-wrap gap-x-3 text-sm" aria-label="Şehirler">
              {PILOT_CITIES.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={`/kesfet?sehir=${city.slug}`}
                    className="inline-flex min-h-8 items-center text-ink-2 hover:text-ink max-lg:min-h-11 max-lg:min-w-11"
                  >
                    {city.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="text-[13px] font-medium tracking-normal text-ink">{col.title}</h2>
              <ul className="mt-2">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-9 items-center text-sm text-ink-2 transition-colors hover:text-ink max-lg:min-h-11"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-1 border-t border-line pt-5 text-[13px] text-ink-2 sm:flex-row sm:justify-between">
          <p>
            © 2026 <span translate="no">ÜniAlo</span> · {COMPANY.legalName}
          </p>
          <p className="font-mono text-xs leading-5">{COMPANY.email}</p>
        </div>
      </div>
    </footer>
  );
}
