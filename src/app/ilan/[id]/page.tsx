import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingInteractions } from "@/components/ListingInteractions";
import { formatPrice, getListingById, SAMPLE_LISTINGS } from "@/data/pilotData";

export function generateStaticParams() {
  return SAMPLE_LISTINGS.map((item) => ({ id: item.id }));
}

export default async function IlanDetayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = getListingById(id);

  if (!listing) {
    notFound();
  }

  const backHref = listing.category === "part-time" ? "/is-ilanlari" : "/barinma";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href={backHref}
        className="inline-flex items-center text-sm font-medium text-indigo-600 hover:underline"
      >
        ← İlanlara Dön
      </Link>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {listing.subCategory} · {listing.cityName}
          </span>
          <span className="text-xs text-slate-400">{listing.postedAt}</span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {listing.title}
        </h1>

        <p className="mt-2 text-xl font-bold text-indigo-600">
          {formatPrice(listing.price, listing.priceUnit)}
        </p>

        <div className="mt-6 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-700 sm:grid-cols-2">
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
          <p className="mt-2 leading-relaxed text-slate-600">{listing.description}</p>
        </div>

        <div className="mt-6">
          <h2 className="text-base font-bold text-slate-900">Öne Çıkan Özellikler</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {listing.features.map((feature) => (
              <span
                key={feature}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
              >
                {feature}
              </span>
            ))}
          </div>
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
