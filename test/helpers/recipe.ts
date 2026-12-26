// The household's documents as a test needs them: a whole recipe, unit or
// ingredient, saying only what the test is about. The rest are the schemas' own
// defaults, so a new field with a default needs no change here. Tests of the
// schemas themselves, and of the parsers' smaller shapes, write theirs out.
import { type Ingredient, noFacets, type Recipe, type RecipeSummary, recipeSchema, type Step } from "../../src/domain/recipes/recipe";
import {
  DEFAULT_UNITS,
  type IngredientDefinition,
  type IngredientDefinitionRow,
  ingredientDefinitionSchema,
  type Unit,
  unitSchema,
} from "../../src/domain/recipes/reference";

/** A stored recipe whose one line and one step say nothing: where every default below comes from. */
const blank = () =>
  recipeSchema.parse({
    id: crypto.randomUUID(),
    slug: "lemon-tart",
    name: "Lemon tart",
    parts: [{ id: crypto.randomUUID(), ingredients: [{ id: crypto.randomUUID() }], steps: [{ id: crypto.randomUUID() }] }],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  });

/** A UUID ending in `n`, for a row a test wants to name. */
export const uid = (n: number): string => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

/** The same id for the same name, so two mentions of flour are one flour. */
function idOf(kind: "a" | "b", name: string): string {
  let hash = 0xcbf29ce484222325n;
  for (const char of name) hash = ((hash ^ BigInt(char.codePointAt(0)!)) * 0x100000001b3n) & 0xffffffffffffffffn;
  const hex = hash.toString(16).padStart(16, "0");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13)}-${kind}000-000000000000`;
}

/**
 * A unit. One of the default units' names brings its plural, abbreviation and
 * how it is written, but not what it converts to: a test of converting says so.
 */
export function makeUnit(name: string, over: Partial<Unit> = {}): Unit {
  const { standard: _, ...known } = DEFAULT_UNITS.find((unit) => unit.name === name) ?? { name };
  return { ...unitSchema.parse({ id: idOf("a", name), ...known }), ...over };
}

/** An ingredient definition as a recipe's document holds one, its aisle whole. */
export function makeDefinition(name: string, over: Partial<IngredientDefinition> = {}): IngredientDefinition {
  return { ...ingredientDefinitionSchema.parse({ id: idOf("b", name), name }), ...over };
}

/** An ingredient definition as the database lists one, its aisle by id. The same name has the same id as `makeDefinition`'s. */
export function makeDefinitionRow(name: string, over: Partial<IngredientDefinitionRow> = {}): IngredientDefinitionRow {
  const { aisle: _, ...rest } = makeDefinition(name);
  return { ...rest, aisleId: null, ...over };
}

/** A recipe's ingredient line. */
export function makeIngredient(over: Partial<Ingredient> = {}): Ingredient {
  return { ...blank().parts[0]!.ingredients[0]!, ...over };
}

/** A recipe's step. */
export function makeStep(text: string, over: Partial<Step> = {}): Step {
  return { ...blank().parts[0]!.steps[0]!, text, ...over };
}

/** A stored recipe: one unnamed part with nothing in it, unless said. */
export function makeRecipe(over: Partial<Recipe> = {}): Recipe {
  const recipe = blank();
  return { ...recipe, parts: [{ ...recipe.parts[0]!, ingredients: [], steps: [] }], ...over };
}

/** A recipe as the lists show one. */
export function makeSummary(over: Partial<RecipeSummary> = {}): RecipeSummary {
  return {
    id: crypto.randomUUID(),
    slug: "lemon-tart",
    name: "Lemon tart",
    image: null,
    rating: null,
    prepTime: null,
    performTime: null,
    totalTime: null,
    lastMade: null,
    favourite: false,
    facets: noFacets(),
    tags: [],
    ingredientPreview: [],
    ...over,
  };
}
