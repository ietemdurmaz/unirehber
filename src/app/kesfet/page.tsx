import type { Metadata } from "next";
import { Suspense } from "react";
import { ExplorerParams, ListingExplorer } from "@/components/ListingExplorer";
import { ListingsFallback, PageIntro } from "@/app/_ui/PageIntro";

export const metadata: Metadata = {
  title: "İlanlar",
  description:
    "Kampüse yakın daire, oda, ev arkadaşı, yurt ve part-time iş ilanları. Şehre, kampüse ve bütçeye göre süz.",
};

type Props = { searchParams: Promise<ExplorerParams> };

async function Content({ searchParams }: Props) {
  const params = await searchParams;
  return <ListingExplorer key={JSON.stringify(params)} mode="all" params={params} />;
}

export default function KesfetPage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="İlanlar">
        Şehri, kampüsü ve bütçeni seç. Üye olmadan bakabilirsin.
      </PageIntro>
      <Suspense fallback={<ListingsFallback />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}