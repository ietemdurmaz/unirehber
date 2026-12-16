import { cacheLife } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { ListingsFallback, PhotoSlot, RailMarks } from "@/app/_ui/PageIntro";
import { HomeSearch } from "@/components/HomeSearch";
import { ListingRow, ListingRowHeader } from "@/components/ListingCard";
import { buttonVariants } from "@/components/ui/button";
import { fetchLatestHousingListings } from "@/lib/listings";
import { Listing } from "@/types/listing";

const CHECKS = [
  {
    title: "Öğrenci e-postası kontrolü",
    body: "Öğrencinin .edu.tr adresini doğrulayan kontrolü hazırlıyoruz. Bu kontrol şu an devrede değil; bu yüzden hiçbir ilanda “doğrulandı” yazısı görmezsin.",
  },
  {
    title: "İlan ve adres teyidi",
    body: "İlanı yalnızca başvurusu ekibimizce incelenen ev sahipleri ve apartlar verir. Adresi yerinde kontrol etmiyoruz; evi kendin görmeden anlaşma yapma.",
  },
  {
    title: "Açık ücret ve depozito bilgisi",
    body: "İlanda aylık kira yazar. Depozito, aidat ve faturaları ilan sahibine yazılı sor. Sözleşmede yazmayan bir ücreti ödeme.",
  },
];

const FAQS = [
  {
    q: "İlanlara bakmak için üye olmam gerekiyor mu?",
    a: "Hayır. İlanları üye olmadan görebilirsin. Favorilere eklemek, yorum yazmak ve şüpheli ilanı bildirmek için ücretsiz hesap açman yeterli.",
  },
  {
    q: "Neden herkes ilan veremiyor?",
    a: "Sahte ilanı ve kapora dolandırıcılığını azaltmak için. İlan verme yetkisi, başvurusu incelenip onaylanan ev sahiplerine, apartlara ve yurtlara açılır.",
  },
  {
    q: "Hangi şehirlerdesiniz?",
    a: "Erzincan, İstanbul, Ankara, Manisa, Kocaeli ve Hakkari'de ilan kabul ediyoruz. İlk örnek şehrimiz Kırşehir için ilan kabulü yakında açılıyor. Yapımız bütün şehir ve kampüslere açılacak şekilde kurulu.",
  },
  {
    q: "Kapora istenirse ne yapmalıyım?",
    a: "Evi görmeden ve sözleşme imzalamadan para gönderme. Ön ödeme isteyen ilanı, ilan sayfasındaki “İlanı bildir” bağlantısıyla bize ilet.",
  },
  {
    q: "ÜniAlo ücret alıyor mu?",
    a: "İlanlara bakmak ücretsiz. Ev sahipleri ve apartlar için ücretler Ev Sahipleri sayfasındaki tabloda; kesinleşmeyen tutarlar orada yer tutucu olarak duruyor.",
  },
];

async function getLatest(): Promise<Listing[]> {
  "use cache";
  cacheLife("minutes");
  return fetchLatestHousingListings(5);
}

async function LatestListings() {
  let listings: Listing[] | null = null;
  try {
    listings = await getLatest();
  } catch (err) {
    console.error("home listings query failed", err instanceof Error ? err.message : err);
  }

  if (listings && listings.length > 0) {
    return (
      <>
        <ListingRowHeader />
        <ul>
          {listings.map((l) => (
            <ListingRow key={l.id} listing={l} />
          ))}
        </ul>
      </>
    );
  }

  // No real rows to show: one clearly marked sample row explains the format, nothing more.
  return (
    <div className="border-t border-line pt-4">
      <p className="text-ink-2" role={listings === null ? "alert" : undefined}>
        {listings === null
          ? "İlanlar şu an yüklenemedi. Biraz sonra tekrar dene."
          : "Henüz yayında ilan yok. Bir ilan şöyle görünecek:"}
      </p>
      <div className="mt-4 grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 rounded-lg border border-dashed border-line-2 p-4 sm:grid-cols-[7.5rem_minmax(0,1fr)_auto]">
        <PhotoSlot compact label="[YER TUTUCU: ilan fotoğrafı]" className="aspect-[4/3] w-full" />
        <div className="min-w-0">
          <p className="text-[13px] text-ink-2">Daire, oda ya da ev arkadaşı</p>
          <p className="mt-1 font-medium text-ink">[YER TUTUCU: örnek ilan başlığı]</p>
          <p className="mt-1 text-[13px] text-ink-2">Kampüs adı ve kampüse yürüme ya da otobüs süresi</p>
        </div>
        <p className="col-start-2 font-mono text-sm text-ink sm:col-start-3 sm:text-right">[YER TUTUCU] ₺ / ay</p>
      </div>
      <p className="mt-3 text-[13px] text-ink-2">
        İlan sahibi .edu.tr adresini doğruladığında satırda “.edu.tr doğrulamalı” yazacak. Bu kontrol
        henüz devrede değil.
      </p>
    </div>
  );
}

const STEPS = [
  ["Başvuru", "Ad, telefon ve kısa açıklamanızı ekibimiz inceler."],
  ["Yayın", "Onaydan sonra ilanınızı kendiniz eklersiniz."],
  ["Ücret", "Tutarlar kesinleşince Ev Sahipleri sayfasında yazacak."],
];

export default function HomePage() {
  return (
    <>
      {/* Hero: headline and photo slot share a row; the search spans the full rail below */}
      <section className="border-b border-line">
        <div className="shell relative pb-10 pt-10 sm:pt-14 lg:pb-14 lg:pt-20">
          <div className="grid gap-10 md:grid-cols-12 md:items-end lg:gap-8">
            <div className="md:col-span-7">
              <h1 className="max-w-[16ch] text-[clamp(2.4rem,6vw,4.25rem)] font-semibold leading-[1] text-ink">
                Kampüsüne yakın ev ve ev arkadaşını doğrudan bul
              </h1>
              <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-ink-2 sm:text-lg">
                İlanları, başvurusu incelenen ev sahipleri ve apartlar verir. İlan sahibini telefonla
                ya da WhatsApp&apos;tan doğrudan ararsın. Bakmak için üye olman gerekmez.
              </p>
            </div>
            <PhotoSlot
              label="[YER TUTUCU: doğal ışıklı öğrenci dairesi fotoğrafı]"
              className="hidden aspect-[4/3] w-full md:col-span-5 md:block"
            />
          </div>
          <div className="mt-10 lg:mt-12">
            <HomeSearch />
          </div>
          <RailMarks />
        </div>
      </section>

      {/* Directory preview */}
      <section aria-labelledby="son-ilanlar" className="border-b border-line">
        <div className="shell py-12 lg:py-16">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="son-ilanlar" className="text-2xl text-ink sm:text-[1.75rem]">
              Son eklenen ilanlar
            </h2>
            <Link href="/kesfet" className="text-sm font-medium text-accent underline hover:text-accent-hover">
              Bütün ilanlar
            </Link>
          </div>
          <Suspense fallback={<ListingsFallback rows={3} />}>
            <LatestListings />
          </Suspense>
        </div>
      </section>

      {/* Checks: three cells on one ruled row */}
      <section aria-labelledby="kontroller" className="border-b border-line bg-paper-2">
        <div className="shell py-12 lg:py-16">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="kontroller" className="text-2xl text-ink sm:text-[1.75rem]">
              Neyi kontrol ediyoruz?
            </h2>
            <Link href="/guvenlik" className="text-sm font-medium text-accent underline hover:text-accent-hover">
              Güvenlik sayfası
            </Link>
          </div>
          <p className="mt-2 max-w-[60ch] text-ink-2">
            Neyin yapıldığını ve neyin henüz yapılmadığını açıkça yazıyoruz.
          </p>
          <ul className="mt-8 grid overflow-hidden rounded-lg border border-line bg-surface md:grid-cols-3 md:divide-x md:divide-line max-md:divide-y max-md:divide-line">
            {CHECKS.map((c, i) => (
              <li key={c.title} className="p-5 lg:p-6">
                <h3 className="flex flex-wrap items-center gap-2 text-base font-medium tracking-[-0.01em] text-ink">
                  {c.title}
                  {i === 0 && (
                    <span className="rounded-full border border-line-2 px-2 py-px text-xs font-normal tracking-normal text-ink-2">
                      Henüz devrede değil
                    </span>
                  )}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">{c.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Landlords */}
      <section aria-labelledby="ev-sahipleri-baslik" className="border-b border-line">
        <div className="shell grid gap-10 py-12 lg:grid-cols-12 lg:gap-8 lg:py-16">
          <div className="lg:col-span-6">
            <h2 id="ev-sahipleri-baslik" className="max-w-[18ch] text-[clamp(1.75rem,3.5vw,2.25rem)] leading-tight text-ink">
              Ev sahibi ya da apart işletmecisi misiniz?
            </h2>
            <p className="mt-4 max-w-[52ch] leading-relaxed text-ink-2">
              Başvurunuz onaylanınca ilanlarınızı kendiniz girersiniz. Öğrenciler sizi doğrudan
              telefonla ya da WhatsApp&apos;tan arar.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/ev-sahipleri#basvuru" className={buttonVariants()}>
                Başvuru yap
              </Link>
              <Link href="/ev-sahipleri#ucretler" className={buttonVariants({ variant: "outline" })}>
                Ücretleri gör
              </Link>
            </div>
          </div>
          <ol className="divide-y divide-line self-end rounded-lg border border-line lg:col-span-5 lg:col-start-8">
            {STEPS.map(([k, v], i) => (
              <li key={k} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2 px-4 py-3.5 text-sm sm:grid-cols-[1.5rem_5.5rem_minmax(0,1fr)]">
                <span aria-hidden="true" className="font-mono text-ink-3">{i + 1}</span>
                <span className="font-medium text-ink">{k}</span>
                <span className="col-start-2 text-ink-2 sm:col-start-3">{v}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="sss" className="border-b border-line">
        <div className="shell grid gap-6 py-12 lg:grid-cols-12 lg:gap-8 lg:py-16">
          <h2 id="sss" className="text-2xl text-ink sm:text-[1.75rem] lg:col-span-4">
            Sık sorulan sorular
          </h2>
          <div className="border-t border-line lg:col-span-8">
            {FAQS.map((item) => (
              <details key={item.q} className="group border-b border-line">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-medium text-ink hover:text-ink-2 [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="h-4 w-4 shrink-0 text-ink-2 transition-transform duration-200 group-open:rotate-45"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M8 2v12M2 8h12" />
                  </svg>
                </summary>
                <p className="max-w-[62ch] pb-5 pr-8 leading-relaxed text-ink-2">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
