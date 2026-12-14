import { TextInput } from "@sixthshift/design-system/text-input";
import { cn } from "@sixthshift/design-system/utils";
import { useState } from "react";

/**
 * A rule's points as the signed number they count as (decisions.md row 268):
 * a broken rule's typed with its minus ("-500"), an extra's as it is ("50"),
 * nothing put before either. Whole numbers between `min` and `max`; saved when
 * the field is left or Enter is pressed, not at every keystroke, and anything
 * else goes back to what was saved.
 */
export function PointsField({
  label,
  value,
  min,
  max,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  disabled: boolean;
  onChange: (points: number) => void;
}) {
  // The text while it is being typed; null shows the saved value.
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft === null) return;
    // A typographic minus, as a phone's keyboard may give, counts as one.
    const text = draft.trim().replace(/^[−–]/, "-");
    const points = /^[-+]?\d+$/.test(text) ? Number(text) : Number.NaN;
    setDraft(null);
    if (Number.isInteger(points) && points >= min && points <= max && points !== value) onChange(points);
  };
  return (
    <TextInput
      aria-label={label}
      autoComplete="off"
      className={cn("w-20 text-right text-sm tabular-nums", disabled && "opacity-60")}
      value={draft ?? String(value)}
      disabled={disabled}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") commit();
        if (event.key === "Escape") setDraft(null);
      }}
    />
  );
}
