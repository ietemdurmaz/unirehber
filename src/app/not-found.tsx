import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Sayfa bulunamadı" };

export default function NotFound() {
  return (
    <section className="shell py-16 lg:py-28">
      <p className="font-mono text-sm text-ink-2">404</p>
      <h1 className="mt-2 max-w-[20ch] text-[clamp(2rem,4.5vw,2.75rem)] leading-[1.05] text-ink">
        Aradığın sayfa burada değil
      </h1>
      <p className="mt-4 max-w-xl text-base text-ink-2 sm:text-lg">
        Bağlantı eski olabilir ya da ilan yayından kaldırılmış olabilir.
      </p>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/kesfet" className={buttonVariants()}>
          İlanlara bak
        </Link>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Ana sayfa
        </Link>
      </div>
    </section>
  );
}