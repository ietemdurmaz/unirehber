import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-900 text-[10px] font-bold text-white">
            UR
          </span>
          <span>UniRehber</span>
          <span className="font-normal text-slate-400">· © 2026</span>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <Link href="/barinma" className="hover:text-slate-900">
            Ev &amp; Yurt
          </Link>
          <Link href="/is-ilanlari" className="hover:text-slate-900">
            Part-Time İşler
          </Link>
          <Link href="/ilan-ekle" className="hover:text-slate-900">
            İlan Ver
          </Link>
          <Link href="/giris" className="hover:text-slate-900">
            Giriş Yap
          </Link>
        </div>
      </div>
    </footer>
  );
}
