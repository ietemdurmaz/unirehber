import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/data/pilotData";
import { Listing } from "@/types/listing";

const CATEGORY_IMAGE: Record<Listing["category"], string> = {
  "ev-oda": "/images/cat-apartment.jpg",
  yurt: "/images/cat-dorm.jpg",
  "part-time": "/images/cat-parttime.jpg",
};

const CATEGORY_LABEL: Record<Listing["category"], string> = {
  "ev-oda": "Ev & Oda",
  yurt: "Yurt & Apart",
  "part-time": "Part-Time",
};

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      href={`/ilan/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <Image
          src={CATEGORY_IMAGE[listing.category]}
          alt={listing.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-xs">
          {CATEGORY_LABEL[listing.category]} · {listing.subCategory}
        </span>
        <span className="absolute bottom-3 right-3 rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-bold text-white shadow-xs">
          {formatPrice(listing.price, listing.priceUnit)}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-800">
              {listing.cityName} · {listing.district}
            </span>
            <span>{listing.postedAt}</span>
          </div>

          <h3 className="mt-1.5 line-clamp-2 text-[15px] font-bold leading-snug text-slate-900 group-hover:text-blue-600">
            {listing.title}
          </h3>

          <p className="mt-1.5 line-clamp-1 text-xs text-slate-500">
            {listing.university} · {listing.distanceToCampus}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold">
          <span className="text-emerald-700">✓ Doğrulanmış İlan</span>
          <span className="text-blue-600 group-hover:underline">Detaylar →</span>
        </div>
      </div>
    </Link>
  );
}
