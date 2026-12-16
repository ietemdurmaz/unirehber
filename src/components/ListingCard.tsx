import Link from "next/link";
import { PhotoSlot } from "@/app/_ui/PageIntro";
import { formatPrice } from "@/data/pilotData";
import { TYPE_LABELS, listingType } from "@/lib/listingFilters";
import { formatTravel } from "@/lib/validation";
import { Listing } from "@/types/listing";

const COLS =
  "xl:grid-cols-[4.5rem_minmax(0,1fr)_7rem_7rem_5.75rem_5.75rem] xl:items-center xl:gap-x-3";

/** Column labels for the directory list; hidden on phones where each row labels its own facts. */
export function ListingRowHeader() {
  return (
    <div
      aria-hidden="true"
      className={`hidden border-b border-ink py-2 text-xs font-medium text-ink-2 xl:grid ${COLS}`}
    >
      <span>Fotoğraf</span>
      <span>İlan</span>
      <span className="text-right">Kira</span>
      <span>Kampüse</span>
      <span>Faturalar</span>
      <span>Eşya</span>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-1.5 xl:block">
      <dt className="text-ink-2 xl:sr-only">{label}:</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}

const UNKNOWN = <span className="text-ink-3">Belirtilmedi</span>;

/** Travel time from the structured columns, else the older free-text field. */
export function travelText(listing: Listing): string {
  if (listing.travelMinutes !== null && listing.travelMode !== null) {
    return formatTravel(listing.travelMinutes, listing.travelMode);
  }
  return listing.distanceToCampus;
}

export const yesNo = (value: boolean | null, yes: string, no: string) =>
  value === null ? null : value ? yes : no;

export function ListingRow({ listing }: { listing: Listing }) {
  const place = [listing.district, listing.cityName].filter(Boolean).join(", ");
  const type = TYPE_LABELS[listingType(listing)];
  const isHousing = listing.category !== "part-time";

  return (
    <li className={`relative grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 border-b border-line py-5 ${COLS}`}>
      <PhotoSlot label="[YER TUTUCU: ilan fotoğrafı]" className="aspect-[4/3] w-full text-[10px]" />

      <div className="min-w-0">
        <p className="text-sm text-ink-2">
          {type} · {place}
        </p>
        <h3 className="mt-0.5 text-lg font-semibold leading-snug text-ink">
          <Link
            href={`/ilan/${listing.id}`}
            className="after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
          >
            {listing.title}
          </Link>
        </h3>
        {listing.university && <p className="mt-0.5 truncate text-sm text-ink-2">{listing.university}</p>}
        {listing.ownerEduVerified && <p className="mt-1 text-sm text-ok">.edu.tr doğrulamalı</p>}
      </div>

      <dl className="col-span-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[15px] sm:grid-cols-4 xl:contents">
        <div className="col-span-2 sm:col-span-1 xl:text-right">
          <dt className="sr-only">{isHousing ? "Kira" : "Ücret"}</dt>
          <dd className="font-semibold tabular-nums text-ink">
            {formatPrice(listing.price, listing.priceUnit)}
          </dd>
        </div>
        <Fact label="Kampüse">
          <span className="tabular-nums">{travelText(listing) || UNKNOWN}</span>
        </Fact>
        <Fact label="Faturalar">
          {isHousing ? (yesNo(listing.billsIncluded, "Dahil", "Hariç") ?? UNKNOWN) : "—"}
        </Fact>
        <Fact label="Eşya">
          {isHousing ? (yesNo(listing.furnished, "Eşyalı", "Eşyasız") ?? UNKNOWN) : "—"}
        </Fact>
      </dl>
    </li>
  );
}
