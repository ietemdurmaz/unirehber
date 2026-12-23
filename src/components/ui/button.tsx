import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        // Primary is black; cobalt is reserved for links and focus.
        default: "bg-ink text-paper hover:bg-ink/85",
        ink: "bg-ink text-paper hover:bg-ink/85",
        outline: "border border-line-strong bg-surface text-ink hover:border-ink-2 hover:bg-paper-2",
        ghost: "text-ink-2 hover:bg-paper-3 hover:text-ink",
        danger: "border border-danger/70 bg-surface text-danger hover:bg-danger-soft",
        link: "h-auto px-0 text-accent underline hover:text-accent-hover",
      },
      size: {
        default: "h-10 px-4 max-sm:h-11",
        sm: "h-8 px-3 text-[13px] max-sm:h-11 max-sm:min-w-11",
        lg: "h-12 px-5 text-[15px]",
      },
    },
    compoundVariants: [{ variant: "link", class: "h-auto px-0 max-sm:h-auto" }],
    defaultVariants: { variant: "default", size: "default" },
  }
);

/**
 * `loading` keeps the label's width and focus: the button is aria-disabled, not disabled.
 * With reduced motion the label stays, followed by "…", instead of a spinner that cannot spin.
 */
export function Button({
  className,
  variant,
  size,
  type = "button",
  loading = false,
  onClick,
  children,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { loading?: boolean }) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), "relative", className)}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      // preventDefault also stops a second submit, including the one Enter triggers.
      onClick={loading ? (e) => e.preventDefault() : onClick}
      {...props}
    >
      {loading ? (
        <>
          <span className="relative inline-flex items-center gap-2 opacity-0 motion-reduce:opacity-100 motion-reduce:after:absolute motion-reduce:after:left-full motion-reduce:after:content-['…']">{children}</span>
          <span
            aria-hidden="true"
            className="absolute inset-0 m-auto size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:hidden"
          />
        </>
      ) : (
        children
      )}
    </button>
  );
}
