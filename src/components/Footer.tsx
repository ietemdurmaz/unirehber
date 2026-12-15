import Link from "next/link";
import { PILOT_CITIES } from "@/data/pilotData";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-xs font-extrabold text-white">
                UR
              </span>
              <span>UniRehber</span>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              Üniversite öğrencilerinin gittiği şehirde kiralık ev, yurt ve part-time iş
              bulmasını kolaylaştıran öğrenci rehberi.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Kategoriler</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/barinma?tur=ev-oda" className="hover:text-indigo-600">
                  Kiralık Ev &amp; Ev Arkadaşı
                </Link>
              </li>
              <li>
                <Link href="/barinma?tur=yurt" className="hover:text-indigo-600">
                  KYK &amp; Özel Yurtlar
                </Link>
              </li>
              <li>
                <Link href="/is-ilanlari" className="hover:text-indigo-600">
                  Part-Time İş İlanları
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Pilot Şehirler</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {PILOT_CITIES.map((city) => (
                <Link
                  key={city.slug}
                  href={`/barinma?sehir=${city.slug}`}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                >
                  {city.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-xs text-slate-500">
          © 2026 UniRehber — Faz 1 Prototip Sürümü
        </div>
      </div>
    </footer>
  );
}
