import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingExplorer } from "@/components/ListingExplorer";
import { ListingsFallback, PageIntro } from "@/app/_ui/PageIntro";

export const metadata: Metadata = {
  title: "İlanlar",
  description:
    "Kampüse yakın daire, oda, ev arkadaşı, yurt ve part-time iş ilanları. Şehre, kampüse ve bütçeye göre süz.",
};

type Props = { searchParams: Promise<unknown> };

async function Content({ searchParams }: Props) {
  // Awaited so the filters render on the server; the explorer reads the values from the URL.
  await searchParams;
  return <ListingExplorer mode="all" />;
}

export default function KesfetPage({ searchParams }: Props) {
  return (
    <>
      <PageIntro title="İlanlar">
        Şehri, kampüsü ve bütçeni seç. Üye olmadan bakabilirsin.
      </PageIntro>
      <div className="shell">
        <Suspense fallback={<div className="py-8"><ListingsFallback /></div>}>
          <Content searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}