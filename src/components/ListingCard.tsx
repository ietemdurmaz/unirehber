import Link from "next/link";
import { PhotoSlot } from "@/app/_ui/PageIntro";
import { PRICE_UNIT_LABEL } from "@/data/pilotData";
import { TYPE_LABELS, listingType } from "@/lib/listingFilters";
import { formatTravel } from "@/lib/validation";
import { Listing } from "@/types/listing";

const COLS = "sm:grid-cols-[7.5rem_minmax(0,1fr)_auto]";

/** Column labels for the directory list; phones read each row on its own. */
export function ListingRowHeader() {
  return (
    <div
      aria-hidden="true"
      className={`hidden gap-x-4 border-b border-line py-2 font-mono text-xs text-ink-3 sm:grid ${COLS}`}
    >
      <span>Fotoğraf</span>
      <span>İlan</span>
      <span className="text-right">Ücret</span>
    </div>
  );
}

export function ListingPrice({ listing, className }: { listing: Pick<Listing, "price" | "priceUnit">; className?: string }) {
  return (
    <p className={className}>
      <span className="font-mono font-medium tabular-nums text-ink">
        {new Intl.NumberFormat("tr-TR").format(listing.price)}
      </span>
      <span className="font-medium text-ink"> ₺</span>
      <span className="text-ink-3"> / {PRICE_UNIT_LABEL[listing.priceUnit]}</span>
    </p>
  );
}

/** Travel time from the structured columns, else the older free-text field. */
export function travelText(listing: Listing): string {
  if (listing.travelMinutes !== null && listing.travelMode !== null) {
    return formatTravel(listing.travelMinutes, listing.travelMode);
  }
  return listing.distanceToCampus;
}

export const yesNo = (value: boolean | null, yes: string, no: string) =>
  value === null ? null : value ? yes : no;

/** One scannable row. Only facts the listing actually has are shown; unknown ones are left out. */
export function ListingRow({ listing }: { listing: Listing }) {
  const place = [listing.district, listing.cityName].filter(Boolean).join(", ");
  const type = TYPE_LABELS[listingType(listing)];
  const isHousing = listing.category !== "part-time";
  const travel = travelText(listing);
  const bills = isHousing ? yesNo(listing.billsIncluded, "Faturalar dahil", "Faturalar hariç") : null;
  const furniture = isHousing ? yesNo(listing.furnished, "Eşyalı", "Eşyasız") : null;

  return (
    <li className="group relative border-b border-line">
      <div className={`grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 gap-y-1 py-4 ${COLS} sm:items-start`}>
        <PhotoSlot
          compact
          label="[YER TUTUCU: ilan fotoğrafı]"
          className="row-span-2 aspect-[4/3] w-full sm:row-span-1"
        />

        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-2">
            <span className="rounded border border-line-2 px-1.5 py-px text-xs font-medium text-ink">{type}</span>
            {place && <span className="min-w-0 truncate">{place}</span>}
          </p>
          <h3 className="mt-1.5 text-base font-medium leading-snug tracking-[-0.01em] text-ink">
            <Link
              href={`/ilan/${listing.id}`}
              className="after:absolute after:inset-0 group-hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent"
            >
              {listing.title}
            </Link>
          </h3>
          {(listing.university || travel || bills || furniture) && (
            <p className="mt-1 flex flex-wrap gap-x-3 text-[13px] text-ink-2">
              {listing.university && <span className="min-w-0 truncate">{listing.university}</span>}
              {travel && <span className="tabular-nums text-ink">{travel}</span>}
              {bills && <span>{bills}</span>}
              {furniture && <span>{furniture}</span>}
            </p>
          )}
          {listing.ownerEduVerified && <p className="mt-1 text-[13px] text-ok">.edu.tr doğrulamalı</p>}
        </div>

        <ListingPrice listing={listing} className="col-start-2 text-sm sm:col-start-3 sm:row-start-1 sm:pt-6 sm:text-right" />
      </div>
    </li>
  );
}
