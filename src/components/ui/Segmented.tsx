import { ToggleGroup } from "@sixthshift/design-system/toggle-group";
import { cn } from "@sixthshift/design-system/utils";
import type { ReactNode } from "react";

/**
 * A switch between views of one thing: the shopping list by aisle, meal or
 * day, the library's contents or A to Z, a light or a dark theme. The design
 * system's ToggleGroup on a tinted track with the chosen one raised, as the
 * phone's recipe tabs are (design-language rule 5). For filters and places,
 * use ToggleGroup's chips: those say what is in force, not which side is up.
 */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  iconOnly = false,
  className,
}: {
  /** What is being switched, for a screen reader: "Show the list by". */
  label: string;
  options: readonly { value: T; label: ReactNode; ariaLabel?: string }[];
  value: T;
  onChange: (value: T) => void;
  iconOnly?: boolean;
  className?: string;
}) {
  return (
    <ToggleGroup
      type="single"
      appearance="separate"
      variant="ghost"
      intent="neutral"
      size="sm"
      iconOnly={iconOnly}
      aria-label={label}
      options={[...options]}
      value={value}
      onValueChange={(next: string) => {
        const chosen = options.find((option) => option.value === next);
        if (chosen !== undefined) onChange(chosen.value);
      }}
      className={cn(
        "segmented gap-0.5 rounded-xl bg-bg-subtle-pressed p-0.5 [&>button]:flex-1 [&>button]:rounded-[0.625rem] mobile:[&>button]:min-h-10",
        className
      )}
    />
  );
}
