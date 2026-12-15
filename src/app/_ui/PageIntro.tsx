export function PageIntro({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 max-w-2xl">
      <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] text-ink">{title}</h1>
      {children && <p className="mt-3 text-lg leading-relaxed text-ink-2">{children}</p>}
    </div>
  );
}

/** Same footprint as the listing grid so the swap to real results does not jump. */
export function ListingsFallback({ label = "İlanlar yükleniyor…" }: { label?: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-56 animate-pulse rounded-md border border-line bg-surface" />
        ))}
      </div>
    </div>
  );
}
