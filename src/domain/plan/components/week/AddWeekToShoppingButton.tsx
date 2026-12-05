import { Button } from "@sixthshift/design-system/button";
import { toast } from "@sixthshift/design-system/overlay";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { addPlanWeekToShopping } from "../../../../api/rpc/plan";
import { SHOPPING_PATH } from "../../../../components/shopping/AddToShoppingButton";
import { weekAddedMessage } from "../../../../lib/shopping";
import { toastError } from "../../../../lib/toast";

/**
 * "Add this week to the shopping list": runs `addPlanWeekToShopping`
 * for `monday`'s week and toasts how many lines the list gained, with a way
 * to it, or, when every meal was added before, a way to add them again — the same toast `AddToShoppingButton` raises for one recipe
 * (src/components/shopping/AddToShoppingButton.tsx). Its own busy state, not the page's:
 * this is one self-contained write, not one of the entry writes the page
 * threads through `onAddText`/`onAddRecipe`/`onMove`/`onRemove`.
 */
export function AddWeekToShoppingButton({ monday, label = "Add this week to the shopping list" }: { monday: string; label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const add = async (again = false) => {
    setBusy(true);
    try {
      const result = await addPlanWeekToShopping({ data: { monday, again } });
      // Every meal already added: offer to add them once more rather than doing it unasked.
      const nothingNew = result.added === 0 && result.skipped > 0;
      toast({
        ...weekAddedMessage(result),
        action: nothingNew ? "Add again" : "View list",
        onAction: nothingNew ? () => void add(true) : () => void router.navigate({ to: SHOPPING_PATH }),
      });
    } catch (error) {
      toastError("Couldn't add the week to the shopping list", error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="outline" intent="neutral" size="sm" disabled={busy} data-testid="plan-add-week" onClick={() => void add()}>
      {busy ? "Adding…" : label}
    </Button>
  );
}
