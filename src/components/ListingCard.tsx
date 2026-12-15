import Link from "next/link";
import { formatPrice } from "@/data/pilotData";
import { Listing } from "@/types/listing";

const CATEGORY_META: Record<
  Listing["category"],
  { label: string; colorClass: string }
> = {
  "ev-oda": {
    label: "Kiralık Ev / Oda",
    colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  yurt: {
    label: "Yurt / Apart",
    colorClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  "part-time": {
    label: "Part-Time İş",
    colorClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
};

export function ListingCard({ listing }: { listing: Listing }) {
  const meta = CATEGORY_META[listing.category];

  return (
    <Link
      href={`/ilan/${listing.id}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.colorClass}`}
          >
            {meta.label} · {listing.subCategory}
          </span>
          <span className="text-xs text-slate-400">{listing.postedAt}</span>
        </div>

        <h3 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-indigo-600">
          {listing.title}
        </h3>

        <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">{listing.summary}</p>

        <div className="mt-4 space-y-1 text-xs text-slate-500">
          <p>
            <span className="font-medium text-slate-700">{listing.cityName}</span> ·{" "}
            {listing.district}
          </p>
          <p>{listing.university}</p>
          <p className="text-slate-400">{listing.distanceToCampus}</p>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {listing.features.slice(0, 3).map((feature) => (
            <span
              key={feature}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
            >
              {feature}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-base font-bold text-slate-900">
          {formatPrice(listing.price, listing.priceUnit)}
        </span>
        <span className="text-xs font-semibold text-indigo-600 group-hover:underline">
          Detayları Gör →
        </span>
      </div>
    </Link>
  );
}
