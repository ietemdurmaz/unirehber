import Link from "next/link";
import { PILOT_CITIES } from "@/data/pilotData";

export default function KayitPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Hesap Oluştur</h1>
        <p className="mt-1 text-sm text-slate-600">
          Öğrenci hesabını oluştur, şehrindeki barınma ve part-time fırsatlarını takip et.
        </p>

        <form className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Ad Soyad</label>
            <input
              type="text"
              placeholder="Adın Soyadın"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Şehir</label>
            <select className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none">
              {PILOT_CITIES.map((city) => (
                <option key={city.slug} value={city.slug}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">E-posta</label>
            <input
              type="email"
              placeholder="ogrenci@universite.edu.tr"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Şifre</label>
            <input
              type="password"
              placeholder="En az 8 karakter"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded-xl bg-indigo-600/70 py-2.5 text-sm font-semibold text-white"
          >
            Kayıt Ol (Faz 3&apos;te Supabase Auth bağlanacak)
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Zaten hesabın var mı?{" "}
          <Link href="/giris" className="font-semibold text-indigo-600 hover:underline">
            Giriş Yap
          </Link>
        </p>
      </div>
    </div>
  );
}
