import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/app/_ui/PageIntro";
import { PILOT_CITIES } from "@/data/pilotData";

export const metadata: Metadata = {
  title: "Pilot sürüm ve katkı",
  description: "ÜniAlo pilot sürümde. Bunun ne anlama geldiği ve nasıl katkı verebileceğin.",
};

const WAYS = [
  {
    title: "Ev sahibiysen ilan ver",
    body: "Ev sahibi, apart ya da yurt işletmecisiysen başvur ve gerçek ilanını paylaş.",
    href: "/ev-sahipleri#basvuru",
    cta: "Başvuru yap",
  },
  {
    title: "Geri bildirim ver",
    body: "Gördüğün hataları, istediğin yeni şehirleri ve önerilerini bize yaz.",
    href: "/iletisim",
    cta: "İletişim",
  },
  {
    title: "Hesap aç",
    body: "Öğrenci hesabıyla ilanlara yorum yazabilir ve şüpheli ilanları bildirebilirsin.",
    href: "/kayit",
    cta: "Hesap aç",
  },
];

export default function KatkiPage() {
  return (
    <>
      <PageIntro title="Bu bir pilot sürüm" />

      <div className="border-b border-line">
        <div className="shell py-10 lg:py-14">
          <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-ink-2">
            <p>
              ÜniAlo’yu, öğrencilerin kampüse yakın ev bulmasını daha güvenli hale getirmek için
              deniyoruz. Bazı özellikler yapım aşamasında; hangilerinin henüz çalışmadığını ilgili
              sayfada yazıyoruz.
            </p>
            <p>
              <strong className="font-medium text-ink">Sitede örnek ya da uydurma ilan yok.</strong>{" "}
              Bu yüzden bazı şehirlerde henüz hiç ilan görmeyebilirsin.
            </p>
            <p>Şehirler: {PILOT_CITIES.map((c) => c.name).join(", ")}.</p>
          </div>
        </div>
      </div>

      <section aria-labelledby="katki-baslik" className="border-b border-line bg-paper-2">
        <div className="shell py-12 lg:py-16">
          <h2 id="katki-baslik" className="text-2xl text-ink">
            Nasıl katkı verirsin?
          </h2>
          <ul className="mt-6 grid overflow-hidden rounded-lg border border-line bg-surface md:grid-cols-3 md:divide-x md:divide-line max-md:divide-y max-md:divide-line">
            {WAYS.map((way) => (
              <li key={way.title} className="flex flex-col p-5 lg:p-6">
                <h3 className="text-base font-medium tracking-[-0.01em] text-ink">{way.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-2">{way.body}</p>
                <Link href={way.href} className="mt-4 inline-flex items-center self-start text-sm font-medium text-accent underline hover:text-accent-hover max-lg:min-h-11">
                  {way.cta}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
