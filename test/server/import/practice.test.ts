// A lesson's practice recipe made the household's own: saved the way an import
// nobody reviews is (`saveRead`), its lines parsed against the household's definitions and units, a second
// save finding the first, and an unknown lesson or recipe not found.
import { expect, test } from "vitest";
import { savePracticeRecipe } from "../../../src/api/rpc/library";
import definitions from "../../../src/db/models/ingredientDefinition/repo";
import recipes from "../../../src/db/models/recipe/repo";
import { type Entry, loadEntry } from "../../../src/domain/library/library";
import { NotFound } from "../../../src/server/core/errors";
import { practiceSource, savePractice } from "../../../src/server/import/practice";
import { callServerFn, useTempDataDir } from "../../helpers/server";

useTempDataDir();

const braising = (await loadEntry("braising")) as Entry;
const first = braising.practice![0]!;

test("a practice recipe is saved as the household's own: its servings, its lines parsed, its steps, its source the lesson", async () => {
  const saved = await savePractice("braising", 0);
  if (saved.status !== "saved") throw new Error(`expected a save, got ${saved.status}`);
  expect(saved.name).toBe(first.name);

  const recipe = recipes.get(saved.slug)!;
  expect(recipe.recipeServings).toBe(first.serves);
  expect(recipe.description).toBe(first.shows);
  expect(recipe.sourceUrl).toBe(practiceSource("braising"));
  const part = recipe.parts[0]!;
  expect(part.ingredients.map((row) => row.originalText)).toEqual(first.ingredients);
  expect(part.steps.map((step) => step.text)).toEqual(first.steps);
  // A line's definition is matched or made, as an import makes it: every row with a definition names one the household now has.
  const made = new Set(definitions.list().map((definition) => definition.id));
  expect(part.ingredients.filter((row) => row.definition !== null).length).toBeGreaterThan(0);
  for (const row of part.ingredients) if (row.definition) expect(made.has(row.definition.id)).toBe(true);
  expect(saved.definitionsCreated.length).toBeGreaterThan(0);
});

test("a second save names the first rather than saving it twice", async () => {
  const saved = await callServerFn(savePracticeRecipe, { slug: "braising", index: 0 });
  expect(saved.status).toBe("saved");
  const again = await callServerFn(savePracticeRecipe, { slug: "braising", index: 0 });
  expect(again).toMatchObject({ status: "duplicate", existing: { name: first.name } });
  expect(recipes.query({ by: "name", name: first.name })).toHaveLength(1);
});

test("a lesson or a practice recipe that is not there is not found", async () => {
  await expect(savePractice("no-such-lesson", 0)).rejects.toBeInstanceOf(NotFound);
  await expect(savePractice("braising", braising.practice!.length)).rejects.toBeInstanceOf(NotFound);
});
