import { CheckboxGroup } from "@sixthshift/design-system/checkbox-group";
import { FormField } from "@sixthshift/design-system/form-field";
import { Muted } from "@sixthshift/design-system/muted";
import { Select } from "@sixthshift/design-system/select";
import { Switch } from "@sixthshift/design-system/switch";
import { TextInput } from "@sixthshift/design-system/text-input";
import { useState } from "react";
import { SaveFooter } from "../../../../../components/ui/EditSheet";
import { Sheet } from "../../../../../components/ui/Sheet";
import type { DayTemplate } from "../../../../../domain/plan/planner";
import type { FacetLayer } from "../../../../../domain/recipes/recipe";
import { ASKABLE_LAYERS, valueOptions } from "./labels";

const NONE = "none";
const KINDS = [
  { value: "weeknight", label: "A weeknight" },
  { value: "weekend", label: "The weekend" },
  { value: "any", label: "Either" },
];
const LIMIT_MINUTES = [30, 45, 60, 90, 120];

/** The time limits offered, and the day's own if it is not one of them. */
function limitOptions(current: number | null) {
  const minutes = current === null || LIMIT_MINUTES.includes(current) ? LIMIT_MINUTES : [...LIMIT_MINUTES, current].sort((a, b) => a - b);
  return [{ value: NONE, label: "No limit" }, ...minutes.map((m) => ({ value: String(m), label: `Under ${m} minutes` }))];
}

export type DaySheetContentProps = { name: string; day: DayTemplate; busy?: boolean; onSave: (day: DayTemplate) => void; onCancel: () => void };

/**
 * One day of the week's template: planned or a night off, and if planned,
 * which recipes it takes — weeknight or weekend ones, one kind of thing if the
 * household says so ("Friday is fish"), and a time limit. Saved as a whole.
 */
export function DaySheetContent({ name, day, busy = false, onSave, onCancel }: DaySheetContentProps) {
  const [plan, setPlan] = useState(day.plan);
  const [text, setText] = useState(day.text);
  const [leftovers, setLeftovers] = useState(day.leftovers);
  const [week, setWeek] = useState<string>(day.week);
  const [limit, setLimit] = useState(day.maxMinutes === null ? NONE : String(day.maxMinutes));
  const asked = day.facets[0];
  const [layer, setLayer] = useState<string>(asked?.layer ?? NONE);
  const [values, setValues] = useState<string[]>(asked?.values ?? []);

  const save = () =>
    onSave({
      plan,
      text: plan ? "" : text.trim(),
      leftovers: !plan && leftovers,
      week: week as DayTemplate["week"],
      maxMinutes: limit === NONE ? null : Number(limit),
      // The sheet edits what the day asks for first; anything more it asks for is kept as it was.
      facets: [...(layer === NONE || values.length === 0 ? [] : [{ layer: layer as FacetLayer, values }]), ...day.facets.slice(1)],
    });

  return (
    <>
      <Sheet.Header>
        <h2 className="text-base font-medium">{name}</h2>
      </Sheet.Header>
      <Sheet.Body>
        <div className="flex flex-col gap-4">
          <Switch label="Plan a dinner" checked={plan} disabled={busy} onCheckedChange={setPlan} />
          {plan ? (
            <>
              <FormField label="Kind of night" description="A recipe marked for the other kind stays off it; one marked for neither goes on either.">
                <Select aria-label="Kind of night" options={KINDS} value={week} disabled={busy} onValueChange={setWeek} />
              </FormField>
              <FormField label="Time" description="A recipe with no time recorded is let through.">
                <Select aria-label="Time" options={limitOptions(day.maxMinutes)} value={limit} disabled={busy} onValueChange={setLimit} />
              </FormField>
              <FormField label="Asks for" description="Only a recipe that says it goes on this night: Friday is fish.">
                <Select
                  aria-label="Asks for"
                  options={[{ value: NONE, label: "Anything" }, ...ASKABLE_LAYERS]}
                  value={layer}
                  disabled={busy}
                  onValueChange={(next) => {
                    setLayer(next);
                    setValues([]);
                  }}
                />
              </FormField>
              {layer !== NONE && (
                <CheckboxGroup
                  aria-label={ASKABLE_LAYERS.find((l) => l.value === layer)?.label}
                  appearance="separate"
                  orientation="horizontal"
                  options={valueOptions(layer as FacetLayer)}
                  value={values}
                  disabled={busy}
                  onValueChange={setValues}
                />
              )}
            </>
          ) : (
            <>
              <FormField label="Write on the plan" description="Left empty, the night is simply left alone.">
                <TextInput value={text} placeholder="Leftovers" maxLength={60} disabled={busy} onChange={(event) => setText(event.target.value)} />
              </FormField>
              <div className="flex flex-col gap-1">
                <Switch label="A leftovers night" checked={leftovers} disabled={busy} onCheckedChange={setLeftovers} />
                <Muted as="p" className="text-sm">
                  Eaten from the night before, so the planner favours a recipe that makes enough that night.
                </Muted>
              </div>
            </>
          )}
        </div>
      </Sheet.Body>
      <SaveFooter busy={busy} canSave={!(plan && layer !== NONE && values.length === 0)} onCancel={onCancel} onSave={save} />
    </>
  );
}

export function DaySheet({ open, ...props }: DaySheetContentProps & { open: boolean }) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && props.onCancel()} size="sm" closable aria-label={`Edit ${props.name}`}>
      {/* Keyed on what it edits: the page stays usable behind a sheet, and another item pressed while it is open must start afresh, not keep this one's form. */}
      <DaySheetContent key={props.name} {...props} />
    </Sheet>
  );
}
