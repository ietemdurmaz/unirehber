import Link from "next/link";
import { PILOT_CITIES } from "@/data/pilotData";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white text-slate-600">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
              </span>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                UniRehber
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
              Üniversiteye yeni geçen öğrencilerin gittiği şehirde güvenilir kiralık ev,
              yurt ve part-time iş bulmasını kolaylaştıran doğrulanmış öğrenci platformu.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {PILOT_CITIES.map((city) => (
                <Link
                  key={city.slug}
                  href={`/kesfet?sehir=${city.slug}`}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-blue-300 hover:text-blue-700"
                >
                  {city.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/kesfet" className="hover:text-blue-600">
                  Tüm İlanları Keşfet
                </Link>
              </li>
              <li>
                <Link href="/barinma?tur=ev-oda" className="hover:text-blue-600">
                  Kiralık Ev &amp; Oda
                </Link>
              </li>
              <li>
                <Link href="/barinma?tur=yurt" className="hover:text-blue-600">
                  KYK &amp; Özel Yurtlar
                </Link>
              </li>
              <li>
                <Link href="/is-ilanlari" className="hover:text-blue-600">
                  Part-Time İşler
                </Link>
              </li>
              <li>
                <Link href="/rehber" className="hover:text-blue-600">
                  Şehir Rehberi
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Kurumsal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/hakkimizda" className="hover:text-blue-600">
                  Hakkımızda
                </Link>
              </li>
              <li>
                <Link href="/basvuru" className="hover:text-blue-600">
                  Yayınlayıcı Başvurusu
                </Link>
              </li>
              <li>
                <Link href="/iletisim" className="hover:text-blue-600">
                  İletişim &amp; Destek
                </Link>
              </li>
              <li>
                <Link href="/yasal/ilan-kurallari" className="hover:text-blue-600">
                  İlan &amp; Güvenlik Kuralları
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Yasal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/yasal/kullanim-kosullari" className="hover:text-blue-600">
                  Kullanım Koşulları
                </Link>
              </li>
              <li>
                <Link href="/yasal/gizlilik-politikasi" className="hover:text-blue-600">
                  Gizlilik Politikası
                </Link>
              </li>
              <li>
                <Link href="/yasal/kvkk" className="hover:text-blue-600">
                  KVKK Aydınlatma Metni
                </Link>
              </li>
              <li>
                <Link href="/yasal/cerez-politikasi" className="hover:text-blue-600">
                  Çerez Politikası
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 UniRehber. Tüm hakları saklıdır.</p>
          <p>6 Pilot Şehir: Erzincan · İstanbul · Ankara · Manisa · Kocaeli · Hakkari</p>
        </div>
      </div>
    </footer>
  );
}
