import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingExplorer } from "@/components/ListingExplorer";
import { ListingsFallback, PageIntro } from "@/app/_ui/PageIntro";

export const metadata: Metadata = {
  title: "Ev, oda ve yurt ilanları",
  description: "Üniversitelere yakın kiralık daire, oda, ev arkadaşı ve yurt ilanları.",
};

type Props = { searchParams: Promise<{ tur?: string }> };

async function Content({ searchParams }: Props) {
  // Old links: ?tur=ev-oda limits to flats/rooms (?tur=yurt is read with the other filters).
  const { tur } = await searchParams;
  return <ListingExplorer mode={tur === "ev-oda" ? "ev-oda" : "barinma"} />;
}

export default function BarinmaPage({ searchParams }: Props) {
  return (
    <>
      <PageIntro title="Ev, oda ve yurt">
        Kampüse yakın daire, oda, ev arkadaşı ve yurt ilanları.
      </PageIntro>
      <div className="shell">
        <Suspense fallback={<div className="py-8"><ListingsFallback /></div>}>
          <Content searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}