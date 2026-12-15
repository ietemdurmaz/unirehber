import Link from "next/link";

export function PilotBanner() {
  return (
    <div className="on-ink bg-ink text-on-ink">
      <p className="mx-auto max-w-6xl px-4 py-2.5 text-sm leading-snug sm:px-6">
        <span className="mr-2 inline-block rounded-sm bg-placard px-1.5 font-semibold text-ink">
          Pilot sürüm
        </span>
        Şimdilik Erzincan, İstanbul, Ankara, Manisa, Kocaeli ve Hakkari&apos;de deniyoruz.{" "}
        <Link href="/katki" className="font-semibold text-placard underline hover:no-underline">
          Nasıl katkı verebilirsin?
        </Link>
      </p>
    </div>
  );
}
