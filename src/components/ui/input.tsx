import { cn } from "@/lib/utils";

const field =
  "w-full rounded-md border border-line-strong bg-surface px-3 text-base text-ink transition-colors sm:text-sm duration-150 hover:border-ink-2 focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:border-line-2 disabled:bg-paper-2 disabled:text-ink-3 aria-invalid:border-danger";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(field, "h-10 max-sm:h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(field, "min-h-28 py-2.5 leading-relaxed", className)} {...props} />;
}

/** Native select with a drawn chevron, for plain forms. Search and filters use the Radix Select in ./select. */
export function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return <select className={cn(field, "select-chevron h-10 cursor-pointer pr-9 max-sm:h-11", className)} {...props} />;
}

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label className={cn("mb-1.5 block text-[13px] font-medium text-ink", className)} {...props} />
  );
}

export function FieldHint({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("mt-1.5 text-[13px] leading-snug text-ink-2", className)} {...props} />;
}

export type FieldErrors = Record<string, string | undefined>;

/** aria-invalid and aria-describedby for a control whose message is <FieldError id={id}>. */
export function errorProps(id: string, error: string | undefined, hintId?: string) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [error && `${id}-hata`, hintId].filter(Boolean).join(" ") || undefined,
  };
}

export function FieldError({ id, children }: { id: string; children?: string }) {
  return children ? (
    <p id={`${id}-hata`} className="mt-1.5 text-[13px] leading-snug text-danger">
      {children}
    </p>
  ) : null;
}

/** Call after setting errors; waits a frame so aria-invalid is in the DOM. */
export function focusFirstInvalid(form: HTMLElement) {
  requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
}
