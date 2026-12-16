import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        // Primary is black; cobalt is reserved for links and focus.
        default: "bg-ink text-white hover:bg-[#383838]",
        ink: "bg-ink text-white hover:bg-[#383838]",
        outline: "border border-line-2 bg-surface text-ink hover:border-line-strong hover:bg-paper-2",
        ghost: "text-ink-2 hover:bg-paper-3 hover:text-ink",
        danger: "border border-danger/40 bg-surface text-danger hover:bg-danger-soft",
        link: "h-auto px-0 text-accent underline hover:text-accent-hover",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-8 px-3 text-[13px]",
        lg: "h-12 px-5 text-[15px]",
      },
    },
    compoundVariants: [{ variant: "link", class: "h-auto px-0" }],
    defaultVariants: { variant: "default", size: "default" },
  }
);

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}
