import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingExplorer } from "@/components/ListingExplorer";
import { ListingsFallback, PageIntro } from "@/app/_ui/PageIntro";

export const metadata: Metadata = {
  title: "Öğrenciler için part-time iş ilanları",
  description:
    "6 pilot şehirde ders saatlerine uyan kafe, mağaza, özel ders ve uzaktan part-time işler.",
};

interface IsIlanlariPageProps {
  searchParams: Promise<{ sehir?: string }>;
}

async function IsIlanlariContent({ searchParams }: IsIlanlariPageProps) {
  const params = await searchParams;
  return <ListingExplorer mode="part-time" initialCity={params.sehir || "all"} />;
}

export default function IsIlanlariPage({ searchParams }: IsIlanlariPageProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="Part-time iş ilanları">
        Ders saatlerine uyan kafe, mağaza, özel ders ve uzaktan işler.
      </PageIntro>
      <Suspense fallback={<ListingsFallback label="İş ilanları yükleniyor…" />}>
        <IsIlanlariContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
