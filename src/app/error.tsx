"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <section className="shell py-16 lg:py-28">
      <div role="alert" className="max-w-xl">
        <h1 className="text-[clamp(2rem,4.5vw,2.75rem)] leading-[1.05] text-ink">
          Bu sayfa yüklenemedi
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-2 sm:text-lg">
          Bir şeyler ters gitti. Tekrar dene; sorun sürerse bize yaz.
        </p>
        {digest && <p className="mt-2 font-mono text-xs text-ink-2">Hata kodu: {digest}</p>}
        <div className="mt-8 flex flex-wrap gap-2">
          <Button onClick={() => retry()}>Tekrar dene</Button>
          <Link href="/iletisim" className={buttonVariants({ variant: "outline" })}>
            Sorunu bildir
          </Link>
        </div>
      </div>
    </section>
  );
}