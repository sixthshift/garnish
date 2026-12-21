import { Button } from "@sixthshift/design-system/button";
import { CheckboxGroup } from "@sixthshift/design-system/checkbox-group";
import { FormField } from "@sixthshift/design-system/form-field";
import { Select } from "@sixthshift/design-system/select";
import { useState } from "react";
import { SaveFooter } from "../../../../../components/ui/EditSheet";
import { Sheet } from "../../../../../components/ui/Sheet";
import { DEFAULT_LIMIT, type Limit } from "../../../../../domain/plan/planner";
import type { FacetLayer } from "../../../../../domain/recipes/recipe";
import { ASKABLE_LAYERS, valueOptions } from "./labels";

/** The layers a limit can count: all a day can ask for but the season, which a week has only one of. */
const LAYERS = ASKABLE_LAYERS.filter((layer) => layer.value !== "season");

export type LimitSheetContentProps = {
  /** The limit edited, or null for a new one. */
  limit: Limit | null;
  busy?: boolean;
  onSave: (limit: Limit) => void;
  /** Present for a limit already set: it can be removed. */
  onRemove?: () => void;
  onCancel: () => void;
};

/**
 * One limit (decisions.md row 269): of a kind, each one on its own ("no
 * cuisine more than twice") or the ones ticked together ("beef or lamb at most
 * twice", "no barbecue"). Its points and switch stay on its row.
 */
export function LimitSheetContent({ limit, busy = false, onSave, onRemove, onCancel }: LimitSheetContentProps) {
  const [draft, setDraft] = useState<Limit>(limit ?? DEFAULT_LIMIT);
  const most = Array.from({ length: 8 }, (_, n) => n)
    .filter((n) => n > 0 || draft.values.length > 0)
    .map((n) => ({ value: String(n), label: n === 0 ? "Never" : n === 1 ? "Once a week" : n === 2 ? "Twice a week" : `${n} times a week` }));
  return (
    <>
      <Sheet.Header>
        <h2 className="text-base font-medium">{limit === null ? "Add a limit" : "Edit the limit"}</h2>
      </Sheet.Header>
      <Sheet.Body>
        <div className="flex flex-col gap-4">
          <FormField label="Kind" description="What the dishes have in common.">
            <Select
              aria-label="Kind"
              options={LAYERS}
              value={draft.layer}
              disabled={busy}
              onValueChange={(layer) => setDraft({ ...draft, layer: layer as FacetLayer, values: [], max: Math.max(1, draft.max) })}
            />
          </FormField>
          <FormField label="Which" description="Tick none to limit each one on its own; tick some to count them together.">
            <CheckboxGroup
              aria-label="Which"
              options={valueOptions(draft.layer)}
              value={draft.values}
              disabled={busy}
              onValueChange={(values) => setDraft({ ...draft, values, max: values.length === 0 ? Math.max(1, draft.max) : draft.max })}
            />
          </FormField>
          <FormField label="At most">
            <Select
              aria-label="At most"
              options={most}
              value={String(draft.max)}
              disabled={busy}
              onValueChange={(v) => setDraft({ ...draft, max: Number(v) })}
            />
          </FormField>
          {onRemove && (
            <div>
              <Button type="button" variant="outline" intent="neutral" size="sm" disabled={busy} onClick={onRemove}>
                Remove the limit
              </Button>
            </div>
          )}
        </div>
      </Sheet.Body>
      <SaveFooter busy={busy} saveLabel={limit === null ? "Add" : "Save"} onCancel={onCancel} onSave={() => onSave(draft)} />
    </>
  );
}

export function LimitSheet({ open, index, ...props }: LimitSheetContentProps & { open: boolean; index: number | null }) {
  const title = props.limit === null ? "Add a limit" : "Edit the limit";
  return (
    <Sheet open={open} onOpenChange={(next) => !next && props.onCancel()} size="sm" closable aria-label={title}>
      {/* Keyed on the limit as it stands, so another limit pressed, or this one changed behind it, starts afresh (row 271). */}
      <LimitSheetContent key={`${index ?? "new"}:${JSON.stringify(props.limit)}`} {...props} />
    </Sheet>
  );
}
