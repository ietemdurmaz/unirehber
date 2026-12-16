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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="Bu bir pilot sürüm" />

      <div className="max-w-[65ch] space-y-4 text-[17px] leading-relaxed text-ink-2">
        <p>
          ÜniAlo&apos;yu, öğrencilerin kampüse yakın ev bulmasını daha güvenli hale getirmek için
          deniyoruz. Bazı özellikler yapım aşamasında; hangilerinin henüz çalışmadığını ilgili
          sayfada yazıyoruz.
        </p>
        <p>
          <strong className="font-semibold text-ink">Sitede örnek ya da uydurma ilan yok.</strong>{" "}
          Bu yüzden bazı şehirlerde henüz hiç ilan görmeyebilirsin.
        </p>
        <p>
          Şehirler: {PILOT_CITIES.map((c) => c.name).join(", ")}.
        </p>
      </div>

      <section aria-labelledby="katki-baslik" className="mt-14 border-t border-ink pt-6">
        <h2 id="katki-baslik" className="text-2xl font-bold text-ink">
          Nasıl katkı verirsin?
        </h2>
        <ul className="mt-4">
          {WAYS.map((way) => (
            <li
              key={way.title}
              className="grid gap-2 border-b border-line py-5 md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)_auto] md:items-center md:gap-8"
            >
              <h3 className="text-lg font-semibold text-ink">{way.title}</h3>
              <p className="leading-relaxed text-ink-2">{way.body}</p>
              <Link href={way.href} className="text-[15px] font-medium text-accent underline hover:text-accent-hover">
                {way.cta}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}