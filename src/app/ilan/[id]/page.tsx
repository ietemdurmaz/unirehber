import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PhotoSlot, RailMarks } from "@/app/_ui/PageIntro";
import { ListingPrice, travelText, yesNo } from "@/components/ListingCard";
import { ListingInteractions } from "@/components/ListingInteractions";
import { buttonVariants } from "@/components/ui/button";
import { SITE_NAME } from "@/data/site";
import { fetchListingById, fetchPublicListingById } from "@/lib/listings";
import { TYPE_LABELS, listingType } from "@/lib/listingFilters";
import { truncateDescription } from "@/lib/seo";
import { isUuid } from "@/lib/validation";
import { createClient } from "@/lib/supabase/server";
import { Listing, RoommatePreference } from "@/types/listing";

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
    <div role="alert" className="shell py-16 lg:py-24">
      <h1 className="text-[clamp(1.75rem,4vw,2.5rem)] leading-tight text-ink">{title}</h1>
      <p className="mt-3 max-w-xl text-base text-ink-2 sm:text-lg">{text}</p>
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
  const place = [listing.district, listing.cityName].filter(Boolean).join(", ");
  const typeLabel = TYPE_LABELS[listingType(listing)];
  const lower = (v: string) => v.trim().toLocaleLowerCase("tr-TR");
  const kind =
    lower(listing.subCategory) && lower(listing.subCategory) !== lower(typeLabel)
      ? `${typeLabel}, ${listing.subCategory}`
      : typeLabel;
  // Unknown facts are left out instead of printing "not specified" rows.
  const facts = (
    [
      ["Tür", kind],
      ["Yer", place],
      ["Kampüs", listing.university],
      ["Kampüse ulaşım", travelText(listing)],
      ["Faturalar", isHousing ? yesNo(listing.billsIncluded, "Kiraya dahil", "Kiraya dahil değil") : null],
      ["Eşya", isHousing ? yesNo(listing.furnished, "Eşyalı", "Eşyasız") : null],
      ["Ev arkadaşı", isHousing && listing.roommatePreference ? ROOMMATE_LABEL[listing.roommatePreference] : null],
      [
        "İlan sahibi",
        listing.ownerEduVerified ? <span className="text-ok">.edu.tr doğrulamalı</span> : ".edu.tr doğrulaması yok",
      ],
      ["Yayın tarihi", listing.postedAt],
    ] as [string, React.ReactNode][]
  ).filter(([, v]) => v);

  return (
    <>
      <div className="border-b border-line">
        <div className="shell relative pb-8 pt-6 lg:pb-10">
          <Link
            href={backHref}
            className="inline-flex min-h-8 items-center gap-1.5 text-sm text-ink-2 hover:text-ink max-lg:min-h-11"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M10 3.5 5.5 8l4.5 4.5" />
            </svg>
            İlanlara dön
          </Link>
          <p className="mt-6 flex flex-wrap items-center gap-2 text-sm text-ink-2">
            <span className="rounded border border-line-2 px-1.5 py-px text-xs font-medium text-ink">
              {TYPE_LABELS[listingType(listing)]}
            </span>
            {place}
          </p>
          <h1 className="mt-3 max-w-[30ch] text-[clamp(1.75rem,4.5vw,2.75rem)] leading-[1.1] text-ink">
            {listing.title}
          </h1>
          {listing.university && <p className="mt-3 text-ink-2">{listing.university}</p>}
          <RailMarks />
        </div>
      </div>

      <ListingInteractions
        listingId={listing.id}
        contactPhone={listing.contactPhone}
        main={
          <>
            <PhotoSlot label="[YER TUTUCU: ilan fotoğrafları]" className="aspect-[16/10] w-full" />
            <section aria-labelledby="aciklama" className="mt-10">
              <h2 id="aciklama" className="text-lg text-ink">
                Açıklama
              </h2>
              <p className="mt-3 max-w-[65ch] whitespace-pre-line text-base leading-relaxed text-ink-2 [overflow-wrap:anywhere]">
                {listing.description}
              </p>
            </section>
          </>
        }
        info={
          <>
            <div>
              <p className="text-[13px] text-ink-2">{isHousing ? "Aylık kira" : "Ücret"}</p>
              <ListingPrice listing={listing} className="mt-1 text-2xl tracking-[-0.02em]" />
            </div>

            <dl className="divide-y divide-line border-y border-line text-sm">
              {facts.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 py-2">
                  <dt className="text-ink-2">{k}</dt>
                  <dd
                    className={`[overflow-wrap:anywhere] ${k === "Yayın tarihi" ? "font-mono text-[13px] text-ink" : "text-ink"}`}
                  >
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
            {isHousing && (
              <p className="text-[13px] leading-relaxed text-ink-2">
                Faturaları, depozitoyu ve eşya durumunu ilan sahibine yazılı sor.
              </p>
            )}

            <section aria-labelledby="iletisim" className="rounded-lg border border-line p-4">
              <h2 id="iletisim" className="text-[13px] font-normal tracking-normal text-ink-2">
                İlan sahibi
              </h2>
              <p className="mt-1 text-base font-medium text-ink [overflow-wrap:anywhere]">{listing.contactName}</p>
              <p className="font-mono text-sm tabular-nums text-ink-2">{listing.contactPhone}</p>
            </section>
          </>
        }
      />
    </>
  );
}

export default function IlanDetayPage({ params }: IlanDetayPageProps) {
  return (
    <Suspense
      fallback={
        <div role="status">
          <span className="sr-only">İlan yükleniyor…</span>
          <div aria-hidden="true" className="border-b border-line">
            <div className="shell space-y-4 pb-10 pt-16">
              <div className="h-4 w-40 animate-pulse rounded bg-paper-3" />
              <div className="h-10 w-2/3 animate-pulse rounded bg-paper-3" />
            </div>
          </div>
          <div aria-hidden="true" className="shell py-10">
            <div className="aspect-[16/10] w-full animate-pulse rounded-md bg-paper-3 lg:w-2/3" />
          </div>
        </div>
      }
    >
      <IlanDetayContent params={params} />
    </Suspense>
  );
}