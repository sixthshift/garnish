import { formatIngredient } from "../../recipes/ingredient";
import type { Ingredient, Recipe, SubRecipe } from "../../recipes/recipe";
import type { ShoppingAddition, ShoppingAdditionSource } from "./merge";
import { amountToBuy, subRecipeAdditions } from "./subRecipe";

/** One part's buyable ingredients, in page order. `name` is '' for the unnamed part. */
export type ShoppingGroup = { id: string; name: string; ingredients: Ingredient[] };

/** The line a definition-less ingredient becomes on the list: its own text, or its formatted self. Pure. */
export function ingredientText(ingredient: Ingredient): string {
  const original = ingredient.originalText.trim();
  return original === "" ? formatIngredient(ingredient).trim() : original;
}

/** False for a row that can never reach the list: no definition and nothing to name. A definition assumed to be in the house still can; it arrives left out. Pure. */
export function buyable(ingredient: Ingredient): boolean {
  return ingredient.definition !== null || ingredientText(ingredient) !== "";
}

/**
 * The sheet's rows, grouped by part: parts in order, each with the ingredients
 * that can reach the list, and empty groups dropped. Pure.
 */
export function shoppingGroups(recipe: Pick<Recipe, "parts">): ShoppingGroup[] {
  return recipe.parts
    .map((part) => ({ id: part.id, name: part.name.trim(), ingredients: part.ingredients.filter(buyable) }))
    .filter((group) => group.ingredients.length > 0);
}

/** One ingredient as an addition, unexpanded: its own amount, stamped with `source`. Pure. */
export function ingredientAddition(ingredient: Ingredient, source: ShoppingAdditionSource): ShoppingAddition {
  return {
    quantity: amountToBuy(ingredient),
    unit: ingredient.unit,
    definition: ingredient.definition,
    originalText: ingredientText(ingredient),
    fixed: ingredient.fixed,
    source,
  };
}

/**
 * The included rows as additions for `mergeIntoList`, at whatever scale the
 * passed recipe is already at, each stamped with this recipe, its part and the
 * servings it was added at. `excluded` holds the ingredient ids tapped off.
 * Pure.
 */
export function additionsFor(recipe: Recipe, excluded: ReadonlySet<string> = new Set()): ShoppingAddition[] {
  const servings = recipe.recipeServings > 0 ? recipe.recipeServings : null;
  return shoppingGroups(recipe).flatMap((group) =>
    group.ingredients
      .filter((ingredient) => !excluded.has(ingredient.id))
      .map((ingredient) => ingredientAddition(ingredient, { recipeId: recipe.id, recipeName: recipe.name, partName: group.name, servings }))
  );
}

/**
 * `additionsFor`, plus the sub-recipe swap: a row whose id is in `expanded` and whose
 * definition is made by a recipe in `subRecipes` contributes the child's own rows
 * instead of its own (`subRecipeAdditions`, src/domain/shopping/shopping/subRecipe.ts), using
 * `childRecipes[ingredient.id]` as the already-scaled child document when the
 * caller has fetched one. A row not in `expanded`, or whose definition is not a
 * sub-recipe, is unaffected. Pure.
 */
export function additionsForWithSubRecipes(
  recipe: Recipe,
  excluded: ReadonlySet<string>,
  expanded: ReadonlySet<string>,
  subRecipes: ReadonlyMap<string, SubRecipe>,
  childRecipes: Readonly<Record<string, Recipe>>
): ShoppingAddition[] {
  const servings = recipe.recipeServings > 0 ? recipe.recipeServings : null;
  return shoppingGroups(recipe).flatMap((group) =>
    group.ingredients
      .filter((ingredient) => !excluded.has(ingredient.id))
      .flatMap((ingredient) => {
        const source: ShoppingAdditionSource = { recipeId: recipe.id, recipeName: recipe.name, partName: group.name, servings };
        if (!expanded.has(ingredient.id)) return [ingredientAddition(ingredient, source)];
        const child = ingredient.definition?.recipeId ? (subRecipes.get(ingredient.definition.recipeId) ?? null) : null;
        if (child === null) return [ingredientAddition(ingredient, source)];
        return subRecipeAdditions(ingredient, child, childRecipes[ingredient.id] ?? null, source);
      })
  );
}
