import { Button } from "@sixthshift/design-system/button";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { Muted } from "@sixthshift/design-system/muted";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { useState } from "react";
import { getRecipe } from "../../api/rpc/recipes";
import { formatIngredient, yieldLine } from "../../domain/recipes/ingredient";
import { type Ingredient, type Recipe, type SubRecipe, subRecipeScale } from "../../domain/recipes/recipe";
import { assumedAt } from "../../domain/recipes/reference";
import { additionsForWithSubRecipes, ingredientText, type ShoppingAddition, shoppingGroups } from "../../domain/shopping/shopping";
import { toastError } from "../../lib/toast";
import { useSubRecipes } from "../recipe/SubRecipes";
import { ModalBody, ModalFooter, ModalHeader } from "../ui/Modal";

export type AddToShoppingSheetContentProps = {
  /** The recipe as the page is showing it: already scaled. */
  recipe: Recipe;
  /** Called with the rows still ticked, in page order. */
  onAdd: (additions: ShoppingAddition[]) => void;
  onCancel: () => void;
  busy?: boolean;
};

/**
 * The sheet's title: the recipe, and the yield its rows are scaled to, as the
 * recipe header words it ("Add Lemon Tart (serves 8)", "Add Anzac biscuits
 * (makes 24)"). A recipe with no yield is just "Add Lemon Tart". Pure.
 */
export function addToShoppingTitle(recipe: Pick<Recipe, "name" | "recipeYieldQuantity" | "yieldUnit" | "recipeYield">): string {
  const yielded = yieldLine(recipe.recipeYieldQuantity, recipe.yieldUnit, recipe.recipeYield);
  const name = recipe.name.trim() || "this recipe";
  return yielded.value === "" ? `Add ${name}` : `Add ${name} (${yielded.label.toLowerCase()} ${yielded.value})`;
}

export function AddToShoppingSheetContent({ recipe, onAdd, onCancel, busy = false }: AddToShoppingSheetContentProps) {
  // Excluded rather than included: every row starts ticked, so the empty set is
  // the default state and nothing has to be seeded from the recipe.
  const [excluded, setExcluded] = useState<ReadonlySet<string>>(new Set());
  // The moment the sheet opened: which definitions the list will leave out as assumed to be in the house.
  const [now] = useState(() => new Date());
  // Rows with "Add <child>'s ingredients instead" selected, and the
  // already-scaled child documents fetched for them, keyed by the row's own
  // ingredient id (a child can be linked from more than one row, each at its
  // own derived scale). `loadingChild` gates a second tap and the Add button
  // while a fetch for that row is in flight.
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const [childRecipes, setChildRecipes] = useState<Readonly<Record<string, Recipe>>>({});
  const [loadingChild, setLoadingChild] = useState<ReadonlySet<string>>(new Set());
  const subRecipes = useSubRecipes();
  const groups = shoppingGroups(recipe);
  const included = additionsForWithSubRecipes(recipe, excluded, expanded, subRecipes, childRecipes);
  const busyAdding = busy || loadingChild.size > 0;

  const toggle = (id: string) =>
    setExcluded((previous) => {
      const next = new Set(previous);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const toggleExpand = async (ingredient: Ingredient, child: SubRecipe) => {
    const wasExpanded = expanded.has(ingredient.id);
    setExpanded((previous) => {
      const next = new Set(previous);
      if (wasExpanded) next.delete(ingredient.id);
      else next.add(ingredient.id);
      return next;
    });
    if (wasExpanded || childRecipes[ingredient.id] !== undefined) return;
    const servings = subRecipeScale(ingredient, child);
    if (servings === null) return; // nothing to fetch: subRecipeAdditions falls back to the row itself
    setLoadingChild((previous) => new Set(previous).add(ingredient.id));
    try {
      const doc = await getRecipe({ data: { slug: child.slug, servings } });
      setChildRecipes((previous) => ({ ...previous, [ingredient.id]: doc }));
    } catch (error) {
      toastError(`Couldn't load ${child.name}`, error);
      setExpanded((previous) => {
        const next = new Set(previous);
        next.delete(ingredient.id);
        return next;
      });
    } finally {
      setLoadingChild((previous) => {
        const next = new Set(previous);
        next.delete(ingredient.id);
        return next;
      });
    }
  };

  return (
    <>
      <ModalHeader>{addToShoppingTitle(recipe)}</ModalHeader>
      <ModalBody>
        {groups.length === 0 ? (
          <Muted>Nothing to add: this recipe has no ingredients to buy.</Muted>
        ) : (
          <div className="flex flex-col gap-5" data-testid="shopping-sheet-rows">
            {groups.map((group) => (
              <section key={group.id} className="flex flex-col gap-3" aria-label={group.name === "" ? undefined : group.name}>
                {group.name !== "" && <SectionTitle as="h3">{group.name}</SectionTitle>}
                <ul className="flex flex-col gap-2">
                  {group.ingredients.map((ingredient) => {
                    const label = formatIngredient(ingredient).trim() || ingredientText(ingredient);
                    const on = !excluded.has(ingredient.id);
                    const child = ingredient.definition?.recipeId ? (subRecipes.get(ingredient.definition.recipeId) ?? null) : null;
                    const useChild = expanded.has(ingredient.id);
                    const rowLoading = loadingChild.has(ingredient.id);
                    return (
                      <li
                        key={ingredient.id}
                        className="flex flex-col gap-1"
                        data-testid="shopping-sheet-row"
                        data-included={on ? "true" : "false"}
                        data-sub-recipe={child !== null ? "true" : undefined}
                        data-sub-recipe-expanded={useChild ? "true" : undefined}
                      >
                        <div className="flex items-start gap-2.5">
                          <Checkbox checked={on} disabled={busyAdding} className="mt-0.5" aria-label={label} onCheckedChange={() => toggle(ingredient.id)} />
                          <button type="button" disabled={busyAdding} className="flex-1 text-left" onClick={() => toggle(ingredient.id)}>
                            {label}
                          </button>
                          {ingredient.definition && assumedAt(ingredient.definition, now) && (
                            <span className="mt-0.5 text-xs text-fg-subtle">in the house</span>
                          )}
                        </div>
                        {child !== null && (
                          <Button
                            type="button"
                            inline
                            intent="brand"
                            disabled={busyAdding || !on}
                            data-testid="shopping-sheet-subrecipe-toggle"
                            className="ml-7 self-start text-xs"
                            onClick={() => void toggleExpand(ingredient, child)}
                          >
                            {rowLoading ? "Loading…" : useChild ? `Add ${label} instead` : `Add ${child.name}'s ingredients instead`}
                          </Button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </ModalBody>
      {/* Clear of the home indicator, as the filters sheet's footer is. */}
      <ModalFooter>
        <Button type="button" variant="ghost" intent="neutral" disabled={busyAdding} onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="solid"
          intent="brand"
          disabled={busyAdding || included.length === 0}
          data-testid="shopping-sheet-add"
          onClick={() => onAdd(included)}
        >
          {busy ? "Adding…" : "Add"}
        </Button>
      </ModalFooter>
    </>
  );
}
