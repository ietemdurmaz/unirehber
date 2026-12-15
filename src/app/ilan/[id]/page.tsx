import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListingInteractions } from "@/components/ListingInteractions";
import { formatPrice } from "@/data/pilotData";
import { SITE_NAME } from "@/data/site";
import { fetchListingById, fetchPublicListingById } from "@/lib/listings";
import { truncateDescription } from "@/lib/seo";
import { isUuid } from "@/lib/validation";
import { createClient } from "@/lib/supabase/server";
import { Listing } from "@/types/listing";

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
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">{text}</p>
        <Link
          href="/kesfet"
          className="mt-6 inline-block rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          İlanlara Dön
        </Link>
      </div>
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
        title="İlan Yüklenemedi"
        text="İlan bilgileri alınırken bir sorun oluştu. Lütfen biraz sonra tekrar dene."
      />
    );
  }

  if (!listing) notFound();

  const backHref = listing.category === "part-time" ? "/is-ilanlari" : "/barinma";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href={backHref}
        className="inline-flex items-center text-sm font-semibold text-blue-600 hover:underline"
      >
        ← İlanlara Dön
      </Link>

      <div className="mt-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
            {listing.subCategory} · {listing.cityName}
          </span>
          <span className="text-xs text-slate-400">{listing.postedAt}</span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {listing.title}
        </h1>

        <p className="mt-2 text-xl font-extrabold text-blue-600">
          {formatPrice(listing.price, listing.priceUnit)}
        </p>

        <div className="mt-6 grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700 sm:grid-cols-2">
          <div>
            <span className="block text-xs text-slate-400">Konum</span>
            <strong>
              {listing.cityName} / {listing.district}
            </strong>
          </div>
          <div>
            <span className="block text-xs text-slate-400">Yakın Üniversite</span>
            <strong>{listing.university}</strong>
          </div>
          <div className="sm:col-span-2">
            <span className="block text-xs text-slate-400">Kampüse Ulaşım</span>
            <span>{listing.distanceToCampus}</span>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-base font-bold text-slate-900">İlan Açıklaması</h2>
          <p className="mt-2 whitespace-pre-line leading-relaxed text-slate-600">
            {listing.description}
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            İletişim
          </p>
          <p className="mt-1 text-base font-bold text-slate-900">{listing.contactName}</p>
          <p className="text-sm text-slate-600">{listing.contactPhone}</p>
        </div>

        <ListingInteractions
          listingId={listing.id}
          contactPhone={listing.contactPhone}
        />
      </div>
    </div>
  );
}

export default function IlanDetayPage({ params }: IlanDetayPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <div className="h-80 animate-pulse rounded-3xl border border-slate-200 bg-white" />
        </div>
      }
    >
      <IlanDetayContent params={params} />
    </Suspense>
  );
}
