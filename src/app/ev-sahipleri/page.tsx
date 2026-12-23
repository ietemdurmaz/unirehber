import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro, Section } from "@/app/_ui/PageIntro";
import { PublisherApplicationForm } from "@/components/PublisherApplicationForm";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Ev sahipleri ve apartlar",
  description:
    "ÜniAlo’da ilan vermek için başvuru, ücretler ve yayın kuralları. Başvurusu onaylanan ev sahipleri ve apartlar ilan verir.",
};

const FEES = [
  ["Başvuru ve hesap onayı", "[YER TUTUCU]", "[YER TUTUCU]"],
  ["İlan yayını", "[YER TUTUCU] ₺ / ilan", "[YER TUTUCU] ₺ / ilan"],
  ["Kiralama sonrası komisyon", "[YER TUTUCU] %", "[YER TUTUCU] %"],
  ["Öne çıkarma", "[YER TUTUCU]", "[YER TUTUCU]"],
];

const RULES = [
  "İlandaki ev, oda ya da apart gerçekten size ait olmalı ya da kiralamaya yetkili olmalısınız.",
  "Fotoğraflar ilandaki yere ait olmalı. Başka bir yerin fotoğrafı yasak.",
  "Aylık kirayı tam yazın. Depozito, aidat ve faturaları öğrenci sorduğunda yazılı bildirin.",
  "Öğrenciden evi görmeden kapora ya da ön ödeme istemeyin.",
  "Kiralanan ya da artık boş olmayan ilanı yayından kaldırın.",
  "Kurallara uymayan ilan kaldırılır, tekrarında hesap kapatılır.",
];

export default function EvSahipleriPage() {
  return (
    <>
      <PageIntro
        title="Ev sahipleri ve apartlar"
        actions={
          <Link href="#basvuru" className={buttonVariants()}>
            Başvuru yap
          </Link>
        }
      >
        Öğrencilere kampüse yakın evinizi, odanızı ya da apartınızı doğrudan duyurun. İlan vermek
        için önce başvuru yaparsınız; ekibimiz inceleyip hesabınızı açar.
      </PageIntro>

      <Section
        id="ucretler"
        title="Ücretler"
        intro="Tutarlar henüz kesinleşmedi. Kesinleşince bu tabloda yazacak. Öğrenciler için ilanlara bakmak ücretsiz."
      >
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <caption className="sr-only">Ev sahibi ve apart ücretleri</caption>
            <thead>
              <tr className="border-b border-line bg-paper-2 text-[13px] text-ink-2">
                <th scope="col" className="px-4 py-2.5 font-medium">Kalem</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Ev sahibi</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Apart ve yurt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {FEES.map(([item, owner, apart]) => (
                <tr key={item}>
                  <th scope="row" className="px-4 py-3 font-medium text-ink">{item}</th>
                  <td className="px-4 py-3 font-mono text-[13px] text-ink-2">{owner}</td>
                  <td className="px-4 py-3 font-mono text-[13px] text-ink-2">{apart}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        id="kurallar"
        title="Yayın kuralları"
        muted
        intro={
          <>
            Tam metin:{" "}
            <Link href="/yasal/ilan-kurallari" className="text-accent underline hover:text-accent-hover">
              İlan kuralları
            </Link>
          </>
        }
      >
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {RULES.map((rule) => (
            <li key={rule} className="flex gap-3 px-4 py-3.5 leading-relaxed text-ink">
              <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0 text-ink-3" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="m3.5 8.5 3 3 6-7" />
              </svg>
              {rule}
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="basvuru"
        title="Başvuru"
        intro="Bilgilerinizi yalnızca başvuruyu incelemek için kullanırız. Ekibimiz gerekirse sizi telefonla arar."
      >
        <PublisherApplicationForm />
      </Section>
    </>
  );
}
