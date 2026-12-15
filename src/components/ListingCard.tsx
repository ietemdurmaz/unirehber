import Link from "next/link";
import { formatPrice } from "@/data/pilotData";
import { Listing } from "@/types/listing";

const CATEGORY_LABEL: Record<Listing["category"], string> = {
  "ev-oda": "Ev / Oda",
  yurt: "Yurt / Apart",
  "part-time": "Part-Time",
};

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      href={`/ilan/${listing.id}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition hover:border-slate-300 hover:shadow-md"
    >
      <div>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-500">
            {CATEGORY_LABEL[listing.category]} · {listing.cityName}
          </span>
          <span className="text-slate-400">{listing.postedAt}</span>
        </div>

        <h3 className="mt-2.5 text-base font-semibold leading-snug text-slate-900 group-hover:text-indigo-600">
          {listing.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">{listing.summary}</p>

        <p className="mt-3 text-xs text-slate-400">
          {listing.university} · {listing.distanceToCampus}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <span className="text-base font-bold text-slate-900">
          {formatPrice(listing.price, listing.priceUnit)}
        </span>
        <span className="text-xs font-semibold text-slate-500 transition group-hover:text-slate-900">
          İncele →
        </span>
      </div>
    </Link>
  );
}
