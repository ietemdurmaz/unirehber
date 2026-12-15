import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingExplorer } from "@/components/ListingExplorer";
import { ListingsFallback, PageIntro } from "@/app/_ui/PageIntro";

export const metadata: Metadata = {
  title: "Kiralık ev, oda ve yurt ilanları",
  description:
    "6 pilot şehirde üniversitelere yakın kiralık ev, oda, ev arkadaşı ve yurt ilanları.",
};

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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="Kiralık ev, oda ve yurt">
        6 pilot şehirde üniversitelere yakın ev, oda, ev arkadaşı ve yurt ilanları.
      </PageIntro>
      <Suspense fallback={<ListingsFallback />}>
        <BarinmaContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
