import Link from "next/link";

export function PilotBanner() {
  return (
    <div className="border-b border-blue-200/80 bg-blue-50 text-blue-950">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center text-xs sm:px-6">
        <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
          Pilot Sürüm
        </span>
        <span className="font-medium">
          Bu platform deneme aşamasındadır ve şu an yalnızca 6 pilot şehirde (Erzincan,
          İstanbul, Ankara, Manisa, Kocaeli, Hakkari) test edilmektedir.
        </span>
        <Link
          href="/katki"
          className="font-bold text-blue-700 underline underline-offset-2 hover:text-blue-900"
        >
          Katkı sağlamak &amp; detaylar →
        </Link>
      </div>
    </div>
  );
}
