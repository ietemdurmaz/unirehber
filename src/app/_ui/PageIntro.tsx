import { cn } from "@/lib/utils";

/** Small plus mark where a band edge meets the page rail; desktop only, purely decorative. */
export function RailMarks() {
  return (
    <>
      {(["-left-[5px]", "-right-[5px]"] as const).map((side) => (
        <svg
          key={side}
          aria-hidden="true"
          viewBox="0 0 9 9"
          className={cn("absolute -bottom-[5px] hidden h-[9px] w-[9px] text-line-strong lg:block", side)}
        >
          <path d="M4.5 0v9M0 4.5h9" stroke="currentColor" strokeWidth="1" />
        </svg>
      ))}
    </>
  );
}

/** Page header band: title and one plain sentence, ruled off from the content below. */
export function PageIntro({
  title,
  children,
  actions,
}: {
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="border-b border-line">
      <div className="shell relative flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pb-8 pt-10 lg:pb-10 lg:pt-14">
        <div className="max-w-2xl">
          <h1 className="text-[clamp(2rem,5vw,3rem)] leading-[1.05] text-ink">{title}</h1>
          {children && <p className="mt-3 text-base leading-relaxed text-ink-2 sm:text-lg">{children}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        <RailMarks />
      </div>
    </div>
  );
}

/** Full-bleed band with a heading column (4/12) and a content column (8/12) on desktop. */
export function Section({
  id,
  title,
  intro,
  children,
  muted = false,
  className,
}: {
  id: string;
  title: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
  muted?: boolean;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-baslik`}
      className={cn("scroll-mt-20 border-b border-line", muted && "bg-paper-2", className)}
    >
      <div className="shell grid gap-6 py-12 lg:grid-cols-12 lg:gap-8 lg:py-16">
        <div className="lg:col-span-4">
          <h2 id={`${id}-baslik`} className="text-2xl leading-tight text-ink">
            {title}
          </h2>
          {intro && <div className="mt-3 max-w-sm leading-relaxed text-ink-2">{intro}</div>}
        </div>
        <div className="min-w-0 lg:col-span-8">{children}</div>
      </div>
    </section>
  );
}

/**
 * Visible stand-in for a photo we do not have yet. Never replaced by stock imagery.
 * A fixed-ratio frame with crossed hairlines: reads as a deliberate slot, not an empty slab.
 */
export function PhotoSlot({
  label,
  className,
  compact = false,
}: {
  label: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn("relative overflow-hidden rounded-md border border-line bg-paper-2", className)}
    >
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full text-line" preserveAspectRatio="none" viewBox="0 0 100 100">
        <path d="M0 0 100 100M100 0 0 100" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 m-auto flex h-fit w-fit max-w-[calc(100%-1rem)] items-center justify-center text-center font-mono leading-snug text-ink-2",
          compact
            ? "bg-paper-2 px-1 py-0.5 text-[11px]"
            : "rounded border border-line bg-surface px-2 py-1 text-xs"
        )}
      >
        {/* The full label does not fit a row thumbnail; it stays on aria-label. */}
        {compact ? "[YER TUTUCU]" : label}
      </span>
    </div>
  );
}

/** Same footprint as the listing rows so the swap to real results does not jump. */
export function ListingsFallback({ label = "İlanlar yükleniyor…", rows = 4 }: { label?: string; rows?: number }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <ul aria-hidden="true" className="border-t border-line">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 border-b border-line py-4 sm:grid-cols-[7.5rem_minmax(0,1fr)_7rem]">
            <div className="aspect-[4/3] animate-pulse rounded-md bg-paper-3" />
            <div className="space-y-2 py-1">
              <div className="h-3 w-28 animate-pulse rounded bg-paper-3" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-paper-3" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-paper-3" />
            </div>
            <div className="hidden h-4 w-20 animate-pulse justify-self-end rounded bg-paper-3 sm:block" />
          </li>
        ))}
      </ul>
    </div>
  );
}
