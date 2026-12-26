// The recipes list: what it filters by, how it sorts, and what a summary holds.
import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { type RecipeRepository, recipeRepository } from "../../../../src/db/models/recipe/repo";
import { type RecipeInput, recipeInputSchema, recipeSummarySchema } from "../../../../src/domain/recipes/recipe";
import { migratedDb } from "../../../helpers/db";
import { makeDefinition, makeSummary, makeUnit } from "../../../helpers/recipe";

let db: Database;
let repo: RecipeRepository;
beforeEach(async () => {
  db = migratedDb();
  repo = recipeRepository(db);
});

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

const gram = makeUnit("gram", { id: ids.g });
const dairy = { id: ids.dairy, name: "Dairy", position: 0 };
const butter = makeDefinition("butter", { id: ids.butter, aliases: ["unsalted butter"], aisle: dairy });
const spaghetti = makeDefinition("spaghetti", { id: ids.spaghetti, pluralName: "spaghetti" });
const weeknight = { id: ids.weeknight, name: "Weeknight", slug: "weeknight" };
const pastaTag = { id: ids.pasta_tag, name: "Pasta", slug: "pasta" };

/** Every field set, every child carrying its own id, so the read must equal the write. */
const fullDoc: RecipeInput = {
  id: ids.recipe,
  name: "Butter Pasta",
  description: "Two components, one pan.",
  image: "butter-pasta.webp",
  rating: 4.5,
  lastMade: "2026-09-01T08:00:00.000Z",
  recipeServings: 2,
  recipeYieldQuantity: 600,
  yieldUnit: gram,
  recipeYield: "600 g",
  prepTime: 5,
  performTime: 15,
  sourceUrl: "https://example.com/butter-pasta",
  notes: [{ id: ids.note, title: "Tip", text: "Salt the water well." }],
  tags: [pastaTag, weeknight],
  parts: [
    {
      id: ids.pasta,
      name: "Pasta",
      ingredients: [
        { id: ids.ing1, quantity: 200, unit: gram, definition: spaghetti, note: "", originalText: "200 g spaghetti", fixed: false },
        { id: ids.ing2, quantity: null, unit: null, definition: null, note: "to taste", originalText: "salt, to taste", fixed: false },
      ],
      steps: [{ id: ids.step1, text: "Boil the pasta.", title: "", summary: "", ingredientIds: [], image: null }],
    },
    {
      id: ids.sauce,
      name: "Sauce",
      ingredients: [{ id: ids.ing3, quantity: 50, unit: gram, definition: butter, note: "cold", originalText: "50 g cold butter", fixed: true }],
      steps: [{ id: ids.step2, text: "Melt the butter.", title: "", summary: "", ingredientIds: [], image: null }],
    },
    {
      id: ids.finish,
      name: "",
      ingredients: [],
      steps: [{ id: ids.step3, text: "Toss together and serve.", title: "", summary: "", ingredientIds: [], image: null }],
    },
  ],
};

const minimal = (name: string, extra: Partial<RecipeInput> = {}): RecipeInput => ({
  name,
  parts: [{ name: "", ingredients: [], steps: [] }],
  ...extra,
});

test("list returns summaries filtered by name substring and by tag slug", () => {
  const full = repo.create(recipeInputSchema.parse(fullDoc));
  const toast = repo.create(recipeInputSchema.parse(minimal("Cheese Toast", { tags: [weeknight], prepTime: 2 })));
  const soup = repo.create(recipeInputSchema.parse(minimal("Pumpkin soup", { rating: 3 })));

  const all = repo.query();
  expect(all.map((r) => r.slug).sort()).toEqual(["butter-pasta", "cheese-toast", "pumpkin-soup"]);
  for (const s of all) expect(recipeSummarySchema.parse(s)).toEqual(s);
  const bySlug = Object.fromEntries(all.map((r) => [r.slug, r]));
  expect(bySlug["butter-pasta"]).toEqual(
    makeSummary({
      id: full.id,
      slug: "butter-pasta",
      name: "Butter Pasta",
      image: "butter-pasta.webp",
      rating: 4.5,
      prepTime: 5,
      performTime: 15,
      totalTime: 20,
      lastMade: "2026-09-01T08:00:00.000Z",
      facets: full.facets,
      tags: full.tags,
      ingredientPreview: ["200 g spaghetti", "salt, to taste", "50 g butter, cold"],
    })
  );
  expect(bySlug["cheese-toast"]).toEqual(
    makeSummary({ id: toast.id, slug: "cheese-toast", name: "Cheese Toast", prepTime: 2, totalTime: 2, tags: toast.tags })
  );
  expect(bySlug["pumpkin-soup"]!.rating).toBe(3);
  expect(bySlug["pumpkin-soup"]!.tags).toEqual([]);

  expect(repo.query({ by: "filter", q: "PAST" }).map((r) => r.slug)).toEqual(["butter-pasta"]);
  expect(
    repo
      .query({ by: "filter", q: "s" })
      .map((r) => r.slug)
      .sort()
  ).toEqual(["butter-pasta", "cheese-toast", "pumpkin-soup"]);
  expect(repo.query({ by: "filter", q: "" }).length).toBe(3);
  expect(repo.query({ by: "filter", q: "nothing" })).toEqual([]);

  expect(
    repo
      .query({ by: "filter", tags: ["weeknight"] })
      .map((r) => r.slug)
      .sort()
  ).toEqual(["butter-pasta", "cheese-toast"]);
  expect(repo.query({ by: "filter", tags: ["pasta"] }).map((r) => r.slug)).toEqual(["butter-pasta"]);
  expect(repo.query({ by: "filter", tags: ["weeknight"], q: "toast" }).map((r) => r.slug)).toEqual(["cheese-toast"]);
  expect(repo.query({ by: "filter", tags: ["missing"] })).toEqual([]);
  expect(soup.tags).toEqual([]);
});

test("the name search folds case and accents in any script, and stems its words", () => {
  repo.create(recipeInputSchema.parse(minimal("Crème brûlée")));
  repo.create(recipeInputSchema.parse(minimal("Braised short ribs")));
  repo.create(recipeInputSchema.parse(minimal("Flatbread")));
  const found = (q: string) => repo.query({ by: "filter", q, sort: "name" }).map((r) => r.slug);
  expect(found("CRÈME")).toEqual(["creme-brulee"]);
  expect(found("creme brulee")).toEqual(["creme-brulee"]);
  expect(found("braise")).toEqual(["braised-short-ribs"]);
  expect(found("braising rib")).toEqual(["braised-short-ribs"]);
  expect(found("bread")).toEqual(["flatbread"]);
  expect(found("braise flatbread")).toEqual([]);
});

test("a list's summaries cost the same few reads however many recipes it holds", () => {
  const reads = () => {
    let n = 0;
    const prepare = db.prepare.bind(db);
    const query = db.query.bind(db);
    db.prepare = ((sql: string) => {
      n++;
      return prepare(sql);
    }) as typeof db.prepare;
    db.query = ((sql: string) => {
      n++;
      return query(sql);
    }) as typeof db.query;
    repo.query({ by: "filter" });
    db.prepare = prepare;
    db.query = query;
    return n;
  };
  repo.create(recipeInputSchema.parse(minimal("One", { tags: [weeknight] })));
  const one = reads();
  for (const name of ["Two", "Three", "Four", "Five", "Six"]) repo.create(recipeInputSchema.parse(minimal(name, { tags: [weeknight] })));
  expect(reads()).toBe(one);
  expect(repo.query({ by: "filter", sort: "name" }).map((r) => r.tags.map((t) => t.slug))).toEqual(Array(6).fill(["weeknight"]));
});

test("a summary's ingredientPreview is the first six lines, part order then row order, capped at six (M35.3)", () => {
  const doc: RecipeInput = {
    name: "Many Lines",
    parts: [
      {
        name: "A",
        ingredients: [1, 2, 3, 4].map((n) => ({
          quantity: n,
          unit: gram,
          definition: { id: crypto.randomUUID(), name: `ingredient ${n}` },
        })),
        steps: [],
      },
      {
        name: "B",
        ingredients: [5, 6, 7].map((n) => ({
          quantity: n,
          unit: gram,
          definition: { id: crypto.randomUUID(), name: `ingredient ${n}` },
        })),
        steps: [],
      },
    ],
  };
  const created = repo.create(recipeInputSchema.parse(doc));
  const summary = repo.query().find((r) => r.id === created.id)!;
  // Seven lines across two parts; the seventh (part B's third row) is dropped.
  expect(summary.ingredientPreview).toEqual([
    "1 g ingredient 1",
    "2 g ingredient 2",
    "3 g ingredient 3",
    "4 g ingredient 4",
    "5 g ingredient 5",
    "6 g ingredient 6",
  ]);
});

test("list filters by tags[] with any (default) and all match", () => {
  repo.create(recipeInputSchema.parse(fullDoc)); // tags: Pasta, Weeknight
  repo.create(recipeInputSchema.parse(minimal("Cheese Toast", { tags: [weeknight] })));
  repo.create(recipeInputSchema.parse(minimal("Pumpkin soup")));

  // any: either tag.
  expect(
    repo
      .query({ by: "filter", tags: ["pasta", "weeknight"] })
      .map((r) => r.slug)
      .sort()
  ).toEqual(["butter-pasta", "cheese-toast"]);
  expect(
    repo
      .query({ by: "filter", tags: ["pasta", "weeknight"], match: "any" })
      .map((r) => r.slug)
      .sort()
  ).toEqual(["butter-pasta", "cheese-toast"]);
  // all: only the recipe carrying every tag.
  expect(repo.query({ by: "filter", tags: ["pasta", "weeknight"], match: "all" }).map((r) => r.slug)).toEqual(["butter-pasta"]);
  expect(repo.query({ by: "filter", tags: ["missing"] })).toEqual([]);
  // A slug given twice is one constraint, not two.
  expect(repo.query({ by: "filter", tags: ["weeknight", "pasta", "weeknight"], match: "all" }).map((r) => r.slug)).toEqual(["butter-pasta"]);
  expect(
    repo
      .query({ by: "filter", tags: ["weeknight", "weeknight"] })
      .map((r) => r.slug)
      .sort()
  ).toEqual(["butter-pasta", "cheese-toast"]); // each once, not doubled
});

test("list filters by ingredients[]", () => {
  const full = repo.create(recipeInputSchema.parse(fullDoc)); // Pasta: spaghetti, salt; Sauce: butter
  repo.create(recipeInputSchema.parse(minimal("Cheese Toast")));
  const spaghettiId = full.parts[0]!.ingredients[0]!.definition!.id;
  const butterId = full.parts[1]!.ingredients[0]!.definition!.id;

  expect(repo.query({ by: "filter", definitions: [spaghettiId] }).map((r) => r.slug)).toEqual(["butter-pasta"]);
  expect(repo.query({ by: "filter", definitions: [butterId] }).map((r) => r.slug)).toEqual(["butter-pasta"]);
  expect(repo.query({ by: "filter", definitions: [spaghettiId, crypto.randomUUID()] }).map((r) => r.slug)).toEqual(["butter-pasta"]);
  expect(repo.query({ by: "filter", definitions: [crypto.randomUUID()] })).toEqual([]);
});

test("list filters by favourite", () => {
  repo.create(recipeInputSchema.parse(minimal("Fav", { favourite: true })));
  repo.create(recipeInputSchema.parse(minimal("Not fav")));

  expect(repo.query({ by: "filter", favourite: true }).map((r) => r.slug)).toEqual(["fav"]);
  expect(
    repo
      .query({ by: "filter", favourite: false })
      .map((r) => r.slug)
      .sort()
  ).toEqual(["fav", "not-fav"]);
  expect(
    repo
      .query()
      .map((r) => r.slug)
      .sort()
  ).toEqual(["fav", "not-fav"]);
});

test("list orders newest first", () => {
  const a = repo.create(recipeInputSchema.parse(minimal("A")));
  db.run("UPDATE recipe SET created_at = '2020-01-01T00:00:00.000Z' WHERE id = ?", [a.id]);
  const b = repo.create(recipeInputSchema.parse(minimal("B")));
  expect(repo.query().map((r) => r.id)).toEqual([b.id, a.id]);
});

test("list sorts by name, created and updated in both directions (M12.4)", () => {
  const b = repo.create(recipeInputSchema.parse(minimal("Banana cake")));
  const a = repo.create(recipeInputSchema.parse(minimal("Apple pie")));
  const c = repo.create(recipeInputSchema.parse(minimal("Carrot soup")));

  expect(repo.query({ by: "filter", sort: "name", dir: "asc" }).map((r) => r.slug)).toEqual(["apple-pie", "banana-cake", "carrot-soup"]);
  expect(repo.query({ by: "filter", sort: "name", dir: "desc" }).map((r) => r.slug)).toEqual(["carrot-soup", "banana-cake", "apple-pie"]);
  // Omitted dir defaults per key: name reads ascending.
  expect(repo.query({ by: "filter", sort: "name" }).map((r) => r.slug)).toEqual(["apple-pie", "banana-cake", "carrot-soup"]);

  db.run("UPDATE recipe SET created_at = '2020-06-01T00:00:00.000Z' WHERE id = ?", [b.id]);
  db.run("UPDATE recipe SET created_at = '2020-01-01T00:00:00.000Z' WHERE id = ?", [a.id]);
  db.run("UPDATE recipe SET created_at = '2020-03-01T00:00:00.000Z' WHERE id = ?", [c.id]);
  expect(repo.query({ by: "filter", sort: "created", dir: "asc" }).map((r) => r.slug)).toEqual(["apple-pie", "carrot-soup", "banana-cake"]);
  expect(repo.query({ by: "filter", sort: "created", dir: "desc" }).map((r) => r.slug)).toEqual(["banana-cake", "carrot-soup", "apple-pie"]);
  // Omitted sort/dir keeps the original newest-created-first order.
  expect(repo.query().map((r) => r.slug)).toEqual(["banana-cake", "carrot-soup", "apple-pie"]);
  // Omitted dir defaults per key: created reads newest first.
  expect(repo.query({ by: "filter", sort: "created" }).map((r) => r.slug)).toEqual(["banana-cake", "carrot-soup", "apple-pie"]);

  db.run("UPDATE recipe SET updated_at = '2021-06-01T00:00:00.000Z' WHERE id = ?", [b.id]);
  db.run("UPDATE recipe SET updated_at = '2021-01-01T00:00:00.000Z' WHERE id = ?", [a.id]);
  db.run("UPDATE recipe SET updated_at = '2021-03-01T00:00:00.000Z' WHERE id = ?", [c.id]);
  expect(repo.query({ by: "filter", sort: "updated", dir: "asc" }).map((r) => r.slug)).toEqual(["apple-pie", "carrot-soup", "banana-cake"]);
  expect(repo.query({ by: "filter", sort: "updated", dir: "desc" }).map((r) => r.slug)).toEqual(["banana-cake", "carrot-soup", "apple-pie"]);
});

test("list sorts by lastMade and rating, nulls last regardless of direction (M12.4)", () => {
  repo.create(recipeInputSchema.parse(minimal("Banana cake", { rating: 3 }))); // no lastMade
  repo.create(recipeInputSchema.parse(minimal("Apple pie", { lastMade: "2026-01-01T00:00:00.000Z" }))); // no rating
  repo.create(recipeInputSchema.parse(minimal("Carrot soup", { rating: 5, lastMade: "2026-06-01T00:00:00.000Z" })));

  expect(repo.query({ by: "filter", sort: "lastMade", dir: "asc" }).map((r) => r.slug)).toEqual(["apple-pie", "carrot-soup", "banana-cake"]);
  expect(repo.query({ by: "filter", sort: "lastMade", dir: "desc" }).map((r) => r.slug)).toEqual(["carrot-soup", "apple-pie", "banana-cake"]);

  expect(repo.query({ by: "filter", sort: "rating", dir: "asc" }).map((r) => r.slug)).toEqual(["banana-cake", "carrot-soup", "apple-pie"]);
  expect(repo.query({ by: "filter", sort: "rating", dir: "desc" }).map((r) => r.slug)).toEqual(["carrot-soup", "banana-cake", "apple-pie"]);
});

test("list sort random is stable for a given seed, reshuffles for a different one, and keeps the same rows (M12.4)", () => {
  const created = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon"].map((name) => repo.create(recipeInputSchema.parse(minimal(name))));

  const first = repo.query({ by: "filter", sort: "random", seed: "seed-a" }).map((r) => r.id);
  const again = repo.query({ by: "filter", sort: "random", seed: "seed-a" }).map((r) => r.id);
  expect(again).toEqual(first);
  expect(first.slice().sort()).toEqual(created.map((r) => r.id).sort());

  // The ids here are fresh UUIDs, so which permutation a seed lands on differs
  // every run and two seeds collide on five rows about once in 120. That a
  // given seed reshuffles a given sample is pinned deterministically over
  // fixed ids in test/domain/recipes/recipe/sort.test.ts; what matters here is that
  // the seed reaches the query at all, so it is enough that one of several
  // seeds reorders.
  const others = ["seed-b", "seed-c", "seed-d"].map((seed) => repo.query({ by: "filter", sort: "random", seed }).map((r) => r.id));
  expect(others.some((order) => order.join() !== first.join())).toBe(true);

  // A filter still applies before the shuffle.
  expect(repo.query({ by: "filter", sort: "random", seed: "seed-a", q: "alp" }).map((r) => r.slug)).toEqual(["alpha"]);
});

test("shelfCounts is all zeros with no recipes", () => {
  expect(repo.shelfCounts()).toEqual({ all: 0, try: 0 });
});
