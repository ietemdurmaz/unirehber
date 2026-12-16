import { cn } from "@/lib/utils";

export function PageIntro({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-10 max-w-2xl">
      <h1 className="text-[clamp(2rem,4.5vw,2.75rem)] font-bold leading-[1.1] text-ink">{title}</h1>
      {children && <p className="mt-3 text-lg leading-relaxed text-ink-2">{children}</p>}
    </div>
  );
}

/** Visible stand-in for a photo we do not have yet. Never replaced by stock imagery. */
export function PhotoSlot({ label, className }: { label: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "flex items-center justify-center border border-line bg-paper-2 p-3 text-center text-xs leading-snug text-ink-2",
        className
      )}
    >
      <span aria-hidden="true">{label}</span>
    </div>
  );
}

/** Same footprint as the listing rows so the swap to real results does not jump. */
export function ListingsFallback({ label = "İlanlar yükleniyor…" }: { label?: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="border-t border-line">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-28 animate-pulse border-b border-line bg-paper-2/60" />
        ))}
      </div>
    </div>
  );
}
