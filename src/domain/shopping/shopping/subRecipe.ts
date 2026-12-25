import { formatIngredient } from "../../recipes/ingredient";
import { type Ingredient, type Recipe, type SubRecipe, subRecipeScale } from "../../recipes/recipe";
import type { ShoppingAddition, ShoppingAdditionSource } from "./merge";

/**
 * How much of a line to buy: a range's upper bound, so the household does not
 * run short ("1–2 limes" buys 2), else its amount. Pure.
 */
export function amountToBuy(ingredient: Pick<Ingredient, "quantity" | "quantityMax">): number | null {
  return ingredient.quantity === null ? null : (ingredient.quantityMax ?? ingredient.quantity);
}

/** The line's own text: the original wording, or the formatted line when there is none. Pure. */
function displayText(ingredient: Ingredient): string {
  return ingredient.originalText.trim() || formatIngredient(ingredient).trim();
}

/**
 * One recipe's own ingredients as additions: every part in order, a
 * definition-less row with nothing to say dropped, as the sheet's own rows are
 * (`buyable`, src/domain/shopping/shopping/additions.ts). `sourceForPart`
 * builds each row's source from its part's trimmed name:
 * `childIngredientAdditions` uses the child's own part names, and the MCP
 * connector's add_to_shopping_list the recipe's. Pure.
 */
export function recipeAdditions(recipe: Recipe, sourceForPart: (partName: string) => ShoppingAdditionSource): ShoppingAddition[] {
  const additions: ShoppingAddition[] = [];
  for (const part of recipe.parts) {
    const partName = part.name.trim();
    for (const ingredient of part.ingredients) {
      const originalText = displayText(ingredient);
      if (ingredient.definition === null && originalText === "") continue;
      additions.push({
        quantity: amountToBuy(ingredient),
        unit: ingredient.unit,
        definition: ingredient.definition,
        originalText,
        fixed: ingredient.fixed,
        source: sourceForPart(partName),
      });
    }
  }
  return additions;
}

/**
 * The child's own rows as additions, already scaled: `recipeAdditions` with
 * every row stamped with the child recipe as source, its own part names.
 */
function childIngredientAdditions(childRecipe: Recipe): ShoppingAddition[] {
  const servings = childRecipe.recipeServings > 0 ? childRecipe.recipeServings : null;
  return recipeAdditions(childRecipe, (partName) => ({ recipeId: childRecipe.id, recipeName: childRecipe.name, partName, servings }));
}

/**
 * What "Add hollandaise's ingredients instead" contributes: the child's own
 * ingredients (`childIngredientAdditions`) at the servings `subRecipeScale`
 * derives from `ingredient` and `child` — or, when the two amounts cannot be
 * related (no derivable scale, or `childRecipe` not fetched yet), `ingredient`
 * itself as the one line it would have contributed unexpanded, stamped with
 * `parentSource`. Pure.
 */
export function subRecipeAdditions(
  ingredient: Ingredient,
  child: SubRecipe,
  childRecipe: Recipe | null,
  parentSource: ShoppingAdditionSource
): ShoppingAddition[] {
  const servings = subRecipeScale(ingredient, child);
  if (servings === null || childRecipe === null) {
    return [
      {
        quantity: amountToBuy(ingredient),
        unit: ingredient.unit,
        definition: ingredient.definition,
        originalText: displayText(ingredient),
        fixed: ingredient.fixed,
        source: parentSource,
      },
    ];
  }
  return childIngredientAdditions(childRecipe);
}
