import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/app/_ui/PageIntro";

export const metadata: Metadata = {
  title: "İletişim ve destek",
  description: "Soru, öneri, KVKK talebi ya da şüpheli ilan bildirimi için UniRehber'e ulaş.",
};

export default function IletisimPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="Bize ulaş">
        Soru, öneri, iş birliği, KVKK talebi ya da şüpheli ilan bildirimi için yaz.
      </PageIntro>

      <div className="grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-2">
        <section className="bg-surface p-6">
          <h2 className="text-lg font-semibold text-ink">Genel destek</h2>
          <a
            href="mailto:destek@unirehber.app"
            className="mt-2 inline-flex min-h-11 items-center font-display text-2xl text-ink underline decoration-placard decoration-[3px] hover:decoration-ink"
          >
            destek@unirehber.app
          </a>
          <p className="mt-1 text-ink-2">Hafta içi 09:00–18:00 arası yanıtlıyoruz.</p>
        </section>

        <section className="bg-surface p-6">
          <h2 className="text-lg font-semibold text-ink">Yayınlayıcı ve iş birliği</h2>
          <p className="mt-2 text-ink-2">
            Yurt, apart ya da işletme olarak ilan vermek için başvuru formunu kullan.
          </p>
          <Link
            href="/basvuru"
            className="mt-4 inline-flex min-h-12 items-center rounded-sm bg-ink px-5 font-semibold text-placard transition-colors hover:bg-ink-2"
          >
            Yayınlayıcı başvurusu yap
          </Link>
        </section>
      </div>
    </div>
  );
}
