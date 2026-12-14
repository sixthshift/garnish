import { FormField } from "@sixthshift/design-system/form-field";
import { Select } from "@sixthshift/design-system/select";
import { useState } from "react";
import { SaveFooter } from "../../../../../components/ui/EditSheet";
import { Sheet } from "../../../../../components/ui/Sheet";
import type { FacetLayer } from "../../../../../domain/recipes/recipe";
import { ASKABLE_LAYERS, valueOptions, weekOptions } from "./labels";

export type Rhythm = { layer: FacetLayer; value: string; weeks: number };

/**
 * A rhythm for one kind of dish (decisions.md row 265): "fish every week",
 * "pasta every two". Chosen in a sheet rather than three dropdowns left open
 * on the page; one for a kind already set replaces it.
 */
export function RhythmSheet({ busy = false, onSave, onCancel }: { busy?: boolean; onSave: (rhythm: Rhythm) => void; onCancel: () => void }) {
  const [layer, setLayer] = useState<FacetLayer>("mainIngredient");
  const [value, setValue] = useState("");
  const [weeks, setWeeks] = useState("1");
  return (
    <Sheet open onOpenChange={(next) => !next && onCancel()} size="sm" closable aria-label="Add a rhythm">
      <Sheet.Header>
        <h2 className="text-base font-medium">Add a rhythm</h2>
      </Sheet.Header>
      <Sheet.Body>
        <div className="flex flex-col gap-4">
          <FormField label="Kind" description="What the dishes have in common.">
            <Select
              aria-label="Kind"
              options={ASKABLE_LAYERS}
              value={layer}
              disabled={busy}
              onValueChange={(next) => {
                setLayer(next as FacetLayer);
                setValue("");
              }}
            />
          </FormField>
          <FormField label="Which">
            <Select aria-label="Which" placeholder="Which…" options={valueOptions(layer)} value={value} disabled={busy} onValueChange={setValue} />
          </FormField>
          <FormField label="How often" description="Each dish of this kind comes back about this often.">
            <Select
              aria-label="How often"
              options={weekOptions(1, 52).map((o) => ({ ...o, label: `Every ${o.label}` }))}
              value={weeks}
              disabled={busy}
              onValueChange={setWeeks}
            />
          </FormField>
        </div>
      </Sheet.Body>
      <SaveFooter busy={busy} canSave={value !== ""} saveLabel="Add" onCancel={onCancel} onSave={() => onSave({ layer, value, weeks: Number(weeks) })} />
    </Sheet>
  );
}
