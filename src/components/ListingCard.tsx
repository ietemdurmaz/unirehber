import Link from "next/link";
import { formatPrice } from "@/data/pilotData";
import { Listing } from "@/types/listing";

const CATEGORY_LABEL: Record<Listing["category"], string> = {
  "ev-oda": "Ev ve oda",
  yurt: "Yurt ve apart",
  "part-time": "Part-time iş",
};

export function ListingCard({ listing }: { listing: Listing }) {
  // Listings carry no photos yet; a stock image would misrepresent the place, so the card is type-led.
  const place = [listing.cityName, listing.district].filter(Boolean).join(", ");
  const campus = [listing.university, listing.distanceToCampus].filter(Boolean).join(", ");

  return (
    <Link
      href={`/ilan/${listing.id}`}
      className="group flex h-full flex-col rounded-md border border-line bg-surface p-4 transition-colors hover:border-ink sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-sm bg-placard px-2 py-0.5 text-sm font-semibold text-ink">
          {CATEGORY_LABEL[listing.category] ?? listing.category}
        </span>
        {listing.postedAt && (
          <span className="shrink-0 text-sm tabular-nums text-ink-3">{listing.postedAt}</span>
        )}
      </div>

      <h3 className="mt-3 line-clamp-2 font-display text-2xl text-ink group-hover:underline">
        {listing.title}
      </h3>
      {listing.subCategory && <p className="mt-1 text-sm text-ink-2">{listing.subCategory}</p>}

      <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
        {place && (
          <>
            <dt className="text-ink-3">Yer</dt>
            <dd className="truncate text-ink">{place}</dd>
          </>
        )}
        {campus && (
          <>
            <dt className="text-ink-3">Okul</dt>
            <dd className="truncate text-ink">{campus}</dd>
          </>
        )}
      </dl>

      <div className="mt-auto pt-5">
        <p className="border-t border-line pt-3 font-display text-2xl tabular-nums text-ink">
          {formatPrice(listing.price, listing.priceUnit)}
        </p>
      </div>
    </Link>
  );
}
