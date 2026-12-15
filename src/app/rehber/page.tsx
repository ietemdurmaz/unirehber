import Link from "next/link";
import { CITY_GUIDES } from "@/data/cityGuides";

export default function RehberPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
          Şehir &amp; Kampüs Rehberi
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
          6 Pilot Şehirde Öğrenci Yaşamı
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Üniversiteye yeni geçeceğin şehrin ortalama aylık bütçesini, ulaşım kartını,
          öğrenci mahallelerini ve part-time iş odaklarını gitmeden önce öğren.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {CITY_GUIDES.map((guide) => (
          <article
            key={guide.slug}
            className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-slate-900">{guide.name}</h2>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                  Plaka {guide.plateCode}
                </span>
              </div>

              <div className="mt-4 grid gap-3 rounded-2xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="block text-slate-400">Ortalama Öğrenci Bütçesi</span>
                  <strong className="mt-0.5 block text-sm text-slate-900">
                    {guide.studentBudget}
                  </strong>
                </div>
                <div>
                  <span className="block text-slate-400">Ulaşım Kartı</span>
                  <strong className="mt-0.5 block text-sm text-slate-900">
                    {guide.transportCard}
                  </strong>
                </div>
              </div>

              <div className="mt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Popüler Öğrenci Bölgeleri
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {guide.popularNeighborhoods.map((n) => (
                    <span
                      key={n}
                      className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700"
                    >
                      {n}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Kampüs &amp; Yaşam İpuçları
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                  {guide.campusTips.map((tip) => (
                    <li key={tip}>• {tip}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Part-Time İş Odakları
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  {guide.partTimeHotspots.join(" · ")}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
              <Link
                href={`/kesfet?sehir=${guide.slug}`}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                {guide.name} İlanlarını Gör →
              </Link>
              <Link
                href={`/is-ilanlari?sehir=${guide.slug}`}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Part-Time İşler
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
