import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/app/_ui/PageIntro";
import { PublisherApplicationForm } from "@/components/PublisherApplicationForm";

export const metadata: Metadata = {
  title: "Ev sahipleri ve apartlar",
  description:
    "ÜniAlo'da ilan vermek için başvuru, ücretler ve yayın kuralları. Başvurusu onaylanan ev sahipleri ve apartlar ilan verir.",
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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="Ev sahipleri ve apartlar">
        Öğrencilere kampüse yakın evinizi, odanızı ya da apartınızı doğrudan duyurun. İlan vermek
        için önce başvuru yaparsınız; ekibimiz inceleyip hesabınızı açar.
      </PageIntro>

      <section id="ucretler" aria-labelledby="ucret-baslik" className="scroll-mt-24 border-t border-ink pt-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <div>
            <h2 id="ucret-baslik" className="text-2xl font-bold text-ink">
              Ücretler
            </h2>
            <p className="mt-2 leading-relaxed text-ink-2">
              Tutarlar henüz kesinleşmedi. Kesinleşince bu tabloda yazacak. Öğrenciler için ilanlara
              bakmak ücretsiz.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] border-collapse text-left text-[15px]">
              <caption className="sr-only">Ev sahibi ve apart ücretleri</caption>
              <thead>
                <tr className="border-b border-ink text-sm text-ink-2">
                  <th scope="col" className="py-2 pr-4 font-medium">Kalem</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Ev sahibi</th>
                  <th scope="col" className="py-2 font-medium">Apart ve yurt</th>
                </tr>
              </thead>
              <tbody>
                {FEES.map(([item, owner, apart]) => (
                  <tr key={item} className="border-b border-line">
                    <th scope="row" className="py-3 pr-4 font-medium text-ink">{item}</th>
                    <td className="py-3 pr-4 tabular-nums text-ink-2">{owner}</td>
                    <td className="py-3 tabular-nums text-ink-2">{apart}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section aria-labelledby="kural-baslik" className="mt-16 border-t border-ink pt-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <div>
            <h2 id="kural-baslik" className="text-2xl font-bold text-ink">
              Yayın kuralları
            </h2>
            <p className="mt-2 leading-relaxed text-ink-2">
              Tam metin:{" "}
              <Link href="/yasal/ilan-kurallari" className="text-accent underline">
                İlan kuralları
              </Link>
            </p>
          </div>
          <ul className="border-t border-line">
            {RULES.map((rule) => (
              <li key={rule} className="border-b border-line py-3 leading-relaxed text-ink">
                {rule}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="basvuru" aria-labelledby="basvuru-baslik" className="mt-16 scroll-mt-24 border-t border-ink pt-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <div>
            <h2 id="basvuru-baslik" className="text-2xl font-bold text-ink">
              Başvuru
            </h2>
            <p className="mt-2 leading-relaxed text-ink-2">
              Bilgilerinizi yalnızca başvuruyu incelemek için kullanırız. Ekibimiz gerekirse sizi
              telefonla arar.
            </p>
          </div>
          <PublisherApplicationForm />
        </div>
      </section>
    </div>
  );
}
