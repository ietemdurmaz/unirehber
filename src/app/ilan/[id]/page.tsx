import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PhotoSlot } from "@/app/_ui/PageIntro";
import { travelText, yesNo } from "@/components/ListingCard";
import { ListingInteractions } from "@/components/ListingInteractions";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/data/pilotData";
import { SITE_NAME } from "@/data/site";
import { fetchListingById, fetchPublicListingById } from "@/lib/listings";
import { TYPE_LABELS, listingType } from "@/lib/listingFilters";
import { truncateDescription } from "@/lib/seo";
import { isUuid } from "@/lib/validation";
import { createClient } from "@/lib/supabase/server";
import { Listing, RoommatePreference } from "@/types/listing";

const ASK = "Belirtilmedi, ilan sahibine sor";
const ROOMMATE_LABEL: Record<RoommatePreference, string> = {
  kadin: "Kadın",
  erkek: "Erkek",
  farketmez: "Fark etmez",
};

interface IlanDetayPageProps {
  params: Promise<{ id: string }>;
}

const NOINDEX = { index: false, follow: false } as const;

// Cached so crawlers do not hit the DB per request; a throw is not cached, so failures retry.
async function getPublicListing(id: string): Promise<Listing | null> {
  "use cache";
  cacheLife("minutes");
  return fetchPublicListingById(id);
}

// Metadata uses the anon view only: pending/non-public listings (visible to owner/staff via
// session in the page body) get noindex and a generic title, so nothing private leaks.
export async function generateMetadata({ params }: IlanDetayPageProps): Promise<Metadata> {
  const { id } = await params;
  let listing: Listing | null = null;
  try {
    // Non-UUIDs skip the cache so arbitrary URLs cannot grow it.
    if (isUuid(id)) listing = await getPublicListing(id);
  } catch (err) {
    console.error("listing metadata query failed", err instanceof Error ? err.message : err);
  }
  if (!listing) return { title: "İlan", robots: NOINDEX };

  const title = `${listing.title} - ${listing.cityName}`;
  const description = truncateDescription(listing.summary);
  const path = `/ilan/${listing.id}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: { index: true, follow: true },
    openGraph: { type: "website", title, description, url: path, siteName: SITE_NAME },
  };
}

function MessageCard({ title, text }: { title: string; text: string }) {
  return (
    <div role="alert" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold text-ink">{title}</h1>
      <p className="mt-3 max-w-xl text-lg text-ink-2">{text}</p>
      <Link href="/kesfet" className={`${buttonVariants({ variant: "outline" })} mt-6`}>
        İlanlara dön
      </Link>
    </div>
  );
}

async function IlanDetayContent({ params }: IlanDetayPageProps) {
  const { id } = await params;
  // Session-aware client so RLS also lets owners/staff open their pending listings.
  // Created outside try: cookies() must be allowed to postpone rendering under PPR.
  const supabase = await createClient();
  let listing: Listing | null;
  try {
    listing = await fetchListingById(supabase, id);
  } catch (err) {
    console.error("listing detail query failed", err instanceof Error ? err.message : err);
    return (
      <MessageCard
        title="İlan yüklenemedi"
        text="İlan bilgileri alınırken bir sorun oluştu. Biraz sonra tekrar dene."
      />
    );
  }

  if (!listing) notFound();

  const backHref = listing.category === "part-time" ? "/is-ilanlari" : "/barinma";
  const isHousing = listing.category !== "part-time";
  const facts: [string, React.ReactNode][] = [
    [isHousing ? "Aylık kira" : "Ücret", formatPrice(listing.price, listing.priceUnit)],
    ["Tür", [TYPE_LABELS[listingType(listing)], listing.subCategory].filter((v, i, a) => v && a.indexOf(v) === i).join(" · ")],
    ["Yer", [listing.district, listing.cityName].filter(Boolean).join(", ")],
    ["Kampüs", listing.university],
    ["Kampüse ulaşım", travelText(listing) || "Belirtilmedi"],
    ...(isHousing
      ? ([
          ["Faturalar", yesNo(listing.billsIncluded, "Kiraya dahil", "Kiraya dahil değil") ?? ASK],
          ["Eşya", yesNo(listing.furnished, "Eşyalı", "Eşyasız") ?? ASK],
          ["Ev arkadaşı", listing.roommatePreference ? ROOMMATE_LABEL[listing.roommatePreference] : ASK],
        ] as [string, React.ReactNode][])
      : []),
    [
      "İlan sahibi",
      listing.ownerEduVerified ? (
        <span className="text-ok">.edu.tr doğrulamalı</span>
      ) : (
        ".edu.tr doğrulaması yok"
      ),
    ],
    ["Yayın tarihi", listing.postedAt],
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <Link href={backHref} className="text-[15px] text-accent underline hover:text-accent-hover">
        İlanlara dön
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <div className="min-w-0">
          <h1 className="text-[clamp(1.75rem,4vw,2.5rem)] font-bold leading-[1.15] text-ink">
            {listing.title}
          </h1>
          <PhotoSlot
            label="[YER TUTUCU: ilan fotoğrafları]"
            className="mt-6 aspect-[16/10] w-full rounded-md text-sm"
          />
          <section aria-labelledby="aciklama" className="mt-8">
            <h2 id="aciklama" className="text-xl font-semibold text-ink">
              Açıklama
            </h2>
            <p className="mt-3 max-w-[65ch] whitespace-pre-line text-[17px] leading-relaxed text-ink-2">
              {listing.description}
            </p>
          </section>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <dl className="border-t border-ink text-[15px]">
            {facts.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-3 border-b border-line py-3">
                <dt className="text-ink-2">{k}</dt>
                <dd className={k === "Aylık kira" || k === "Ücret" ? "font-semibold tabular-nums text-ink" : "text-ink"}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby="iletisim" className="mt-6">
            <h2 id="iletisim" className="font-sans text-sm font-medium tracking-normal text-ink-2">
              İlan sahibi
            </h2>
            <p className="mt-1 text-lg font-semibold text-ink">{listing.contactName}</p>
            <p className="tabular-nums text-ink-2">{listing.contactPhone}</p>
          </section>

          <ListingInteractions listingId={listing.id} contactPhone={listing.contactPhone} />
        </aside>
      </div>
    </div>
  );
}

export default function IlanDetayPage({ params }: IlanDetayPageProps) {
  return (
    <Suspense
      fallback={
        <div role="status" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <span className="sr-only">İlan yükleniyor…</span>
          <div aria-hidden="true" className="h-10 w-2/3 animate-pulse rounded bg-paper-2" />
          <div aria-hidden="true" className="mt-6 aspect-[16/10] w-full max-w-3xl animate-pulse rounded-md bg-paper-2" />
        </div>
      }
    >
      <IlanDetayContent params={params} />
    </Suspense>
  );
}