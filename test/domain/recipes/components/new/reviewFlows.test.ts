// Check against a real database: opening it on a read writes nothing. A definition
// or unit the read names and the household lacks is only a placeholder in the
// draft until Save, so a cancelled import leaves no definition or unit behind.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import definitions from "../../../../../src/db/models/ingredientDefinition/repo";
import units from "../../../../../src/db/models/unit/repo";
import { checkFromRead, reviewOfUpload } from "../../../../../src/domain/recipes/components/new/reviewFlows";
import { Importer, review } from "../../../../../src/domain/recipes/import";
import { reviewRows } from "../../../../../src/domain/recipes/ingredient";
import type { IngredientDefinitionRow } from "../../../../../src/domain/recipes/reference";
import { useTempDataDir } from "../../../../helpers/server";

useTempDataDir();

const unreachable = () => Promise.reject(new Error("not reached"));
const snapshot = () => ({ definitions: definitions.list().map((definition) => definition.name), units: units.list().map((unit) => unit.name) });

test("Check on a page names new ingredients and units as placeholders and writes neither", async () => {
  const before = snapshot();
  const html = `<html><head><script type="application/ld+json">${JSON.stringify({
    "@type": "Recipe",
    name: "Pepper steak",
    recipeIngredient: ["1 tbsp green peppercorns", "2 knobs butter", "2 tbsp brandy or cognac, warmed"],
    recipeInstructions: [{ "@type": "HowToStep", text: "Make the sauce." }],
  })}</script></head><body></body></html>`;
  const found = await new Importer({ fetchPage: unreachable, model: unreachable }).import({ kind: "page", html, url: "https://example.test/steak" });
  const rows = reviewRows(review.ingredientLines(found.recipe), { units: units.list(), definitions: definitions.list() as IngredientDefinitionRow[] });
  const { draft, pending } = await checkFromRead({ imported: found, rows, rowSteps: null, subRecipes: [] });
  expect(draft.parts.flatMap((part) => part.ingredients)).toHaveLength(3);
  // Check asks about the lines naming what the household lacks.
  expect(Object.keys(pending).length).toBeGreaterThan(0);
  expect(snapshot()).toEqual(before);
});

test("Check on another app's export writes none of the ingredients it names until Save", async () => {
  const before = snapshot();
  const bytes = new Uint8Array(readFileSync(join(import.meta.dirname, "../../../../fixtures/mealie/lemon-tart.json")));
  const [tart] = await new Importer({ fetchPage: unreachable, model: unreachable }).import({ kind: "file", file: { name: "lemon-tart.json", bytes } });
  const reviewed = reviewOfUpload(tart!, units.list(), definitions.list() as IngredientDefinitionRow[]);
  const { pending } = await checkFromRead({
    imported: reviewed.imported,
    rows: reviewed.rows,
    rowSteps: reviewed.rowSteps,
    subRecipes: reviewed.subRecipeNames,
  });
  // On an empty database every definition the export names is one Check asks about.
  expect(Object.keys(pending).length).toBeGreaterThan(0);
  expect(snapshot()).toEqual(before);
});
