import Link from "next/link";
import { PILOT_CITIES } from "@/data/pilotData";

export default function HakkimizdaPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xs sm:p-10">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
          Hakkımızda
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
          Üniversiteye yeni geçen her öğrencinin güvenli başlangıç noktası.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
          UniRehber, üniversiteyi kazanıp farklı bir şehre taşınan öğrencilerin en çok
          zorlandığı üç temel ihtiyacı — <strong>barınma (ev/oda &amp; yurt)</strong>,{" "}
          <strong>part-time iş</strong> ve <strong>şehir rehberini</strong> — tek bir
          güvenilir platformda toplamak amacıyla kuruldu.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
          Klasik ilan sitelerindeki karmaşa ve sahte ilan riskini azaltmak için{" "}
          <strong>Yayınlayıcı Başvurusu</strong> ve 5 seviyeli moderasyon hiyerarşisiyle
          çalışıyoruz. Öğrenciler hiçbir ücret ödemeden tüm ilanları inceleyebilir, yorumları
          okuyabilir ve güvenle iletişime geçebilir.
        </p>

        <div className="mt-8 rounded-2xl bg-slate-50 p-6">
          <h2 className="text-sm font-bold text-slate-900">6 Pilot Şehrimiz</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {PILOT_CITIES.map((city) => (
              <Link
                key={city.slug}
                href={`/kesfet?sehir=${city.slug}`}
                className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-400"
              >
                {city.name} ({city.plateCode})
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
