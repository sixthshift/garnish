import { CheckboxGroup } from "@sixthshift/design-system/checkbox-group";
import { FormField } from "@sixthshift/design-system/form-field";
import { Select } from "@sixthshift/design-system/select";
import { Switch } from "@sixthshift/design-system/switch";
import { useState } from "react";
import { SaveFooter } from "../../../../../components/ui/EditSheet";
import { Sheet } from "../../../../../components/ui/Sheet";
import type { PlanRuleSettings } from "../../../../../domain/plan/planner";
import type { FacetLayer } from "../../../../../domain/recipes/recipe";
import { ASKABLE_LAYERS, RULE_NAMES, weekOptions } from "./labels";

/** The must rules with settings to edit; the template has its own sheet a day. */
export type EditableRule = Extract<PlanRuleSettings, { type: "recent" | "running" | "cap" | "new" | "vegetarian" }>;

export function isEditable(rule: PlanRuleSettings): rule is EditableRule {
  return ["recent", "running", "cap", "new", "vegetarian"].includes(rule.type);
}

const counts = (from: number, to: number, unit: (n: number) => string) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i).map((n) => ({ value: String(n), label: unit(n) }));

export type RuleSheetContentProps = { rule: EditableRule; busy?: boolean; onSave: (rule: EditableRule) => void; onCancel: () => void };

/** One must rule's settings, saved as a whole. */
export function RuleSheetContent({ rule, busy = false, onSave, onCancel }: RuleSheetContentProps) {
  const [draft, setDraft] = useState<EditableRule>(rule);
  const set = <T extends EditableRule>(next: T["params"]) => setDraft({ ...draft, params: next } as EditableRule);

  let fields: React.ReactNode = null;
  switch (draft.type) {
    case "recent": {
      const p = draft.params;
      fields = (
        <>
          <FormField label="Not again for" description="Anything eaten this long before the Monday stays off the week.">
            <Select
              aria-label="Not again for"
              options={weekOptions(1, 12)}
              value={String(p.weeks)}
              disabled={busy}
              onValueChange={(v) => set({ ...p, weeks: Number(v) })}
            />
          </FormField>
          <Switch label="Let favourites back sooner" checked={p.favourites} disabled={busy} onCheckedChange={(favourites) => set({ ...p, favourites })} />
        </>
      );
      break;
    }
    case "running": {
      const p = draft.params;
      fields = (
        <FormField label="Never two nights running" description="A recipe that hasn't said it clashes with nothing.">
          <CheckboxGroup
            aria-label="Never two nights running"
            options={ASKABLE_LAYERS.filter((l) => l.value !== "season")}
            value={p.layers}
            disabled={busy}
            onValueChange={(layers) => set({ ...p, layers: layers as FacetLayer[] })}
          />
        </FormField>
      );
      break;
    }
    case "cap": {
      const p = draft.params;
      fields = (
        <>
          <FormField label="Of each">
            <Select
              aria-label="Of each"
              options={ASKABLE_LAYERS.filter((l) => l.value !== "season")}
              value={p.layer}
              disabled={busy}
              onValueChange={(layer) => set({ ...p, layer: layer as FacetLayer })}
            />
          </FormField>
          <FormField label="At most">
            <Select
              aria-label="At most"
              options={counts(1, 7, (n) => (n === 1 ? "Once a week" : n === 2 ? "Twice a week" : `${n} times a week`))}
              value={String(p.max)}
              disabled={busy}
              onValueChange={(v) => set({ ...p, max: Number(v) })}
            />
          </FormField>
        </>
      );
      break;
    }
    case "new": {
      const p = draft.params;
      fields = (
        <FormField label="Not made yet, at most" description="So a big import doesn't fill a month with untried dishes.">
          <Select
            aria-label="Not made yet, at most"
            options={counts(0, 7, (n) => (n === 0 ? "None" : n === 1 ? "1 a week" : `${n} a week`))}
            value={String(p.max)}
            disabled={busy}
            onValueChange={(v) => set({ ...p, max: Number(v) })}
          />
        </FormField>
      );
      break;
    }
    case "vegetarian": {
      const p = draft.params;
      fields = (
        <FormField label="At least" description="Vegetarian means said vegetarian or vegan.">
          <Select
            aria-label="Vegetarian nights"
            options={counts(1, 7, (n) => (n === 1 ? "1 night a week" : `${n} nights a week`))}
            value={String(p.nights)}
            disabled={busy}
            onValueChange={(v) => set({ ...p, nights: Number(v) })}
          />
        </FormField>
      );
      break;
    }
  }

  const empty = draft.type === "running" && draft.params.layers.length === 0;
  return (
    <>
      <Sheet.Header>
        <h2 className="text-base font-medium">{RULE_NAMES[rule.type]}</h2>
      </Sheet.Header>
      <Sheet.Body>
        <div className="flex flex-col gap-4">{fields}</div>
      </Sheet.Body>
      <SaveFooter busy={busy} canSave={!empty} onCancel={onCancel} onSave={() => onSave(draft)} />
    </>
  );
}

export function RuleSheet({ open, ...props }: RuleSheetContentProps & { open: boolean }) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && props.onCancel()} size="sm" closable aria-label={`Edit ${RULE_NAMES[props.rule.type]}`}>
      {/* Keyed on what it edits: the page stays usable behind a sheet, and another item pressed while it is open must start afresh, not keep this one's form. */}
      <RuleSheetContent key={props.rule.type} {...props} />
    </Sheet>
  );
}
