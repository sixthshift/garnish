import { Muted } from "@sixthshift/design-system/muted";
import type { RecipeSummary } from "../../domain/recipes/recipe";
import { ConfirmDialogContent } from "./ConfirmDialog";
import { Modal } from "./Modal";

export type UsageConfirmDialogProps = {
  /** What is being deleted, e.g. "butter". */
  name: string;
  /** Singular kind, e.g. "definition", "unit", "tag". */
  itemName: string;
  /** How many rows are going; above one, the sentence says "these definitions" and the button repeats `name` ("Delete 763 definitions"). Default 1. */
  count?: number;
  /** What deleting does to those recipes, e.g. "they will keep the ingredient without a definition." */
  effect: string;
  /** The affected recipes, from the repository's `usingDefinition`/`usingUnit`/`usingTag`. */
  recipes: readonly RecipeSummary[];
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function UsageConfirmDialogContent({ name, itemName, count = 1, effect, recipes, busy = false, onCancel, onConfirm }: UsageConfirmDialogProps) {
  const { names, rest } = usageNames(recipes);
  return (
    <ConfirmDialogContent
      title={`Delete ${name}?`}
      confirmLabel={count > 1 ? `Delete ${name}` : "Delete"}
      busy={busy}
      busyLabel="Deleting…"
      onCancel={onCancel}
      onConfirm={onConfirm}
    >
      <div className="flex flex-col gap-2">
        <p>{usageSummary(recipes.length, itemName, effect, count)}</p>
        {names.length > 0 && (
          <ul className="list-disc pl-5" data-usage-list>
            {names.map((recipeName) => (
              <li key={recipeName}>{recipeName}</li>
            ))}
          </ul>
        )}
        {rest > 0 && (
          <Muted as="p" className="text-sm">
            and {rest} more.
          </Muted>
        )}
      </div>
    </ConfirmDialogContent>
  );
}

export function UsageConfirmDialog(props: UsageConfirmDialogProps) {
  return (
    <Modal size="sm" aria-label={`Delete ${props.name}`} dismissable={props.busy !== true} onOpenChange={(open) => !open && props.onCancel()}>
      <UsageConfirmDialogContent {...props} />
    </Modal>
  );
}

/** How many recipes the list shows before it summarises the rest. */
export const usageListLimit = 10;

/**
 * The sentence above the list: how many recipes lose these rows, and what
 * happens to them. `deleting` is how many rows go ("this definition", "these
 * definitions"). Pure.
 */
export function usageSummary(count: number, itemName: string, effect: string, deleting = 1): string {
  const rows = deleting > 1 ? `these ${itemName}s` : `this ${itemName}`;
  if (count === 0) return `No recipes use ${rows}.`;
  return `${count} ${count === 1 ? "recipe uses" : "recipes use"} ${rows}; ${effect}`;
}

/** The names to show, and how many are left over. Pure. */
export function usageNames(recipes: readonly RecipeSummary[], limit = usageListLimit): { names: string[]; rest: number } {
  return { names: recipes.slice(0, limit).map((recipe) => recipe.name), rest: Math.max(recipes.length - limit, 0) };
}
