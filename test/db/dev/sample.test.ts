// Sample recipes (dev only): three documents through the repository, idempotent by slug,
// and visible through the listRecipes server function.
import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { listRecipes } from "../../../src/api/rpc/recipes";
import { definitionRef, unitRef } from "../../../src/db/dev/references";
import { parseSampleArgs, seedSample } from "../../../src/db/dev/sample";
import { SAMPLE_RECIPES } from "../../../src/db/dev/sampleRecipes";
import { recipeRepository } from "../../../src/db/models/recipe/repo";
import { timelineRepository } from "../../../src/db/models/timeline/repo";
import { seed } from "../../../src/db/seed/seed";
import { DEFAULT_UNITS } from "../../../src/db/seed/units";
import { recipeInputSchema, recipeSchema } from "../../../src/domain/recipes/recipe";
import { getDb } from "../../../src/server/core/db";
import { migratedDb } from "../../helpers/db";
import { callServerFn, useTempDataDir } from "../../helpers/server";

useTempDataDir();

let db: Database;
beforeEach(async () => {
  db = migratedDb();
  seed(db);
});

const count = (table: string) => db.query<{ n: number }, []>(`SELECT count(*) AS n FROM ${table}`).get()!.n;

test("the sample documents are valid RecipeInput and have distinct names", () => {
  expect(SAMPLE_RECIPES).toHaveLength(3);
  for (const doc of SAMPLE_RECIPES) expect(recipeInputSchema.safeParse(doc).success).toBe(true);
  expect(new Set(SAMPLE_RECIPES.map((r) => r.name)).size).toBe(3);
  expect(SAMPLE_RECIPES.map((r) => r.parts.length).sort()).toEqual([1, 3, 3]);
  expect(SAMPLE_RECIPES.every((r) => r.image === undefined || r.image === null)).toBe(true);
});

test("seeds three recipes that read back as full documents", () => {
  const { recipes: created } = seedSample(db);
  expect(created).toHaveLength(3);
  expect(count("recipe")).toBe(3);
  for (const doc of created) expect(recipeSchema.safeParse(doc).success).toBe(true);

  const listed = recipeRepository(db).query();
  expect(listed.map((r) => r.name).sort()).toEqual(["Anzac Biscuits", "Lemon Tart", "Roast Pumpkin Soup with Garlic Croutons"]);
  expect(listed.every((r) => r.image === null)).toBe(true);
  expect(listed.some((r) => r.rating !== null)).toBe(true);
  expect(listed.every((r) => r.tags.length > 0)).toBe(true);
});

test("one recipe has three parts in order, one has two named parts plus the unnamed body, one is flat", () => {
  seedSample(db);
  const repo = recipeRepository(db);

  const tart = repo.get("lemon-tart")!;
  expect(tart.parts.map((c) => c.name)).toEqual(["Pastry", "Filling", "To finish"]);
  expect(tart.parts.every((c) => c.ingredients.length > 0 && c.steps.length > 0)).toBe(true);
  expect(tart.notes.map((n) => n.title)).toEqual(["Blind baking", "Wobble"]);
  expect(tart.recipeServings).toBe(8);
  expect(tart.prepTime).toBe(40);
  expect(tart.performTime).toBe(50);

  const soup = repo.get("roast-pumpkin-soup-with-garlic-croutons")!;
  expect(soup.parts.map((c) => c.name)).toEqual(["Soup", "Garlic croutons", ""]);
  expect(soup.parts[2]!.steps).toHaveLength(1);
  expect(soup.parts[2]!.ingredients).toEqual([]);
  expect(soup.yieldUnit?.name).toBe("litre");

  const biscuits = repo.get("anzac-biscuits")!;
  expect(biscuits.parts).toHaveLength(1);
  expect(biscuits.parts[0]!.name).toBe("");
  expect(biscuits.parts[0]!.steps.length).toBeGreaterThan(0);
  expect(biscuits.rating).toBe(5);
});

test("each sample recipe has at least one linked step, and every link names a row in its own part", () => {
  seedSample(db);
  const repo = recipeRepository(db);
  for (const slug of ["anzac-biscuits", "roast-pumpkin-soup-with-garlic-croutons", "lemon-tart"]) {
    const doc = repo.get(slug)!;
    const linkedSteps = doc.parts.flatMap((p) => p.steps).filter((s) => s.ingredientIds.length > 0);
    expect(linkedSteps.length).toBeGreaterThan(0);
    for (const part of doc.parts) {
      const ids = new Set(part.ingredients.map((i) => i.id));
      for (const s of part.steps) for (const ingredientId of s.ingredientIds) expect(ids.has(ingredientId)).toBe(true);
    }
  }
});

test("fixed, null-quantity and text-only rows survive the round trip", () => {
  seedSample(db);
  const repo = recipeRepository(db);

  const soupRows = repo.get("roast-pumpkin-soup-with-garlic-croutons")!.parts[0]!.ingredients;
  const bayLeaf = soupRows.find((i) => i.definition?.name === "bay leaf")!;
  expect(bayLeaf).toMatchObject({ quantity: 1, fixed: true, unit: null });
  const salt = soupRows.find((i) => i.definition?.name === "salt")!;
  expect(salt).toMatchObject({ quantity: null, unit: null, note: "to taste", fixed: false });

  const tart = repo.get("lemon-tart")!;
  const textOnly = tart.parts.flatMap((c) => c.ingredients).filter((i) => i.definition === null);
  expect(textOnly.map((i) => i.originalText)).toEqual(["Finely grated zest of 2 lemons", "Icing sugar, for dusting"]);
  expect(textOnly.every((i) => i.quantity === null && i.unit === null)).toBe(true);
  expect(tart.parts[0]!.ingredients.find((i) => i.definition?.name === "salt")).toMatchObject({ quantity: 1, fixed: true });
  expect(tart.parts[0]!.ingredients.find((i) => i.definition?.name === "salt")!.unit?.name).toBe("pinch");
});

test("references resolve to the seeded units and shared ingredients and tags", () => {
  seedSample(db);
  expect(count("unit")).toBe(DEFAULT_UNITS.length);
  const seededGram = db.query<{ id: string }, []>("SELECT id FROM unit WHERE name = 'gram'").get()!.id;
  const flour = recipeRepository(db)
    .get("anzac-biscuits")!
    .parts[0]!.ingredients.find((i) => i.definition?.name === "brown sugar")!;
  expect(flour.unit?.id).toBe(seededGram);

  // "butter" appears in two recipes and "Baking" tags two: one row each.
  expect(db.query<{ n: number }, []>("SELECT count(*) AS n FROM ingredient_definition WHERE name = 'butter'").get()!.n).toBe(1);
  expect(db.query<{ n: number }, []>("SELECT count(*) AS n FROM tag WHERE name = 'Baking'").get()!.n).toBe(1);
  expect(db.query<{ n: number }, []>("SELECT count(*) AS n FROM recipe_tag rt JOIN tag t ON t.id = rt.tag_id WHERE t.slug = 'baking'").get()!.n).toBe(2);
});

test("one recipe is favourited, one carries a source URL, and one has two timeline events", () => {
  seedSample(db);
  const repo = recipeRepository(db);

  const biscuits = repo.get("anzac-biscuits")!;
  expect(biscuits.favourite).toBe(true);
  expect(repo.get("lemon-tart")!.favourite).toBe(false);
  expect(repo.get("roast-pumpkin-soup-with-garlic-croutons")!.favourite).toBe(false);

  const soup = repo.get("roast-pumpkin-soup-with-garlic-croutons")!;
  expect(soup.sourceUrl).toBe("https://www.homegrown-kitchen.example/recipes/roast-pumpkin-soup-with-garlic-croutons");
  expect(biscuits.sourceUrl).toBeNull();

  const tart = repo.get("lemon-tart")!;
  const events = timelineRepository(db).list(tart.id);
  expect(events).toHaveLength(2);
  expect(events.map((e) => e.occurredOn)).toEqual(["2026-09-06", "2026-08-16"]);
  expect(tart.lastMade).toBe("2026-09-06T00:00:00.000Z");
});

test("seeding twice leaves three recipes, two timeline events and no duplicate children", () => {
  seedSample(db);
  expect(count("timeline_event")).toBe(2);
  const before = {
    recipe: count("recipe"),
    part: count("part"),
    ingredient: count("ingredient"),
    step: count("step"),
    definition: count("ingredient_definition"),
    tag: count("tag"),
    timeline_event: count("timeline_event"),
  };
  const second = seedSample(db);
  expect(second.recipes).toEqual([]);
  expect(count("recipe")).toBe(3);
  expect({
    recipe: count("recipe"),
    part: count("part"),
    ingredient: count("ingredient"),
    step: count("step"),
    definition: count("ingredient_definition"),
    tag: count("tag"),
    timeline_event: count("timeline_event"),
  }).toEqual(before);
});

test("skips only the recipes whose slug exists and does not touch the user's copy", () => {
  const repo = recipeRepository(db);
  const mine = repo.create(recipeInputSchema.parse({ name: "Lemon Tart", parts: [{ name: "", ingredients: [], steps: [] }] }));
  const { recipes: created } = seedSample(db);
  expect(created.map((r) => r.slug).sort()).toEqual(["anzac-biscuits", "roast-pumpkin-soup-with-garlic-croutons"]);
  expect(count("recipe")).toBe(3);
  expect(repo.get("lemon-tart")).toEqual(mine);
  expect(timelineRepository(db).list(mine.id)).toEqual([]);
});

test("works without the units seed, creating the units it names", async () => {
  const bare = migratedDb();
  seedSample(bare);
  expect(bare.query<{ n: number }, []>("SELECT count(*) AS n FROM recipe").get()!.n).toBe(3);
  expect(recipeRepository(bare).get("anzac-biscuits")!.parts[0]!.ingredients[3]!.unit).toMatchObject({
    name: "gram",
    abbreviation: "g",
    useAbbreviation: true,
  });
  bare.close();
});

test("listRecipes shows the three sample recipes", async () => {
  seedSample(getDb());
  const listed = await callServerFn(listRecipes, {});
  expect(listed.map((r) => r.name).sort()).toEqual(["Anzac Biscuits", "Lemon Tart", "Roast Pumpkin Soup with Garlic Croutons"]);
  expect((await callServerFn(listRecipes, { tag: "baking" })).map((r) => r.slug).sort()).toEqual(["anzac-biscuits", "lemon-tart"]);
});

test("dev:sample takes no arguments", () => {
  expect(() => parseSampleArgs([])).not.toThrow();
  expect(() => parseSampleArgs(["--sample"])).toThrow(/Unknown argument --sample/);
});

test("the samples make no unit or ingredient of their own: every one is the seed's", () => {
  const before = { unit: count("unit"), definition: count("ingredient_definition") };
  seedSample(db);
  expect({ unit: count("unit"), definition: count("ingredient_definition") }).toEqual(before);
});

test("a reference to a name the seed does not have throws", () => {
  expect(() => definitionRef("boiling water")).toThrow(/not a seeded ingredient/);
  expect(() => unitRef("handful")).toThrow(/not a seeded unit/);
  expect(definitionRef("tea bag")).toMatchObject({ name: "tea bag", pluralName: "tea bags", aisle: { name: "Drinks" } });
});
