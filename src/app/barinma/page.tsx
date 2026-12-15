import { Suspense } from "react";
import { ListingExplorer } from "@/components/ListingExplorer";

interface BarinmaPageProps {
  searchParams: Promise<{ sehir?: string; tur?: string }>;
}

async function BarinmaContent({ searchParams }: BarinmaPageProps) {
  const params = await searchParams;
  return (
    <ListingExplorer
      mode="barinma"
      initialCity={params.sehir || "all"}
      initialType={params.tur || "all"}
    />
  );
}

export default function BarinmaPage({ searchParams }: BarinmaPageProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Kiralık Ev, Oda &amp; Yurt İlanları
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          6 pilot şehirdeki üniversitelere yakın kiralık ev, ev arkadaşı ve yurt seçeneklerini
          filtrele.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            İlanlar yükleniyor...
          </div>
        }
      >
        <BarinmaContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
