import { cacheLife } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { ListingsFallback, PhotoSlot } from "@/app/_ui/PageIntro";
import { HomeSearch } from "@/components/HomeSearch";
import { ListingRow, ListingRowHeader } from "@/components/ListingCard";
import { buttonVariants } from "@/components/ui/button";
import { fetchLatestHousingListings } from "@/lib/listings";
import { cn } from "@/lib/utils";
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
    <>
      <p className="mb-4 text-ink-2">
        {listings === null
          ? "İlanlar şu an yüklenemedi. Biraz sonra tekrar dene."
          : "Henüz yayında ilan yok. Bir ilan şöyle görünecek:"}
      </p>
      <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 border-y border-line py-5 sm:grid-cols-[8rem_minmax(0,1fr)]">
        <PhotoSlot label="[YER TUTUCU: ilan fotoğrafı]" className="row-span-2 aspect-[4/3] w-full text-[10px]" />
        <p className="text-lg font-semibold text-ink">[YER TUTUCU: örnek ilan başlığı]</p>
        <dl className="col-span-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[15px] sm:col-span-1 sm:col-start-2 sm:grid-cols-4">
          {[
            ["Kira", "[YER TUTUCU] ₺ / ay"],
            ["Kampüse", "[YER TUTUCU] dk yürüme ya da otobüs"],
            ["Faturalar", "Dahil ya da hariç"],
            ["Eşya", "Eşyalı ya da eşyasız"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm text-ink-2">{k}</dt>
              <dd className="tabular-nums text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-3 text-sm text-ink-2">
        İlan sahibi .edu.tr adresini doğruladığında satırda “.edu.tr doğrulamalı” yazacak. Bu kontrol
        henüz devrede değil.
      </p>
    </>
  );
}

export default function HomePage() {
  return (
    <>
      {/* Hero: asymmetric two columns */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14 lg:py-20">
          <div className="flex flex-col justify-between gap-10">
            <div>
              <h1 className="max-w-[18ch] text-[clamp(2.25rem,5.5vw,3.75rem)] font-bold leading-[1.05] text-ink">
                Kampüsüne yakın ev ve ev arkadaşını doğrudan bul
              </h1>
              <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-ink-2">
                İlanları, başvurusu incelenen ev sahipleri ve apartlar verir. İlan
                sahibini telefonla ya da WhatsApp&apos;tan doğrudan ararsın. Bakmak için üye olman gerekmez.
              </p>
            </div>
            <HomeSearch />
          </div>
          <PhotoSlot
            label="[YER TUTUCU: doğal ışıklı öğrenci dairesi fotoğrafı]"
            className="aspect-[4/3] w-full rounded-md text-sm lg:aspect-auto lg:min-h-[28rem]"
          />
        </div>
      </section>

      {/* Directory preview: full width, newspaper rhythm */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-3">
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">Son eklenen ilanlar</h2>
          <Link href="/kesfet" className="text-[15px] font-medium text-accent underline hover:text-accent-hover">
            Bütün ilanlar
          </Link>
        </div>
        <div className="mt-2">
          <Suspense fallback={<ListingsFallback />}>
            <LatestListings />
          </Suspense>
        </div>
      </section>

      {/* Checks: narrow heading column, ruled numbered list */}
      <section className="border-t border-line bg-paper-2">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16 lg:py-20">
          <div>
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">Neyi kontrol ediyoruz?</h2>
            <p className="mt-3 max-w-sm leading-relaxed text-ink-2">
              Neyin yapıldığını ve neyin henüz yapılmadığını açıkça yazıyoruz.
            </p>
            <Link href="/guvenlik" className="mt-4 inline-block text-[15px] font-medium text-accent underline hover:text-accent-hover">
              Güvenlik sayfası
            </Link>
          </div>
          <ol className="border-t border-ink">
            {CHECKS.map((c, i) => (
              <li
                key={c.title}
                className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 border-b border-line py-6 sm:grid-cols-[4.5rem_minmax(0,1fr)]"
              >
                <span aria-hidden="true" className="font-display text-2xl font-semibold tabular-nums text-ink-2 sm:text-3xl">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-ink">{c.title}</h3>
                  <p className="mt-1.5 max-w-[60ch] leading-relaxed text-ink-2">{c.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* B2B band: dark, wide, two unequal columns */}
      <section className="on-ink bg-ink text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:py-20">
          <div>
            <h2 className="max-w-[20ch] text-3xl font-bold leading-tight sm:text-4xl">
              Ev sahibi ya da apart işletmecisi misiniz?
            </h2>
            <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-[#d4d4d8]">
              Başvurunuz onaylanınca ilanlarınızı kendiniz girersiniz. Öğrenciler sizi doğrudan
              telefonla ya da WhatsApp&apos;tan arar.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/ev-sahipleri#basvuru" className={cn(buttonVariants(), "bg-white text-ink hover:bg-paper-2")}>
                Başvuru yap
              </Link>
              <Link
                href="/ev-sahipleri#ucretler"
                className={cn(buttonVariants({ variant: "outline" }), "border-[#52525b] bg-transparent text-white hover:border-white")}
              >
                Ücretleri gör
              </Link>
            </div>
          </div>
          <dl className="border-t border-[#3f3f46] text-[15px]">
            {[
              ["Başvuru", "Ad, telefon ve kısa açıklamanızı ekibimiz inceler."],
              ["Yayın", "Onaydan sonra ilanınızı kendiniz eklersiniz."],
              ["Ücret", "Tutarlar kesinleşince Ev Sahipleri sayfasında yazacak."],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 border-b border-[#3f3f46] py-4">
                <dt className="text-[#a1a1aa]">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* FAQ: single narrow column, thin rules */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-20">
        <h2 className="text-2xl font-bold text-ink sm:text-3xl">Sık sorulan sorular</h2>
        <div className="mt-6 border-t border-line">
          {FAQS.map((item) => (
            <details key={item.q} className="group border-b border-line">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-medium text-ink [&::-webkit-details-marker]:hidden">
                {item.q}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-4 w-4 shrink-0 text-ink-2 transition-transform group-open:rotate-45"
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
      </section>
    </>
  );
}
