import Link from "next/link";

export default function GirisPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Giriş Yap</h1>
        <p className="mt-1 text-sm text-slate-600">
          UniRehber hesabınla giriş yap; ilan ekle, favorilerini kaydet ve yorum yap.
        </p>

        <form className="mt-6 space-y-4">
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
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded-xl bg-indigo-600/70 py-2.5 text-sm font-semibold text-white"
          >
            Giriş Yap (Faz 3&apos;te Supabase Auth bağlanacak)
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Hesabın yok mu?{" "}
          <Link href="/kayit" className="font-semibold text-indigo-600 hover:underline">
            Hesap Oluştur
          </Link>
        </p>
      </div>
    </div>
  );
}
