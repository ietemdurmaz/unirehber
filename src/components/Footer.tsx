import Link from "next/link";
import { PILOT_CITIES } from "@/data/pilotData";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-xs font-extrabold text-white">
                UR
              </span>
              <span className="text-lg font-bold tracking-tight">UniRehber</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Üniversiteye yeni geçen öğrencilerin gittiği şehirde güvenilir kiralık ev,
              yurt ve part-time iş bulmasını kolaylaştıran doğrulanmış öğrenci rehberi.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {PILOT_CITIES.map((city) => (
                <Link
                  key={city.slug}
                  href={`/kesfet?sehir=${city.slug}`}
                  className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-300 transition hover:border-indigo-500 hover:text-white"
                >
                  {city.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/kesfet" className="transition hover:text-white">
                  Tüm İlanları Keşfet
                </Link>
              </li>
              <li>
                <Link href="/barinma?tur=ev-oda" className="transition hover:text-white">
                  Kiralık Ev &amp; Ev Arkadaşı
                </Link>
              </li>
              <li>
                <Link href="/barinma?tur=yurt" className="transition hover:text-white">
                  KYK &amp; Özel Yurtlar
                </Link>
              </li>
              <li>
                <Link href="/is-ilanlari" className="transition hover:text-white">
                  Part-Time İş İlanları
                </Link>
              </li>
              <li>
                <Link href="/rehber" className="transition hover:text-white">
                  Şehir &amp; Kampüs Rehberi
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Kurumsal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/hakkimizda" className="transition hover:text-white">
                  Hakkımızda
                </Link>
              </li>
              <li>
                <Link href="/basvuru" className="transition hover:text-white">
                  Yayınlayıcı Başvurusu
                </Link>
              </li>
              <li>
                <Link href="/iletisim" className="transition hover:text-white">
                  İletişim &amp; Destek
                </Link>
              </li>
              <li>
                <Link href="/yasal/ilan-kurallari" className="transition hover:text-white">
                  İlan &amp; Güvenlik Kuralları
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Yasal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/yasal/kullanim-kosullari"
                  className="transition hover:text-white"
                >
                  Kullanım Koşulları
                </Link>
              </li>
              <li>
                <Link
                  href="/yasal/gizlilik-politikasi"
                  className="transition hover:text-white"
                >
                  Gizlilik Politikası
                </Link>
              </li>
              <li>
                <Link href="/yasal/kvkk" className="transition hover:text-white">
                  KVKK Aydınlatma Metni
                </Link>
              </li>
              <li>
                <Link
                  href="/yasal/cerez-politikasi"
                  className="transition hover:text-white"
                >
                  Çerez Politikası
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© 2026 UniRehber. Tüm hakları saklıdır.</p>
          <p>6 Pilot Şehir: Erzincan · İstanbul · Ankara · Manisa · Kocaeli · Hakkari</p>
        </div>
      </div>
    </footer>
  );
}
