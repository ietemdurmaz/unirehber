"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
      <div role="alert" className="max-w-xl">
        <h1 className="font-display text-[clamp(2.25rem,6vw,4rem)] text-ink">
          Bu sayfa yüklenemedi
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-2">
          Bir şeyler ters gitti. Tekrar dene; sorun sürerse bize yaz.
        </p>
        {digest && <p className="mt-2 text-sm text-ink-3">Hata kodu: {digest}</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="min-h-12 rounded-sm bg-ink px-6 font-semibold text-placard transition-colors hover:bg-ink-2"
          >
            Tekrar dene
          </button>
          <Link
            href="/iletisim"
            className="flex min-h-12 items-center rounded-sm border-2 border-ink px-5 font-semibold text-ink transition-colors hover:bg-placard"
          >
            Sorunu bildir
          </Link>
        </div>
      </div>
    </section>
  );
}
