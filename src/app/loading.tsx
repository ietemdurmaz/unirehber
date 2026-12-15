import { ListingsFallback } from "@/app/_ui/PageIntro";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <div aria-hidden="true" className="mb-8 h-12 w-2/3 max-w-md animate-pulse rounded-sm bg-line" />
      <ListingsFallback label="Sayfa yükleniyor…" />
    </div>
  );
}
