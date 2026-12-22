import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro, Section } from "@/app/_ui/PageIntro";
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
    <>
      <PageIntro title="Güvenlik ve hakkımızda">
        Neyi kontrol ettiğimizi, neyi henüz kontrol etmediğimizi ve kendini nasıl koruyacağını
        burada açıkça yazıyoruz.
      </PageIntro>

      <Section
        id="edu"
        title=".edu.tr doğrulaması"
        intro={
          <>
            <span className="inline-flex items-center gap-2 rounded-full border border-line-2 bg-surface px-2.5 py-0.5 text-[13px] text-ink">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ok" />
              Durum: devrede
            </span>
            <p className="mt-3">
              İşaret yalnızca onaylı bir .edu.tr e-posta adresine sahip olunduğunu gösterir. Kimliği,
              öğrenciliğin sürdüğünü ya da evin durumunu kanıtlamaz.
            </p>
          </>
        }
      >
        <ol className="divide-y divide-line rounded-lg border border-line">
          {EDU_STEPS.map((step, i) => (
            <li key={step} className="grid grid-cols-[2.5rem_minmax(0,1fr)] px-4 py-4">
              <span aria-hidden="true" className="font-mono text-sm leading-relaxed text-ink-3">
                {i + 1}
              </span>
              <p className="leading-relaxed text-ink">{step}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        id="kapora"
        title="Kapora dolandırıcılığına karşı kontrol listesi"
        intro="Ev tutmadan önce bu maddelerin hepsini işaretleyebiliyor olmalısın."
        muted
      >
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {CHECKLIST.map((item) => (
            <li key={item} className="flex gap-3 px-4 py-3.5 leading-relaxed text-ink">
              <span aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 rounded-[4px] border border-line-strong" />
              {item}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="hakkimizda" title="Hakkımızda">
        <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-ink-2">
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
        </div>
        <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
          {[
            ["Şirket", COMPANY.legalName],
            ["Adres", COMPANY.address],
            ["MERSİS", COMPANY.mersis],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 py-2.5">
              <dt className="text-ink-2">{k}</dt>
              <dd className={k === "MERSİS" ? "font-mono text-[13px] text-ink" : "text-ink"}>{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section
        id="iletisim"
        title="İletişim"
        intro="Şüpheli bir ilan için ilan sayfasındaki bildirim bağlantısını kullan. Diğer her şey için bize yaz."
      >
        <Link href="/iletisim" className={buttonVariants({ variant: "outline" })}>
          İletişim sayfası
        </Link>
      </Section>
    </>
  );
}
