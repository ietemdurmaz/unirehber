import Link from "next/link";

export default function IletisimPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xs sm:p-10">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
          İletişim &amp; Destek
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
          Bizimle İletişime Geç
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Soru, öneri, iş birliği, KVKK talepleri veya şüpheli ilan bildirimleri için
          aşağıdaki kanallardan bize ulaşabilirsin.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-5">
            <h2 className="text-sm font-bold text-slate-900">Genel Destek</h2>
            <p className="mt-1 text-sm text-slate-600">destek@unirehber.app</p>
            <p className="mt-2 text-xs text-slate-400">
              Hafta içi 09:00 – 18:00 arası yanıtlanır.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h2 className="text-sm font-bold text-slate-900">Yayınlayıcı &amp; İş Birliği</h2>
            <p className="mt-1 text-sm text-slate-600">
              Yurt, apart veya işletme olarak ilan vermek için doğrudan başvuru formunu
              kullanabilirsin.
            </p>
            <Link
              href="/basvuru"
              className="mt-3 inline-block text-xs font-semibold text-indigo-600 hover:underline"
            >
              Yayınlayıcı Başvurusu Yap →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
