// How many a plan entry cooks for: the servings stepper, opened from the
// entry's menu. Saved through the same patch as its options.

import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { useEffect, useState } from "react";
import { updatePlanEntry } from "../../../../api/rpc/plan";
import { getRecipe } from "../../../../api/rpc/recipes";
import { SaveFooter } from "../../../../components/ui/EditSheet";
import { NumberStepper } from "../../../../components/ui/NumberStepper";
import { Sheet } from "../../../../components/ui/Sheet";
import { useMutate } from "../../../../lib/mutate";
import type { PlanEntry } from "../../plan";

export function ServingsSheet({ entry, open, onOpenChange }: { entry: PlanEntry; open: boolean; onOpenChange: (open: boolean) => void }) {
  const mutate = useMutate();
  // The entry's own servings; an older entry that set none starts on its recipe's, read when the sheet opens.
  const [servings, setServings] = useState<number | null>(entry.servings);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const slug = entry.recipe?.slug;

  useEffect(() => {
    if (!open) return;
    setError(null);
    setServings(entry.servings);
    if (entry.servings !== null || slug === undefined) return;
    let stale = false;
    getRecipe({ data: { slug } })
      .then((doc) => !stale && setServings(doc.recipeServings > 0 ? doc.recipeServings : 1))
      .catch(() => !stale && setServings(1));
    return () => {
      stale = true;
    };
  }, [open, slug, entry.servings]);

  const save = async () => {
    if (servings === null) return;
    setBusy(true);
    try {
      await mutate(() => updatePlanEntry({ data: { id: entry.id, servings } }));
      onOpenChange(false);
    } catch {
      setError("Couldn't save the servings.");
    } finally {
      setBusy(false);
    }
  };

  const name = entry.recipe?.name ?? entry.text;

  return (
    <Sheet open={open} onOpenChange={onOpenChange} size="sm" closable aria-label={`Servings for ${name}`}>
      <Sheet.Header>
        <h2 className="text-base font-medium">{name}</h2>
      </Sheet.Header>
      <Sheet.Body>
        <div className="flex flex-col gap-4">
          {servings === null ? (
            <Muted as="p">Loading…</Muted>
          ) : (
            <NumberStepper label="Servings" value={servings} min={1} disabled={busy} onChange={setServings} />
          )}
          {error !== null && <Message intent="danger">{error}</Message>}
        </div>
      </Sheet.Body>
      <SaveFooter busy={busy} canSave={servings !== null && servings > 0} onCancel={() => onOpenChange(false)} onSave={() => void save()} />
    </Sheet>
  );
}
