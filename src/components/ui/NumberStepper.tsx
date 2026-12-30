import { Button } from "@sixthshift/design-system/button";
import { Label } from "@sixthshift/design-system/label";
import { TextInput } from "@sixthshift/design-system/text-input";
import { cn } from "@sixthshift/design-system/utils";
import { useId, useState } from "react";
import { clamp, parseDecimal, stepValue } from "../../lib/numbers";

export type NumberStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Amount each button press moves by. Default 1. */
  step?: number;
  /** Visible label; also names the buttons ("Decrease Servings"). */
  label?: string;
  id?: string;
  disabled?: boolean;
  /** `md`, the default, is as tall as the fields beside it in a form; `xl` gives each part a 48px target. */
  size?: "md" | "xl";
  className?: string;
};

export function NumberStepper({ value, onChange, min, max, step = 1, label, id, disabled, size = "md", className }: NumberStepperProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  // The text while the user is mid-edit; null means "show the committed value".
  const [draft, setDraft] = useState<string | null>(null);

  const atMin = min !== undefined && value <= min;
  const atMax = max !== undefined && value >= max;
  const what = label ?? "value";

  const commitText = (text: string) => {
    setDraft(text);
    const parsed = parseDecimal(text);
    if (parsed !== null) onChange(clamp(parsed, min, max));
  };

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label !== undefined && <Label htmlFor={inputId}>{label}</Label>}
      <fieldset className="flex items-center gap-2" aria-label={label}>
        <Button
          type="button"
          variant="outline"
          intent="neutral"
          size={size}
          iconOnly
          aria-label={`Decrease ${what}`}
          disabled={disabled || atMin}
          onClick={() => onChange(stepValue(value, step, -1, min, max))}
        >
          −
        </Button>
        <TextInput
          id={inputId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          className={cn("w-20 text-center", size === "xl" && "h-12 w-16 text-lg")}
          value={draft ?? String(value)}
          min={min}
          max={max}
          disabled={disabled}
          onChange={(event) => commitText(event.target.value)}
          onBlur={() => setDraft(null)}
        />
        <Button
          type="button"
          variant="outline"
          intent="neutral"
          size={size}
          iconOnly
          aria-label={`Increase ${what}`}
          disabled={disabled || atMax}
          onClick={() => onChange(stepValue(value, step, 1, min, max))}
        >
          +
        </Button>
      </fieldset>
    </div>
  );
}
