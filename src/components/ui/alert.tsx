import { cn } from "@/lib/utils";

const TONES = {
  error: "border-danger/40 bg-danger-soft text-danger",
  success: "border-ok/30 bg-ok-soft text-ok",
  info: "border-line bg-paper-2 text-ink",
} as const;

/** Errors are announced (role=alert); success and info politely (role=status). */
export function Alert({
  tone = "info",
  className,
  ...props
}: React.ComponentProps<"div"> & { tone?: keyof typeof TONES }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("min-w-0 rounded-md border px-3.5 py-3 text-sm leading-relaxed [overflow-wrap:anywhere]", TONES[tone], className)}
      {...props}
    />
  );
}
