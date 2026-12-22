import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/app/_ui/PageIntro";
import { ContactForm } from "@/components/ContactForm";
import { COMPANY } from "@/data/site";

export const metadata: Metadata = {
  title: "İletişim",
  description: "Soru, öneri, KVKK talebi ya da şüpheli ilan bildirimi için ÜniAlo'ya ulaş.",
};

export default function IletisimPage() {
  return (
    <>
      <PageIntro title="İletişim">
        Soru, öneri, iş birliği ya da KVKK talebi için yaz. Şüpheli bir ilanı, ilan sayfasındaki
        “İlanı bildir” bağlantısıyla iletmen daha hızlı sonuç verir.
      </PageIntro>

      <div className="shell grid lg:grid-cols-12">
        <section aria-labelledby="form-baslik" className="py-10 lg:col-span-7 lg:border-r lg:border-line lg:py-14 lg:pr-8">
          <h2 id="form-baslik" className="text-xl text-ink">
            İletişim formu
          </h2>
          <ContactForm />
        </section>

        <section aria-labelledby="adres-baslik" className="border-t border-line py-10 lg:col-span-5 lg:border-t-0 lg:py-14 lg:pl-8">
          <h2 id="adres-baslik" className="text-xl text-ink">
            Doğrudan ulaşım
          </h2>
          <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
            {[
              ["E-posta", COMPANY.email, true],
              ["Telefon", COMPANY.phone, true],
              ["KEP", COMPANY.kep, true],
              ["Adres", COMPANY.address, false],
            ].map(([k, v, mono]) => (
              <div key={String(k)} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 py-3">
                <dt className="text-ink-2">{k}</dt>
                <dd className={mono ? "font-mono text-[13px] text-ink [overflow-wrap:anywhere]" : "text-ink"}>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm leading-relaxed text-ink-2">
            Ev sahibi ya da apart olarak ilan vermek istiyorsan{" "}
            <Link href="/ev-sahipleri#basvuru" className="text-accent underline hover:text-accent-hover">
              başvuru formunu
            </Link>{" "}
            kullan.
          </p>
        </section>
      </div>
    </>
  );
}
