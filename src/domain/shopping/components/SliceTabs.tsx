import { cn } from "@sixthshift/design-system/utils";

/** The three ways to read the list. */
export type Slice = "aisle" | "meal" | "day";

const SLICES: readonly { value: Slice; label: string }[] = [
  { value: "aisle", label: "Aisle" },
  { value: "meal", label: "Meal" },
  { value: "day", label: "Day" },
];

/** Which question the list answers, drawn as the phone's recipe tabs are: a tinted track, the chosen one raised. */
export function SliceTabs({ value, onChange, className }: { value: Slice; onChange: (slice: Slice) => void; className?: string }) {
  return (
    <fieldset aria-label="Show the list by" className={cn("m-0 flex min-w-0 gap-0.5 rounded-xl border-0 bg-bg-subtle-pressed p-0.5", className)}>
      {SLICES.map((slice) => {
        const on = slice.value === value;
        return (
          <button
            key={slice.value}
            type="button"
            aria-pressed={on}
            className={cn(
              "min-h-10 flex-1 cursor-pointer rounded-[0.625rem] px-3 font-medium text-sm focus-visible:outline-2 focus-visible:outline-border-brand focus-visible:outline-offset-1",
              on ? "bg-bg-normal text-fg-strong shadow-sm" : "text-fg-subtle hover:text-fg-normal"
            )}
            onClick={() => onChange(slice.value)}
          >
            {slice.label}
          </button>
        );
      })}
    </fieldset>
  );
}
