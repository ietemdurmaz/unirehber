"use client";

import * as RadixSelect from "@radix-ui/react-select";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectGroup {
  label: string;
  options: SelectOption[];
}

function Check() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

function SelectChevron({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn("h-4 w-4 shrink-0 text-ink-2", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

function Item({ option }: { option: SelectOption }) {
  return (
    <RadixSelect.Item
      value={option.value}
      className="relative flex min-h-9 max-lg:min-h-11 cursor-pointer select-none items-center rounded py-1.5 pl-2.5 pr-8 text-sm text-ink outline-none data-[disabled]:pointer-events-none data-[highlighted]:bg-paper-3 data-[state=checked]:font-medium data-[disabled]:text-ink-3"
    >
      <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
      <RadixSelect.ItemIndicator className="absolute right-2 inline-flex">
        <Check />
      </RadixSelect.ItemIndicator>
    </RadixSelect.Item>
  );
}

/**
 * Styled listbox (Radix): combobox role, typeahead, arrow keys, Escape, focus return.
 * Pair with <Label htmlFor={id}> — the trigger is a button carrying that id.
 */
export function Select({
  id,
  value,
  onValueChange,
  options = [],
  groups,
  className,
  "aria-describedby": describedBy,
  "aria-label": ariaLabel,
}: {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options?: SelectOption[];
  /** Grouped options rendered after `options`. */
  groups?: SelectGroup[];
  className?: string;
  "aria-describedby"?: string;
  "aria-label"?: string;
}) {
  const selectedLabel = [...options, ...(groups?.flatMap((g) => g.options) ?? [])].find((o) => o.value === value)?.label;
  return (
    <RadixSelect.Root value={value} onValueChange={onValueChange}>
      <RadixSelect.Trigger
        id={id}
        aria-describedby={describedBy}
        aria-label={ariaLabel}
        className={cn(
          "flex h-10 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-md border border-line-strong bg-surface px-3 text-left text-sm text-ink transition-colors duration-150 hover:border-ink-2 focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-0 data-[state=open]:border-ink-2",
          className
        )}
      >
        <span className="min-w-0 truncate">
          {/* Label given up front so server HTML shows the value before hydration. */}
          <RadixSelect.Value>{selectedLabel}</RadixSelect.Value>
        </span>
        <RadixSelect.Icon asChild>
          <SelectChevron />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={6}
          className={cn(
            "z-50 max-h-[min(22rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] max-w-[calc(100vw-2rem)] overflow-hidden overscroll-contain rounded-md border border-line-2 bg-surface shadow-[0_4px_12px_rgba(0,0,0,0.06)]"
          )}
        >
          <RadixSelect.Viewport className="overscroll-contain p-1">
            {options.map((o) => (
              <Item key={o.value} option={o} />
            ))}
            {groups?.map((g) => (
              <RadixSelect.Group key={g.label} className="border-t border-line pt-1 first:border-t-0 first:pt-0">
                <RadixSelect.Label className="px-2.5 pb-1 pt-2 font-mono text-xs text-ink-3">{g.label}</RadixSelect.Label>
                {g.options.map((o) => (
                  <Item key={o.value} option={o} />
                ))}
              </RadixSelect.Group>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
