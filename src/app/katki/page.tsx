import Link from "next/link";
import { PILOT_CITIES } from "@/data/pilotData";

export default function KatkiPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-10">
        <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          Pilot / Deneme Sürümü Bilgilendirmesi
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          Proje Hakkında &amp; Nasıl Katkı Sağlayabilirsin?
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
          Bu platform, üniversiteyi yeni kazanan veya farklı bir şehre taşınan öğrencilerin
          barınma (kiralık ev/oda, yurt) ve part-time iş bulma süreçlerini güvenli ve şeffaf
          hale getirmek amacıyla geliştirilen bir <strong>pilot (deneme) sürümüdür</strong>.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Platformda <strong>hiçbir sahte veya temsili ilan verisi kullanılmamaktadır</strong>.
          Görüntülenen tüm ilanlar yalnızca başvurusu onaylanan gerçek yayınlayıcılar
          tarafından eklenir ve yönetici ekibimizce denetlenir.
        </p>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <h2 className="text-sm font-bold text-slate-900">Aktif Pilot Şehirler (6)</h2>
          <p className="mt-1 text-xs text-slate-500">
            İlk aşamada test ve doğrulama süreçleri aşağıdaki 6 şehirde yürütülmektedir:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PILOT_CITIES.map((city) => (
              <Link
                key={city.slug}
                href={`/kesfet?sehir=${city.slug}`}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700"
              >
                {city.plateCode} · {city.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold text-slate-900">1. Yayınlayıcı Ol</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Yurt işletmesi, ev sahibi, işveren veya kampüs temsilcisiysen başvurunu yapıp
              gerçek ilan paylaşabilirsin.
            </p>
            <Link
              href="/basvuru"
              className="mt-3 inline-block text-xs font-bold text-blue-600 hover:underline"
            >
              Başvuru yap →
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold text-slate-900">2. Geri Bildirim Ver</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Pilot süreçte karşılaştığın hataları, yeni şehir taleplerini veya iyileştirme
              önerilerini bize iletebilirsin.
            </p>
            <Link
              href="/iletisim"
              className="mt-3 inline-block text-xs font-bold text-blue-600 hover:underline"
            >
              İletişime geç →
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold text-slate-900">3. Topluluğa Katıl</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Öğrenci hesabı oluşturarak ilanlara gerçek deneyimlerini yazabilir ve şüpheli
              ilanları raporlayabilirsin.
            </p>
            <Link
              href="/kayit"
              className="mt-3 inline-block text-xs font-bold text-blue-600 hover:underline"
            >
              Hesap oluştur →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
