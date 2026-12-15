import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingExplorer } from "@/components/ListingExplorer";
import { ListingsFallback, PageIntro } from "@/app/_ui/PageIntro";

export const metadata: Metadata = {
  title: "Tüm ilanlar",
  description:
    "6 pilot şehirdeki ev, yurt ve part-time iş ilanları. Üye olmadan bakabilirsin.",
};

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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="Tüm ilanlar">
        Ev, yurt ve iş ilanlarını şehre ve fiyata göre sırala. Üye olmadan bakabilirsin.
      </PageIntro>
      <Suspense fallback={<ListingsFallback />}>
        <KesfetContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
