import type { Metadata } from "next";
import { Suspense } from "react";
import { ExplorerParams, ListingExplorer } from "@/components/ListingExplorer";
import { ListingsFallback, PageIntro } from "@/app/_ui/PageIntro";

export const metadata: Metadata = {
  title: "Öğrenciler için part-time iş ilanları",
  description: "Ders saatlerine uyan kafe, mağaza, özel ders ve uzaktan part-time işler.",
};

type Props = { searchParams: Promise<ExplorerParams> };

async function Content({ searchParams }: Props) {
  const params = await searchParams;
  return <ListingExplorer key={JSON.stringify(params)} mode="part-time" params={params} />;
}

export default function IsIlanlariPage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="Part-time iş">
        Ders saatlerine uyan kafe, mağaza, özel ders ve uzaktan işler.
      </PageIntro>
      <Suspense fallback={<ListingsFallback label="İş ilanları yükleniyor…" />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}