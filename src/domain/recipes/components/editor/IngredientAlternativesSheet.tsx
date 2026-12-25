// A line's alternatives in the editor: what can be used
// instead of its definition, and which of them the plan picks among.

import { Button } from "@sixthshift/design-system/button";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { useEffect, useState } from "react";
import { listDefinitions } from "../../../../api/rpc/ingredientDefinitions";
import { Sheet } from "../../../../components/ui/Sheet";
import { type DraftIngredient, definitionReference } from "../../draft";
import type { IngredientDefinitionRow, Unit } from "../../reference";
import { AlternativeRows } from "./AlternativeRows";
import { type AlternativeDraft, alternativeDraft, blankAlternative, NO_UNIT, parseAlternatives } from "./alternativeDraft";

export type IngredientAlternativesSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ingredient: DraftIngredient;
  /** "Ingredient 3", naming the sheet. */
  label: string;
  units: readonly Unit[];
  onPatch: (patch: Partial<DraftIngredient>) => void;
};

/** The line's alternatives as the sheet holds them: by definition name and unit id. Not pure: it mints keys. */
function draftsOf(alternatives: NonNullable<DraftIngredient["alternatives"]>): AlternativeDraft[] {
  return alternatives.map((alt) =>
    alternativeDraft({
      basisQuantity: alt.basisQuantity ?? null,
      basisUnitId: alt.basisUnit?.id ?? null,
      note: alt.note ?? "",
      planPicks: alt.planPicks ?? false,
      items: alt.items.map((item) => ({ quantity: item.quantity ?? null, unitId: item.unit?.id ?? null, definition: item.definition.name })),
    })
  );
}

export function IngredientAlternativesSheet({ open, onOpenChange, ingredient, label, units, onPatch }: IngredientAlternativesSheetProps) {
  const definition = ingredient.definition ?? null;
  const lineUnitId = ingredient.unit?.id ?? NO_UNIT;
  const [drafts, setDrafts] = useState<AlternativeDraft[]>(() => draftsOf(ingredient.alternatives ?? []));
  const [definitions, setDefinitions] = useState<IngredientDefinitionRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Opening starts from the line as it stands; a Cancel leaves it so.
  useEffect(() => {
    if (!open) return;
    setDrafts(draftsOf(ingredient.alternatives ?? []));
    setError(null);
    let stale = false;
    listDefinitions({ data: {} })
      .then((rows) => !stale && setDefinitions(rows))
      .catch(() => !stale && setDefinitions([]));
    return () => {
      stale = true;
    };
  }, [open, ingredient.alternatives]);

  const done = () => {
    const parsed = parseAlternatives(drafts);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    const byName = new Map(definitions.map((row) => [row.name.toLowerCase(), row]));
    const unitOf = (id: string | null) => (id === null ? null : (units.find((unit) => unit.id === id) ?? null));
    onPatch({
      alternatives: parsed.alternatives.map((alt) => ({
        basisQuantity: alt.basisQuantity,
        basisUnit: unitOf(alt.basisUnitId),
        note: alt.note,
        planPicks: alt.planPicks,
        // A name nobody has yet is found or created on save, as the line's own definition is.
        items: alt.items.map((item) => ({
          quantity: item.quantity,
          unit: unitOf(item.unitId),
          definition: definitionReference(byName.get(item.definition.toLowerCase()) ?? { name: item.definition }),
        })),
      })),
    });
    onOpenChange(false);
  };

  const definitionName = definition?.name ?? "this ingredient";

  return (
    <Sheet open={open} onOpenChange={onOpenChange} size="sm" closable aria-label={`${label} alternatives`}>
      <Sheet.Header>
        <h2 className="text-base font-medium">Instead of {definitionName}</h2>
      </Sheet.Header>
      <Sheet.Body>
        <div className="flex flex-col gap-4">
          <Muted as="p" className="text-sm">
            What you can use instead. Leave the amount blank to use the line's, or set “per” to measure against it (1 cup milk and 1 tbsp lemon juice per 1
            cup). Tick “The plan picks it” for the ones the week should rotate through, like a stir-fry's protein.
          </Muted>
          <AlternativeRows
            alternatives={drafts}
            units={units}
            definitions={definitions.filter((row) => row.id !== definition?.id)}
            lineUnitId={lineUnitId}
            onChange={setDrafts}
          />
          <div>
            <Button type="button" variant="ghost" intent="brand" size="sm" onClick={() => setDrafts((rows) => [...rows, blankAlternative(lineUnitId)])}>
              Add alternative
            </Button>
          </div>
          {error !== null && <Message intent="danger">{error}</Message>}
        </div>
      </Sheet.Body>
      <Sheet.Footer>
        <Button type="button" variant="ghost" intent="neutral" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="button" variant="solid" intent="brand" onClick={done}>
          Done
        </Button>
      </Sheet.Footer>
    </Sheet>
  );
}
