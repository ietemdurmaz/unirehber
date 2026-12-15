import { Suspense } from "react";
import { ListingExplorer } from "@/components/ListingExplorer";

interface KesfetPageProps {
  searchParams: Promise<{ sehir?: string; tur?: string }>;
}

async function KesfetContent({ searchParams }: KesfetPageProps) {
  const params = await searchParams;
  return (
    <ListingExplorer
      mode="all"
      initialCity={params.sehir || "all"}
      initialType={params.tur || "all"}
    />
  );
}

export default function KesfetPage({ searchParams }: KesfetPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
          Keşfet
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Tüm Barınma ve Part-Time İlanları
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Oturum açmadan tüm ilanları inceleyebilir, şehir ve fiyata göre sıralayabilirsin.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            İlanlar yükleniyor...
          </div>
        }
      >
        <KesfetContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
