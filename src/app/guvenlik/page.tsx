import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/app/_ui/PageIntro";
import { buttonVariants } from "@/components/ui/button";
import { PILOT_CITIES } from "@/data/pilotData";
import { COMPANY } from "@/data/site";

export const metadata: Metadata = {
  title: "Güvenlik ve hakkımızda",
  description:
    "Öğrenci e-postası doğrulaması nasıl işler, kapora dolandırıcılığından nasıl korunursun ve ÜniAlo kimdir.",
};

const EDU_STEPS = [
  "Hesap açarken üniversitenin verdiği .edu.tr e-posta adresini yazarsın.",
  "Bu adrese gelen onay bağlantısına tıklarsın.",
  "Onaylanan adres .edu.tr ile bitiyorsa hesabına “.edu.tr doğrulamalı” işareti eklenir. İşareti sen ya da ilan sahibi elle ekleyemez.",
];

const CHECKLIST = [
  "Evi ya da odayı yerinde görmeden para gönderme.",
  "Kapora, depozito ya da ilk kirayı yalnızca imzalı sözleşmeden sonra öde.",
  "Ödemeyi ev sahibinin kendi adına kayıtlı hesaba yap. Başka birinin hesabına ödeme isteyen ilana güvenme.",
  "Tapu ya da kira yetkisini sor. Ev sahibi değilse, ev sahibinden aldığı yazılı yetkiyi görmek iste.",
  "Piyasanın çok altında kira, “bugün öde yoksa kaçar” baskısı ve yalnızca mesajla iletişim tehlike işaretidir.",
  "Depozito tutarını, iade koşullarını ve faturaların kime ait olduğunu sözleşmeye yazdır.",
  "Şüphelendiğin ilanı, ilan sayfasındaki “İlanı bildir” bağlantısıyla bize ilet.",
];

export default function GuvenlikPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="Güvenlik ve hakkımızda">
        Neyi kontrol ettiğimizi, neyi henüz kontrol etmediğimizi ve kendini nasıl koruyacağını
        burada açıkça yazıyoruz.
      </PageIntro>

      <section aria-labelledby="edu-baslik" className="border-t border-ink pt-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <div>
            <h2 id="edu-baslik" className="text-2xl font-bold text-ink">
              .edu.tr doğrulaması
            </h2>
            <p className="mt-3 inline-block rounded border border-line-strong px-2 py-1 text-sm text-ink">
              Durum: devrede
            </p>
            <p className="mt-3 leading-relaxed text-ink-2">
              İşaret yalnızca onaylı bir .edu.tr e-posta adresine sahip olunduğunu gösterir. Kimliği,
              öğrenciliğin sürdüğünü ya da evin durumunu kanıtlamaz.
            </p>
          </div>
          <ol className="border-t border-line">
            {EDU_STEPS.map((step, i) => (
              <li key={step} className="grid grid-cols-[2.5rem_minmax(0,1fr)] border-b border-line py-4">
                <span aria-hidden="true" className="tabular-nums text-ink-2">
                  {i + 1}.
                </span>
                <p className="leading-relaxed text-ink">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="kapora-baslik" className="mt-16 border-t border-ink pt-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <div>
            <h2 id="kapora-baslik" className="text-2xl font-bold text-ink">
              Kapora dolandırıcılığına karşı kontrol listesi
            </h2>
            <p className="mt-3 leading-relaxed text-ink-2">
              Ev tutmadan önce bu maddelerin hepsini işaretleyebiliyor olmalısın.
            </p>
          </div>
          <ul className="border-t border-line">
            {CHECKLIST.map((item) => (
              <li key={item} className="flex gap-3 border-b border-line py-4 leading-relaxed text-ink">
                <span aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 rounded-sm border border-ink-2" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="hakkimizda" aria-labelledby="hakkimizda-baslik" className="mt-16 scroll-mt-24 border-t border-ink pt-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <h2 id="hakkimizda-baslik" className="text-2xl font-bold text-ink">
            Hakkımızda
          </h2>
          <div className="max-w-[65ch] space-y-4 text-[17px] leading-relaxed text-ink-2">
            <p>
              ÜniAlo, başka şehirde okuyacak öğrencinin kampüse yakın ev, oda ya da ev arkadaşı
              bulmasını kolaylaştırmak için kuruldu. İlanları yalnızca başvurusu incelenen ev
              sahipleri, apartlar ve yurtlar verir.
            </p>
            <p>
              Pilot sürümdeyiz. İlk örnek şehrimiz Kırşehir; ayrıca{" "}
              {PILOT_CITIES.filter((c) => c.slug !== "kirsehir")
                .map((c) => c.name)
                .join(", ")}{" "}
              şehirlerinde ilan kabul ediyoruz. Uydurma ilan yayınlamıyoruz.
            </p>
            <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 gap-y-2 border-t border-line pt-4 text-[15px]">
              <dt>Şirket</dt>
              <dd className="text-ink">{COMPANY.legalName}</dd>
              <dt>Adres</dt>
              <dd className="text-ink">{COMPANY.address}</dd>
              <dt>MERSİS</dt>
              <dd className="text-ink">{COMPANY.mersis}</dd>
            </dl>
          </div>
        </div>
      </section>

      <section aria-labelledby="iletisim-baslik" className="mt-16 border-t border-ink pt-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <h2 id="iletisim-baslik" className="text-2xl font-bold text-ink">
            İletişim
          </h2>
          <div>
            <p className="leading-relaxed text-ink-2">
              Şüpheli bir ilan için ilan sayfasındaki bildirim bağlantısını kullan. Diğer her şey
              için bize yaz.
            </p>
            <Link href="/iletisim" className={`${buttonVariants({ variant: "outline" })} mt-4`}>
              İletişim sayfası
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
