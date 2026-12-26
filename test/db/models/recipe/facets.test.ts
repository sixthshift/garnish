// A recipe's facets as stored: every layer round-trips, is filtered by and counted.
import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { type RecipeRepository, recipeRepository } from "../../../../src/db/models/recipe/repo";
import { noFacets, type RecipeInput, recipeInputSchema } from "../../../../src/domain/recipes/recipe";
import { migratedDb } from "../../../helpers/db";
import { makeDefinition } from "../../../helpers/recipe";

let db: Database;
let repo: RecipeRepository;
beforeEach(async () => {
  db = migratedDb();
  repo = recipeRepository(db);
});

function _count(table: string): number {
  return db.query<{ n: number }, []>(`SELECT count(*) AS n FROM ${table}`).get()!.n;
}

const ids = {
  recipe: "11111111-1111-4111-8111-111111111111",
  pasta: "22222222-2222-4222-8222-222222222222",
  sauce: "33333333-3333-4333-8333-333333333333",
  finish: "34343434-3434-4343-8343-343434343434",
  g: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  ml: "abababab-abab-4bab-8bab-abababababab",
  butter: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  spaghetti: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  weeknight: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  pasta_tag: "d2d2d2d2-d2d2-4d2d-8d2d-d2d2d2d2d2d2",
  dairy: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  note: "f1f1f1f1-f1f1-4f1f-8f1f-f1f1f1f1f1f1",
  ing1: "01010101-0101-4101-8101-010101010101",
  ing2: "02020202-0202-4202-8202-020202020202",
  ing3: "03030303-0303-4303-8303-030303030303",
  step1: "04040404-0404-4404-8404-040404040404",
  step2: "05050505-0505-4505-8505-050505050505",
  step3: "06060606-0606-4606-8606-060606060606",
};
const dairy = { id: ids.dairy, name: "Dairy", position: 0 };
const _butter = makeDefinition("butter", { id: ids.butter, aliases: ["unsalted butter"], aisle: dairy });
const _spaghetti = makeDefinition("spaghetti", { id: ids.spaghetti, pluralName: "spaghetti" });
const _weeknight = { id: ids.weeknight, name: "Weeknight", slug: "weeknight" };

const minimal = (name: string, extra: Partial<RecipeInput> = {}): RecipeInput => ({
  name,
  parts: [{ name: "", ingredients: [], steps: [] }],
  ...extra,
});

test("the week facet round-trips through create, update and the list summary, and defaults to not said", () => {
  expect(repo.create(recipeInputSchema.parse(minimal("Plain"))).facets.week).toEqual([]);
  const created = repo.create(recipeInputSchema.parse(minimal("Toast", { facets: { ...noFacets(), week: ["weeknight"] } })));
  expect(created.facets.week).toEqual(["weeknight"]);
  expect(repo.query().find((r) => r.id === created.id)!.facets.week).toEqual(["weeknight"]);
  const both = repo.ref(created.id).replace(recipeInputSchema.parse(minimal("Toast", { facets: { ...noFacets(), week: ["weekend", "weeknight"] } })))!;
  expect(both.facets.week).toEqual(["weeknight", "weekend"]);
});

test("list filters by the week facet and by never made", () => {
  repo.create(recipeInputSchema.parse(minimal("Laksa", { facets: { ...noFacets(), week: ["weeknight"] }, lastMade: "2026-09-01T08:00:00.000Z" })));
  repo.create(recipeInputSchema.parse(minimal("Lamb shoulder", { facets: { ...noFacets(), week: ["weekend"] }, lastMade: "2026-08-01T08:00:00.000Z" })));
  repo.create(recipeInputSchema.parse(minimal("Birria", { facets: { ...noFacets(), week: ["weekend"] } })));
  repo.create(recipeInputSchema.parse(minimal("Eggplant")));
  const slugs = (filter: object) =>
    repo
      .query({ by: "filter", ...filter })
      .map((r) => r.slug)
      .sort();
  expect(slugs({ facets: { ...noFacets(), week: ["weeknight"] } })).toEqual(["laksa"]);
  expect(slugs({ facets: { ...noFacets(), week: ["weekend"] } })).toEqual(["birria", "lamb-shoulder"]);
  expect(slugs({ neverMade: true })).toEqual(["birria", "eggplant"]);
  expect(slugs({ facets: { ...noFacets(), week: ["weekend"] }, neverMade: true })).toEqual(["birria"]);
  // A desktop's filters column counts each shelf over the whole library (M47.4).
  expect(repo.shelfCounts()).toEqual({ all: 4, try: 2 });
});

// Facets: seven layers of fixed values, each a set.

test("facets round-trip through create, update and the list summary, in each list's own order, and default to none said", () => {
  expect(repo.create(recipeInputSchema.parse(minimal("Plain"))).facets).toEqual(noFacets());
  const created = repo.create(
    recipeInputSchema.parse(
      minimal("Larb", { facets: { course: ["salad", "main"], cuisine: ["thai"], diet: ["gluten-free", "dairy-free"], season: ["summer"] } })
    )
  );
  expect(created.facets).toEqual({ ...noFacets(), course: ["main", "salad"], cuisine: ["thai"], diet: ["gluten-free", "dairy-free"], season: ["summer"] });
  expect(repo.query().find((r) => r.id === created.id)!.facets).toEqual(created.facets);
  const replaced = repo.ref(created.id).replace(recipeInputSchema.parse(minimal("Larb", { facets: { mainIngredient: ["pork"] } })))!;
  expect(replaced.facets).toEqual({ ...noFacets(), mainIngredient: ["pork"] });
});

test("a value given twice is stored once, and an unknown value is refused by the document", () => {
  const created = repo.create(recipeInputSchema.parse(minimal("Dal", { facets: { diet: ["vegan", "vegan"] } })));
  expect(created.facets.diet).toEqual(["vegan"]);
  expect(recipeInputSchema.safeParse(minimal("Dal", { facets: { diet: ["paleo" as never] } })).success).toBe(false);
});

test("a stored value the lists no longer hold is dropped on the way out", () => {
  const created = repo.create(recipeInputSchema.parse(minimal("Dal", { facets: { diet: ["vegan"] } })));
  db.run("INSERT INTO recipe_facet (recipe_id, layer, value) VALUES (?, 'diet', 'paleo')", [created.id]);
  expect(repo.getById(created.id)!.facets.diet).toEqual(["vegan"]);
});

test("ref(id).facets replaces every layer alone, leaves updated_at, and reports whether the id exists", () => {
  const created = repo.create(recipeInputSchema.parse(minimal("Toast", { facets: { course: ["snack"] } })));
  expect(repo.ref(created.id).facets({ ...noFacets(), meal: ["breakfast"] })).toBe(true);
  const stored = repo.getById(created.id)!;
  expect(stored.facets).toEqual({ ...noFacets(), meal: ["breakfast"] });
  expect(stored.updatedAt).toBe(created.updatedAt);
  expect(repo.ref(ids.recipe).facets(noFacets())).toBe(false);
});

test("the filter asks any of a layer's values and every layer given, and the counts are over the whole collection", () => {
  repo.create(recipeInputSchema.parse(minimal("Pad see ew", { facets: { course: ["main"], cuisine: ["thai"] } })));
  repo.create(recipeInputSchema.parse(minimal("Pho", { facets: { course: ["main", "soup"], cuisine: ["vietnamese"] } })));
  repo.create(recipeInputSchema.parse(minimal("Nuoc cham", { facets: { course: ["sauce"], cuisine: ["vietnamese"] } })));
  repo.create(recipeInputSchema.parse(minimal("Toast")));
  const slugs = (facets: object) =>
    repo
      .query({ by: "filter", facets })
      .map((r) => r.slug)
      .sort();
  expect(slugs({ cuisine: ["thai", "vietnamese"] })).toEqual(["nuoc-cham", "pad-see-ew", "pho"]);
  expect(slugs({ cuisine: ["vietnamese"], course: ["main"] })).toEqual(["pho"]);
  expect(slugs({ course: [] })).toEqual(["nuoc-cham", "pad-see-ew", "pho", "toast"]);
  expect(repo.facetCounts()).toEqual(
    expect.arrayContaining([
      { layer: "course", value: "main", count: 2 },
      { layer: "cuisine", value: "vietnamese", count: 2 },
      { layer: "course", value: "sauce", count: 1 },
    ])
  );
});

test("deleting a recipe takes its facets", () => {
  const created = repo.create(recipeInputSchema.parse(minimal("Dal", { facets: { diet: ["vegan"] } })));
  repo.remove(created.id);
  expect(db.query("SELECT count(*) AS n FROM recipe_facet").get()).toEqual({ n: 0 });
});
