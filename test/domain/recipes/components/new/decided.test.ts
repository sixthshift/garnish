// What Review says Garnish decided, read off the draft as it stands.
import { expect, test } from "vitest";
import { decidedOf } from "../../../../../src/domain/recipes/components/new/decided";
import { importDraft } from "../../../../../src/domain/recipes/draft";
import type { ScrapedRecipe } from "../../../../../src/domain/recipes/import";
import { reviewRows } from "../../../../../src/domain/recipes/ingredient";
import { noFacets } from "../../../../../src/domain/recipes/recipe";
import type { IngredientDefinitionRow } from "../../../../../src/domain/recipes/reference";

const definition = (id: string, name: string, pluralName: string | null = null): IngredientDefinitionRow => ({
  id,
  name,
  pluralName,
  aliases: [],
  aisleId: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
});
const BELLY = definition("11111111-1111-4111-8111-111111111111", "pork belly");
const EGG = definition("22222222-2222-4222-8222-222222222222", "egg", "eggs");

const lines = ["680 lean, skin-on pork belly", "2 rock sugar", "salt and pepper", "2 large eggs"];
const scraped: ScrapedRecipe = {
  name: "Braised pork belly",
  description: "",
  image: null,
  servings: 4,
  yieldText: "",
  prepMinutes: null,
  cookMinutes: null,
  tags: [],
  facets: { ...noFacets(), course: ["main"], cuisine: ["chinese"] },
  parts: [{ name: "", ingredients: lines, steps: ["Braise."] }],
};
const rows = reviewRows(lines, { units: [], definitions: [BELLY, EGG] }).map((row, i) => {
  if (i === 0) return { ...row, definitionText: "", definition: { kind: "existing" as const, row: BELLY } };
  if (i === 1) return { ...row, definitionText: "", definition: { kind: "create" as const, name: "rock sugar" } };
  return row;
});

test("the dish, the new ingredients, the lines a model corrected and those kept as text; a line the rules matched is not mentioned", () => {
  const { draft, rowIds } = importDraft({ scraped, sourceUrl: "", rows, keepUnitWords: true });
  const facts = { knownDefinitions: new Set([BELLY.id, EGG.id]), matched: { [rowIds[0]!]: BELLY.id } };
  expect(decidedOf(draft, facts)).toEqual({
    labels: ["Main", "Chinese"],
    newDefinitions: ["rock sugar"],
    matched: [{ id: rowIds[0], line: "680 lean, skin-on pork belly", reads: "680 pork belly" }],
    text: [{ id: rowIds[2], line: "salt and pepper" }],
  });
  // With nobody asked line by line, a size is a note on its egg, not a unit to settle.
  expect(draft.parts[0]!.ingredients[3]).toMatchObject({ quantity: 2, definition: { name: "egg" }, note: "large" });
});

test("a reading put right in the editor is no longer Garnish's", () => {
  const { draft, rowIds } = importDraft({ scraped, sourceUrl: "", rows, keepUnitWords: true });
  const facts = { knownDefinitions: new Set([BELLY.id, EGG.id]), matched: { [rowIds[0]!]: EGG.id } };
  expect(decidedOf(draft, facts).matched).toEqual([]);
});
