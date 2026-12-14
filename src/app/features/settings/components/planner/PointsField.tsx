import { TextInput } from "@sixthshift/design-system/text-input";
import { cn } from "@sixthshift/design-system/utils";
import { useState } from "react";
import { MAX_POINTS } from "../../../../../domain/plan/planner";

/**
 * A rule's points as a number the household types (decisions.md row 267): a
 * penalty shown after a minus, an extra after a plus. Whole numbers from 0 to
 * the most a rule may be worth; saved when the field is left or Enter is
 * pressed, not at every keystroke, and anything that is not such a number
 * goes back to what was saved.
 */
export function PointsField({
  label,
  value,
  sign,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  sign: "−" | "+";
  disabled: boolean;
  onChange: (points: number) => void;
}) {
  // The text while it is being typed; null shows the saved value.
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft === null) return;
    const points = /^\d+$/.test(draft.trim()) ? Number(draft.trim()) : Number.NaN;
    setDraft(null);
    if (Number.isInteger(points) && points <= MAX_POINTS && points !== value) onChange(points);
  };
  return (
    <span className={cn("flex items-center gap-1 text-sm tabular-nums", disabled && "opacity-60")}>
      <span aria-hidden className="text-fg-subtle">
        {sign}
      </span>
      <TextInput
        aria-label={label}
        inputMode="numeric"
        autoComplete="off"
        className="w-20 text-right"
        value={draft ?? String(value)}
        disabled={disabled}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit();
          if (event.key === "Escape") setDraft(null);
        }}
      />
    </span>
  );
}
