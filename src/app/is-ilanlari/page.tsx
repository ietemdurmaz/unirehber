import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingExplorer } from "@/components/ListingExplorer";
import { ListingsFallback, PageIntro } from "@/app/_ui/PageIntro";

export const metadata: Metadata = {
  title: "Öğrenciler için part-time iş ilanları",
  description: "Ders saatlerine uyan kafe, mağaza, özel ders ve uzaktan part-time işler.",
};

type Props = { searchParams: Promise<unknown> };

async function Content({ searchParams }: Props) {
  // Awaited so the filters render on the server; the explorer reads the values from the URL.
  await searchParams;
  return <ListingExplorer mode="part-time" />;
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