import { Suspense } from "react";
import { ListingExplorer } from "@/components/ListingExplorer";

interface IsIlanlariPageProps {
  searchParams: Promise<{ sehir?: string }>;
}

async function IsIlanlariContent({ searchParams }: IsIlanlariPageProps) {
  const params = await searchParams;
  return <ListingExplorer mode="part-time" initialCity={params.sehir || "all"} />;
}

export default function IsIlanlariPage({ searchParams }: IsIlanlariPageProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Öğrenciler İçin Part-Time İş İlanları
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Ders programına uyumlu kafe, mağaza, özel ders ve uzaktan çalışma fırsatları.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            İş ilanları yükleniyor...
          </div>
        }
      >
        <IsIlanlariContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
