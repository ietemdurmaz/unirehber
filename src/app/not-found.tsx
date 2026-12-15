import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Sayfa bulunamadı" };

export default function NotFound() {
  return (
    <section className="bg-placard">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <p className="font-display text-7xl tabular-nums text-ink">404</p>
        <h1 className="mt-4 max-w-[16ch] font-display text-[clamp(2.25rem,6vw,4rem)] text-ink">
          Aradığın sayfa bu hatta yok
        </h1>
        <p className="mt-4 max-w-xl text-lg text-ink">
          Bağlantı eski olabilir ya da ilan yayından kaldırılmış olabilir.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/kesfet"
            className="flex min-h-12 items-center rounded-sm bg-ink px-6 font-semibold text-placard transition-colors hover:bg-ink-2"
          >
            Tüm ilanlara bak
          </Link>
          <Link
            href="/"
            className="flex min-h-12 items-center rounded-sm border-2 border-ink px-5 font-semibold text-ink transition-colors hover:bg-surface"
          >
            Ana sayfaya dön
          </Link>
        </div>
      </div>
    </section>
  );
}
