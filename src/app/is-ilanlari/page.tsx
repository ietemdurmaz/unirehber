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
    <>
      <PageIntro title="Part-time iş">
        Ders saatlerine uyan kafe, mağaza, özel ders ve uzaktan işler.
      </PageIntro>
      <div className="shell">
        <Suspense fallback={<div className="py-8"><ListingsFallback label="İş ilanları yükleniyor…" /></div>}>
          <Content searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}