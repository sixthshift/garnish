// Recipe repository against :memory: with the real migration: round-trip of a
// full document, update replacing children, delete cascading, list filters.
import type { Database } from "bun:sqlite";
import { beforeEach, describe, expect, test } from "vitest";
import { type RecipeRepository, recipeRepository } from "../../src/db/models/recipe/repo";
import { printStep, stepActionSchema } from "../../src/domain/recipes/form";
import { noFacets, type RecipeInput, recipeInputSchema, recipeSchema, recipeSummarySchema } from "../../src/domain/recipes/recipe";
import { action } from "../domain/recipes/form/fixtures";
import { migratedDb } from "../helpers/db";
import { formedStep, restyledAction, restyledPart } from "../helpers/restyle";

let db: Database;
let repo: RecipeRepository;
beforeEach(async () => {
  db = migratedDb();
  repo = recipeRepository(db);
});

function count(table: string): number {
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

const gram = {
  id: ids.g,
  name: "gram",
  pluralName: "grams",
  abbreviation: "g",
  useAbbreviation: true,
  fraction: false,
  portion: false,
  standardQuantity: null,
  standardUnitId: null,
};
const dairy = { id: ids.dairy, name: "Dairy", position: 0 };
const butter = {
  id: ids.butter,
  name: "butter",
  pluralName: null,
  aliases: ["unsalted butter"],
  aisle: dairy,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
};
const spaghetti = {
  id: ids.spaghetti,
  name: "spaghetti",
  pluralName: "spaghetti",
  aliases: [],
  aisle: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
};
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

test("create round-trips a full document and creates its references", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));

  expect(recipeSchema.parse(created)).toEqual(created);
  expect(created.slug).toBe("butter-pasta");
  expect(created.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  expect(created.updatedAt).toBe(created.createdAt);

  // New references were inserted from the document; their ids are the server's.
  expect(count("unit")).toBe(1);
  expect(count("ingredient_definition")).toBe(2);
  expect(count("aisle")).toBe(1);
  expect(count("tag")).toBe(2);
  const g = created.yieldUnit!;
  const definitionByName = Object.fromEntries(
    created.parts
      .flatMap((c) => c.ingredients)
      .filter((i) => i.definition)
      .map((i) => [i.definition!.name, i.definition!])
  );
  const tagByName = Object.fromEntries(created.tags.map((t) => [t.name, t]));
  expect(g).toEqual({ ...gram, id: g.id });
  expect(definitionByName.butter).toEqual({ ...butter, id: definitionByName.butter!.id, aisle: { ...dairy, id: definitionByName.butter!.aisle!.id } });
  expect(definitionByName.spaghetti).toEqual({ ...spaghetti, id: definitionByName.spaghetti!.id });
  expect(tagByName.Weeknight).toEqual({ ...weeknight, id: tagByName.Weeknight!.id });
  expect(tagByName.Pasta).toEqual({ ...pastaTag, id: tagByName.Pasta!.id });

  // Everything else is exactly what was written, including child ids and order.
  const { createdAt, updatedAt, slug, ...rest } = created;
  const expected = recipeInputSchema.parse(fullDoc);
  const withServerIds = {
    ...expected,
    restyledAt: null, // read-only, and nothing has been restyled (M37.5)
    yieldUnit: g,
    tags: [tagByName.Pasta, tagByName.Weeknight],
    parts: expected.parts.map((c) => ({
      ...c,
      ingredients: c.ingredients.map((i) => ({ ...i, unit: i.unit ? g : null, definition: i.definition ? definitionByName[i.definition.name] : null })),
    })),
  };
  expect(rest).toEqual(withServerIds);

  // Read paths agree.
  expect(repo.get("butter-pasta")).toEqual(created);
  expect(repo.getById(ids.recipe)).toEqual(created);
  expect(repo.get("nope")).toBeNull();
  expect(repo.getById("nope")).toBeNull();

  // Writing the read document back is a no-op on content: the editor saves exactly what it loaded.
  const again = repo.ref(created.id).replace(recipeInputSchema.parse(created))!;
  expect({ ...again, updatedAt: created.updatedAt }).toEqual(created);
});

test("create resolves references by id, then by name case-insensitively, and never edits existing rows", () => {
  const first = repo.create(recipeInputSchema.parse(fullDoc));
  const g = first.yieldUnit!;

  const second = repo.create(
    recipeInputSchema.parse(
      minimal("Buttered Toast", {
        yieldUnit: { ...gram, id: g.id, abbreviation: "grams!" }, // by id; attributes ignored
        tags: [{ id: crypto.randomUUID(), name: "WEEKNIGHT", slug: "whatever" }], // by name
        parts: [
          {
            name: "",
            ingredients: [
              {
                quantity: 10,
                unit: { ...gram, id: crypto.randomUUID(), name: " Gram " },
                definition: { ...butter, id: crypto.randomUUID(), name: "Butter" },
                note: "",
                originalText: "",
                fixed: false,
              },
            ],
            steps: [],
          },
        ],
      })
    )
  );

  expect(count("unit")).toBe(1);
  expect(count("ingredient_definition")).toBe(2);
  expect(count("tag")).toBe(2);
  expect(second.yieldUnit).toEqual(g);
  expect(second.parts[0]!.ingredients[0]!.unit).toEqual(g);
  expect(second.parts[0]!.ingredients[0]!.definition!.name).toBe("butter");
  expect(second.tags.map((t) => t.name)).toEqual(["Weeknight"]);
});

test("slugs are lowercase ASCII, de-duplicated with -2, -3", () => {
  expect(repo.create(recipeInputSchema.parse(minimal("Crème Brûlée!"))).slug).toBe("creme-brulee");
  expect(repo.create(recipeInputSchema.parse(minimal("Creme brulee"))).slug).toBe("creme-brulee-2");
  expect(repo.create(recipeInputSchema.parse(minimal("CREME BRULEE"))).slug).toBe("creme-brulee-3");
  expect(repo.create(recipeInputSchema.parse(minimal("???"))).slug).toBe("untitled");
});

test("update replaces components, steps, notes and tags in place and keeps id and slug", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));

  const updated = repo.ref(created.id).replace(
    recipeInputSchema.parse({
      ...fullDoc,
      description: "Now flat.",
      rating: 5,
      tags: [weeknight],
      notes: [],
      parts: [
        {
          name: "",
          ingredients: [
            {
              quantity: 1,
              unit: null,
              definition: { ...butter, id: crypto.randomUUID(), name: "Parmesan" },
              note: "",
              originalText: "a handful of parmesan",
              fixed: false,
            },
          ],
          steps: [{ id: ids.step1, text: "Grate.", title: "", summary: "", ingredientIds: [], image: null }],
        },
        { name: "", ingredients: [], steps: [{ text: "Serve." }, { text: "Eat." }] },
      ],
    })
  )!;

  expect(updated.id).toBe(created.id);
  expect(updated.slug).toBe("butter-pasta");
  expect(updated.createdAt).toBe(created.createdAt);
  expect(updated.updatedAt >= created.updatedAt).toBe(true);
  expect(updated.description).toBe("Now flat.");
  expect(updated.rating).toBe(5);
  expect(updated.notes).toEqual([]);
  expect(updated.tags.map((t) => t.name)).toEqual(["Weeknight"]);
  expect(updated.parts).toHaveLength(2);
  expect(updated.parts[0]!.name).toBe("");
  expect(updated.parts[0]!.ingredients).toHaveLength(1);
  expect(updated.parts[0]!.ingredients[0]!.definition!.name).toBe("Parmesan");
  expect(updated.parts[0]!.steps).toEqual([{ id: ids.step1, text: "Grate.", title: "", summary: "", ingredientIds: [], image: null, actions: null }]);
  expect(updated.parts[1]!.steps.map((s) => s.text)).toEqual(["Serve.", "Eat."]);

  // Old children are gone from the tables, not just from the document.
  expect(count("part")).toBe(2);
  expect(count("ingredient")).toBe(1);
  expect(count("step")).toBe(3);
  expect(count("recipe_note")).toBe(0);
  expect(count("recipe_tag")).toBe(1);
  // References survive an update that stops using them.
  expect(count("ingredient_definition")).toBe(3);
  expect(count("tag")).toBe(2);
  expect(count("unit")).toBe(1);

  expect(repo.get("butter-pasta")).toEqual(updated);
  expect(repo.ref("missing").replace(recipeInputSchema.parse(minimal("x")))).toBeNull();
});

test("update regenerates the slug only when the name changes", () => {
  repo.create(recipeInputSchema.parse(minimal("Toast-2")));
  const created = repo.create(recipeInputSchema.parse(minimal("Toast")));
  expect(created.slug).toBe("toast");

  expect(repo.ref(created.id).replace(recipeInputSchema.parse(minimal("Toast", { description: "same name" })))!.slug).toBe("toast");
  const renamed = repo.ref(created.id).replace(recipeInputSchema.parse(minimal("Toast 2")))!;
  expect(renamed.slug).toBe("toast-2-2"); // "toast-2" is taken by the other recipe
  expect(repo.get("toast")).toBeNull();
  expect(repo.get("toast-2-2")!.id).toBe(created.id);
  // Renaming back reclaims the free slug rather than suffixing against itself.
  expect(repo.ref(created.id).replace(recipeInputSchema.parse(minimal("Toast")))!.slug).toBe("toast");
});

test("a failing write leaves the previous recipe intact", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));
  const bad = recipeInputSchema.parse({ ...fullDoc, description: "broken" });
  // Duplicate child id inside one document violates the primary key mid-transaction.
  bad.parts[0]!.steps = [
    { id: ids.step1, text: "dup", title: "", summary: "", ingredientIds: [], image: null, actions: null },
    { id: ids.step1, text: "dup", title: "", summary: "", ingredientIds: [], image: null, actions: null },
  ];

  expect(() => repo.ref(created.id).replace(bad)).toThrow(/UNIQUE|PRIMARY/);
  expect(repo.get("butter-pasta")).toEqual(created);
  expect(count("recipe")).toBe(1);

  expect(() =>
    repo.create(
      recipeInputSchema.parse({
        ...minimal("Broken"),
        parts: [
          {
            name: "",
            ingredients: [],
            steps: [
              { id: ids.step1, text: "dup", title: "", summary: "", ingredientIds: [], image: null },
              { id: ids.step1, text: "dup", title: "", summary: "", ingredientIds: [], image: null },
            ],
          },
        ],
      })
    )
  ).toThrow(/UNIQUE|PRIMARY/);
  expect(count("recipe")).toBe(1);
  expect(count("part")).toBe(3);
});

test("remove cascades to every child and leaves references", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));
  repo.create(recipeInputSchema.parse(minimal("Other", { tags: [weeknight] })));

  expect(repo.remove(created.id)).toBe(true);
  expect(repo.remove(created.id)).toBe(false);

  expect(repo.get("butter-pasta")).toBeNull();
  expect(count("recipe")).toBe(1);
  expect(count("part")).toBe(1);
  expect(count("ingredient")).toBe(0);
  expect(count("step")).toBe(0);
  expect(count("recipe_note")).toBe(0);
  expect(count("recipe_tag")).toBe(1);
  expect(count("unit")).toBe(1);
  expect(count("ingredient_definition")).toBe(2);
  expect(count("aisle")).toBe(1);
  expect(count("tag")).toBe(2);
});

test("list returns summaries filtered by name substring and by tag slug", () => {
  const full = repo.create(recipeInputSchema.parse(fullDoc));
  const toast = repo.create(recipeInputSchema.parse(minimal("Cheese Toast", { tags: [weeknight], prepTime: 2 })));
  const soup = repo.create(recipeInputSchema.parse(minimal("Pumpkin soup", { rating: 3 })));

  const all = repo.query();
  expect(all.map((r) => r.slug).sort()).toEqual(["butter-pasta", "cheese-toast", "pumpkin-soup"]);
  for (const s of all) expect(recipeSummarySchema.parse(s)).toEqual(s);
  const bySlug = Object.fromEntries(all.map((r) => [r.slug, r]));
  expect(bySlug["butter-pasta"]).toEqual({
    id: full.id,
    slug: "butter-pasta",
    name: "Butter Pasta",
    image: "butter-pasta.webp",
    rating: 4.5,
    prepTime: 5,
    performTime: 15,
    totalTime: 20,
    lastMade: "2026-09-01T08:00:00.000Z",
    favourite: false,
    facets: full.facets,
    tags: full.tags,
    ingredientPreview: ["200 g spaghetti", "salt, to taste", "50 g butter, cold"],
  });
  expect(bySlug["cheese-toast"]).toEqual({
    id: toast.id,
    slug: "cheese-toast",
    name: "Cheese Toast",
    image: null,
    rating: null,
    prepTime: 2,
    performTime: null,
    totalTime: 2,
    lastMade: null,
    favourite: false,
    facets: noFacets(),
    tags: toast.tags,
    ingredientPreview: [],
  });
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

test("an amount's range round-trips through create and the summary; the table refuses one that does not rise", () => {
  const doc: RecipeInput = {
    name: "Chicken",
    parts: [
      { name: "", ingredients: [{ quantity: 600, quantityMax: 750, unit: gram, definition: { id: crypto.randomUUID(), name: "chicken thigh" } }], steps: [] },
    ],
  };
  const created = repo.create(recipeInputSchema.parse(doc));
  expect(created.parts[0]!.ingredients[0]).toMatchObject({ quantity: 600, quantityMax: 750 });
  expect(repo.get(created.slug)!.parts[0]!.ingredients[0]!.quantityMax).toBe(750);
  expect(repo.query().find((r) => r.id === created.id)!.ingredientPreview).toEqual(["600–750 g chicken thigh"]);

  const id = created.parts[0]!.ingredients[0]!.id;
  expect(() => db.run("UPDATE ingredient SET quantity_max = 500 WHERE id = ?", [id])).toThrow(/CHECK/);
  expect(() => db.run("UPDATE ingredient SET quantity = NULL WHERE id = ?", [id])).toThrow(/CHECK/);
  expect(recipeInputSchema.safeParse({ ...doc, parts: [{ ...doc.parts[0]!, ingredients: [{ quantity: 6, quantityMax: 5 }] }] }).success).toBe(false);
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

test("ref(id).setImage changes only the image column and reports whether the id exists", () => {
  const created = repo.create(recipeInputSchema.parse(minimal("Toast", { description: "Bread, heated." })));
  expect(created.image).toBeNull();

  expect(repo.ref(created.id).setImage(`${created.id}.png`)).toBe(true);
  const after = repo.getById(created.id)!;
  expect(after.image).toBe(`${created.id}.png`);
  expect({ ...after, image: null, updatedAt: created.updatedAt }).toEqual(created);

  expect(repo.ref(created.id).setImage(null)).toBe(true);
  expect(repo.getById(created.id)!.image).toBeNull();
  expect(repo.ref(ids.recipe).setImage("x.png")).toBe(false);
});

test("favourite round-trips through create, update and the list summary", () => {
  const created = repo.create(recipeInputSchema.parse(minimal("Toast", { favourite: true })));
  expect(created.favourite).toBe(true);
  expect(repo.query().find((r) => r.id === created.id)!.favourite).toBe(true);

  const updated = repo.ref(created.id).replace(recipeInputSchema.parse(minimal("Toast", { favourite: false })))!;
  expect(updated.favourite).toBe(false);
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

test("shelfCounts is all zeros with no recipes", () => {
  expect(repo.shelfCounts()).toEqual({ all: 0, try: 0 });
});

test("ref(id).rate writes the rating, clears it with null, and reports whether the id exists", () => {
  const created = repo.create(recipeInputSchema.parse(minimal("Toast", { description: "Bread, heated." })));
  expect(created.rating).toBeNull();

  expect(repo.ref(created.id).rate(4)).toBe(true);
  const after = repo.getById(created.id)!;
  expect(after.rating).toBe(4);
  expect({ ...after, rating: null, updatedAt: created.updatedAt }).toEqual(created);
  expect(repo.query().find((r) => r.id === created.id)!.rating).toBe(4);

  expect(repo.ref(created.id).rate(null)).toBe(true);
  expect(repo.getById(created.id)!.rating).toBeNull();
  expect(repo.ref(ids.recipe).rate(3)).toBe(false);
});

test("ref(id).favourite changes only the favourite column and reports whether the id exists", () => {
  const created = repo.create(recipeInputSchema.parse(minimal("Toast", { description: "Bread, heated." })));
  expect(created.favourite).toBe(false);

  expect(repo.ref(created.id).favourite(true)).toBe(true);
  const after = repo.getById(created.id)!;
  expect(after.favourite).toBe(true);
  expect({ ...after, favourite: false }).toEqual(created);
  expect(repo.query().find((r) => r.id === created.id)!.favourite).toBe(true);

  expect(repo.ref(created.id).favourite(false)).toBe(true);
  expect(repo.getById(created.id)!.favourite).toBe(false);
  expect(repo.ref(ids.recipe).favourite(true)).toBe(false);
});

// --- Step links (M28.1) ------------------------------------------------------
// A step names the ingredients of its own part, in the order the document
// listed them. Many to many: two rows on one step, one row on two steps.

/** Butter Pasta with a second pasta step, so the pasta part has two steps to link from. */
const linkedDoc = (): RecipeInput => ({
  ...fullDoc,
  parts: [
    {
      ...fullDoc.parts[0]!,
      steps: [
        { id: ids.step1, text: "Boil the pasta.", ingredientIds: [ids.ing2, ids.ing1] },
        { id: ids.step3, text: "Drain.", ingredientIds: [ids.ing1] },
      ],
    },
    { ...fullDoc.parts[1]!, steps: [{ id: ids.step2, text: "Melt the butter.", ingredientIds: [ids.ing3] }] },
    { id: ids.finish, name: "", ingredients: [], steps: [] },
  ],
});

test("a step reads back with the ingredients it links, in link order, and a row links from two steps", () => {
  const created = repo.create(recipeInputSchema.parse(linkedDoc()));

  const [pasta, sauce, finish] = created.parts;
  expect(pasta!.steps.map((s) => s.ingredientIds)).toEqual([[ids.ing2, ids.ing1], [ids.ing1]]);
  expect(sauce!.steps[0]!.ingredientIds).toEqual([ids.ing3]);
  expect(finish!.steps).toEqual([]);
  expect(count("step_ingredient")).toBe(4);

  // Round-trip: saving what was read changes nothing.
  const again = repo.ref(created.id).replace(recipeInputSchema.parse(created))!;
  expect({ ...again, updatedAt: created.updatedAt }).toEqual(created);
});

test("a step may link a row of another part; a link naming no row of the recipe is dropped, and so is a repeat", () => {
  const doc = linkedDoc();
  // ing3 lives in Sauce; ing1 lives in Pasta. Each step reaches into the other part.
  const nowhere = "99999999-9999-4999-8999-999999999999";
  doc.parts[0]!.steps = [{ id: ids.step1, text: "Boil the pasta.", ingredientIds: [ids.ing3, ids.ing1, ids.ing1, nowhere] }];
  doc.parts[1]!.steps = [{ id: ids.step2, text: "Melt the butter.", ingredientIds: [ids.ing1] }];

  const created = repo.create(recipeInputSchema.parse(doc));
  expect(created.parts[0]!.steps[0]!.ingredientIds).toEqual([ids.ing3, ids.ing1]);
  expect(created.parts[1]!.steps[0]!.ingredientIds).toEqual([ids.ing1]);
  expect(count("step_ingredient")).toBe(3);

  // Round-trip: the cross-part links read back and save again unchanged.
  const again = repo.ref(created.id).replace(recipeInputSchema.parse(created))!;
  expect({ ...again, updatedAt: created.updatedAt }).toEqual(created);
});

test("a step link goes with either side: deleting the recipe clears the table, and so does dropping a row", () => {
  const created = repo.create(recipeInputSchema.parse(linkedDoc()));
  expect(count("step_ingredient")).toBe(4);

  // Dropping the ingredient row from the document takes the two links naming it.
  const trimmed = recipeInputSchema.parse(created);
  trimmed.parts[0]!.ingredients = trimmed.parts[0]!.ingredients.filter((i) => i.id !== ids.ing1);
  const updated = repo.ref(created.id).replace(trimmed)!;
  expect(updated.parts[0]!.steps.map((s) => s.ingredientIds)).toEqual([[ids.ing2], []]);
  expect(count("step_ingredient")).toBe(2);

  expect(repo.remove(created.id)).toBe(true);
  expect(count("step_ingredient")).toBe(0);
});

// --- Restyle (M37.5) ----------------------------------
// `ref(id).restyle` and `ref(id).restore` are the only writes that lay a
// recipe's rows out and swap its steps without touching the rest of the
// document, so they are tested against the table rather than only through the
// document: `recipe.source_parts` is written once and never again, and it is
// the column a restore reads.

type Kept = { name: string; rows: string[]; notes: string[]; steps: { text: string }[] };

/** The recipe's parts as kept from before its first restyle, or null when it kept nothing. */
function kept(): Kept[] | null {
  const row = db.query<{ source_parts: string | null }, []>("SELECT source_parts FROM recipe").get();
  return row?.source_parts ? (JSON.parse(row.source_parts) as Kept[]) : null;
}

/** The step texts each kept part had, in order. */
function sourceSteps(): string[][] | null {
  return kept()?.map((part) => part.steps.map((s) => s.text)) ?? null;
}

/** `fullDoc`'s rows by their place in the recipe: Pasta holds 0 and 1, Sauce 2, the main body none. */
const restyled = [
  restyledPart("Pasta", ["Bring a pot to the boil.", "Cook the spaghetti until it still has bite."], [0, 1]),
  restyledPart("Sauce", ["Melt the cold butter over a low heat."], [2]),
  restyledPart("", ["Toss the two together and serve."], []),
];

test("a restyle keeps the author's recipe, replaces the steps and links the new ones", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));

  const after = repo.ref(created.id).restyle(restyled)!;

  expect(after.parts.map((p) => p.steps.map((s) => s.text))).toEqual(restyled.map((p) => p.steps.map((s) => s.text)));
  // Fresh rows: a rewritten step is not the step it replaced. The parts keep their ids.
  expect(after.parts.flatMap((p) => p.steps.map((s) => s.id))).not.toContain(ids.step1);
  expect(after.parts.map((p) => p.id)).toEqual(created.parts.map((p) => p.id));
  // The author's recipe, in position order, kept once.
  expect(sourceSteps()).toEqual([["Boil the pasta."], ["Melt the butter."], ["Toss together and serve."]]);
  expect(kept()!.map((part) => part.rows)).toEqual([[ids.ing1, ids.ing2], [ids.ing3], []]);
  // The step card keeps its rows: the links are suggested over the new text.
  expect(after.parts[0]!.steps.map((s) => s.ingredientIds)).toEqual([[], [ids.ing1]]);
  expect(after.parts[1]!.steps[0]!.ingredientIds).toEqual([ids.ing3]);
  expect(count("step_ingredient")).toBe(2);
  // Stamped, and the recipe reads as changed.
  expect(after.restyledAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  expect(recipeSchema.parse(after)).toEqual(after);
  expect(repo.get(created.slug)).toEqual(after);
});

test("a restyled step links the rows it names in other parts too", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));
  const after = repo.ref(created.id).restyle([restyled[0]!, restyled[1]!, restyledPart("", ["Toss the spaghetti through the butter and serve."], [])])!;
  expect(after.parts[2]!.steps[0]!.ingredientIds).toEqual([ids.ing1, ids.ing3]);
});

test("Restore takes away a part the restyle made with no ingredients in it, and leaves one the household added", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));
  const form = [stepActionSchema.parse({ say: "Serve hot" })].map((action) => ({ ...action, uses: [] }));
  const serve = { name: "To serve", rows: [], notes: [], steps: [{ title: "Serve", text: "", summary: "", actions: form }] };
  const after = repo.ref(created.id).restyle([...restyled, serve])!;
  expect(after.parts.map(({ name }) => name)).toContain("To serve");
  after.parts.push({
    ...after.parts[0]!,
    id: "0b0b0b0b-0b0b-4b0b-8b0b-0b0b0b0b0b0b",
    name: "Leftovers",
    ingredients: [],
    steps: [{ ...after.parts[0]!.steps[0]!, id: "0c0c0c0c-0c0c-4c0c-8c0c-0c0c0c0c0c0c", text: "Fry them.", ingredientIds: [] }],
  });
  repo.ref(created.id).replace(recipeInputSchema.parse(after));
  expect(
    repo
      .ref(created.id)
      .restore()!
      .parts.map(({ name }) => name)
  ).toEqual(["Pasta", "Sauce", "", "Leftovers"]);
});

describe("a recipe in ounces", () => {
  const ounce = { ...gram, id: "0a0a0a0a-0a0a-4a0a-8a0a-0a0a0a0a0a0a", name: "ounce", pluralName: "ounces", abbreviation: "oz" };
  /** `fullDoc` with its butter in ounces; grams come with the spaghetti. */
  const american = () => {
    const doc = structuredClone(fullDoc);
    doc.parts![1]!.ingredients![0] = { ...doc.parts![1]!.ingredients![0]!, quantity: 8, unit: ounce, originalText: "8 oz cold butter" };
    return repo.create(recipeInputSchema.parse(doc));
  };
  const butterOf = (recipe: ReturnType<typeof american> | null) => {
    const row = recipe!.parts.flatMap((part) => part.ingredients).find(({ id }) => id === ids.ing3)!;
    return `${row.quantity} ${row.unit!.name}`;
  };

  test("a restyle puts it in grams and Restore gives the ounces back, whichever restyle it was", () => {
    const created = american();
    const after = repo.ref(created.id).restyle(restyled)!;
    expect(butterOf(after)).toBe("230 gram");
    expect(after.parts[1]!.ingredients[0]!.originalText).toBe("8 oz cold butter");
    // A second one has nothing to convert, and forgets nothing.
    repo.ref(created.id).restyle(restyled);
    const back = repo.ref(created.id).restore()!;
    expect(back.parts.map((part) => part.ingredients)).toEqual(created.parts.map((part) => part.ingredients));
  });

  test("an amount changed since the restyle is the household's, and Restore leaves it", () => {
    const created = american();
    const after = repo.ref(created.id).restyle(restyled)!;
    after.parts[1]!.ingredients[0]!.quantity = 300;
    repo.ref(created.id).replace(recipeInputSchema.parse(after));
    expect(butterOf(repo.ref(created.id).restore())).toBe("300 gram");
  });

  test("one restyled before amounts were converted is converted by the next, and restored", () => {
    const created = american();
    repo.ref(created.id).restyle(restyled);
    // As that version left it: the ounces still on the row, and no amounts kept.
    const old = kept()!.map(({ name, rows, notes, steps }) => ({ name, rows, notes, steps }));
    db.run("UPDATE recipe SET source_parts = ?", [JSON.stringify(old)]);
    db.run("UPDATE ingredient SET quantity = 8, unit_id = (SELECT id FROM unit WHERE name = 'ounce') WHERE id = ?", [ids.ing3]);
    expect(butterOf(repo.ref(created.id).restyle(restyled))).toBe("230 gram");
    expect(butterOf(repo.ref(created.id).restore())).toBe("8 ounce");
  });
});

test("a restyle may lay the recipe out afresh: rows move between parts and keep their ids, and a part left over goes", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));

  const after = repo
    .ref(created.id)
    .restyle([
      restyledPart("", ["Melt the butter.", "Boil the spaghetti and toss it through."], [2, 0]),
      { ...restyledPart("To serve", ["Season and serve."], [1]), notes: ["flaky"] },
    ])!;

  expect(after.parts.map((p) => p.name)).toEqual(["", "To serve"]);
  expect(after.parts.map((p) => p.ingredients.map((row) => row.id))).toEqual([[ids.ing3, ids.ing1], [ids.ing2]]);
  // Nothing about a row but its part, its place and its note moved.
  expect(after.parts[1]!.ingredients[0]).toEqual({ ...created.parts[0]!.ingredients[1]!, note: "flaky" });
  expect(after.parts[0]!.steps[1]!.ingredientIds).toEqual([ids.ing1]);
  expect(count("part")).toBe(2);

  const restored = repo.ref(created.id).restore()!;
  expect(restored.parts.map((p) => p.name)).toEqual(["Pasta", "Sauce", ""]);
  expect(restored.parts.map((p) => p.ingredients)).toEqual(created.parts.map((p) => p.ingredients));
  expect(restored.parts.map((p) => p.steps.map((s) => s.text))).toEqual([["Boil the pasta."], ["Melt the butter."], ["Toss together and serve."]]);
  expect(kept()).toBeNull();
});

test("a second restyle leaves the kept original alone: it is the author's, not the last rewrite", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));
  repo.ref(created.id).restyle(restyled);

  const again = repo
    .ref(created.id)
    .restyle([
      restyledPart("Pasta", ["Boil salted water, then cook the spaghetti."], [0, 1]),
      restyledPart("Sauce", ["Melt the butter."], [2]),
      restyledPart("", ["Serve."], []),
    ])!;

  expect(again.parts[0]!.steps.map((s) => s.text)).toEqual(["Boil salted water, then cook the spaghetti."]);
  expect(sourceSteps()).toEqual([["Boil the pasta."], ["Melt the butter."], ["Toss together and serve."]]);
});

test("restoring puts the author's words back, re-links them and clears the stamp", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));
  repo.ref(created.id).restyle(restyled);

  const restored = repo.ref(created.id).restore()!;

  expect(restored.parts.map((p) => p.steps.map((s) => s.text))).toEqual([["Boil the pasta."], ["Melt the butter."], ["Toss together and serve."]]);
  expect(restored.restyledAt).toBeNull();
  expect(kept()).toBeNull();
  // Links again, over the restored text this time.
  expect(restored.parts[1]!.steps[0]!.ingredientIds).toEqual([ids.ing3]);
  // Nothing but the steps moved: ingredients, notes and tags are as created.
  expect(restored.parts.map((p) => p.ingredients)).toEqual(created.parts.map((p) => p.ingredients));
  expect(restored.notes).toEqual(created.notes);
  expect(restored.tags).toEqual(created.tags);
});

test("restoring a recipe nobody restyled changes nothing", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));

  const restored = repo.ref(created.id).restore()!;

  expect({ ...restored, updatedAt: created.updatedAt }).toEqual(created);
  expect(kept()).toBeNull();
});

test("a restyle that does not place every row exactly once throws and writes nothing", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));

  expect(() =>
    repo.ref(created.id).restyle(
      restyled
        .slice(0, 2)
        .concat([restyledPart("", [], [])])
        .slice(1)
    )
  ).toThrow(/each of the recipe's 3/);
  expect(() => repo.ref(created.id).restyle([restyledPart("Pasta", [], [0, 1, 1]), restyledPart("Sauce", [], [2])])).toThrow(/exactly once/);
  expect(() => repo.ref(created.id).restyle([restyledPart("Pasta", [], [0, 1, 2, 3])])).toThrow(/exactly once/);
  expect(repo.getById(created.id)).toEqual(created);
  expect(kept()).toBeNull();
});

test("an ordinary edit keeps the author's recipe and the stamp", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));
  const after = repo.ref(created.id).restyle(restyled)!;

  // The editor saves what it loaded, with one field changed; it never sends
  // either of the restyle's columns.
  const edited = repo.ref(created.id).replace(recipeInputSchema.parse({ ...after, description: "Edited." }))!;

  expect(edited.description).toBe("Edited.");
  expect(edited.restyledAt).toBe(after.restyledAt);
  expect(sourceSteps()).toEqual([["Boil the pasta."], ["Melt the butter."], ["Toss together and serve."]]);
  // And a restore after the edit still reaches the author's words.
  expect(
    repo
      .ref(created.id)
      .restore()!
      .parts[0]!.steps.map((s) => s.text)
  ).toEqual(["Boil the pasta."]);
});

test("a restyle writes a step's label and supporting line, and an ingredient's note", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));

  const after = repo.ref(created.id).restyle([
    {
      name: "Pasta",
      rows: [0, 1],
      notes: ["", "to taste"],
      steps: [{ title: "Boil", text: "Bring a pot to the boil and cook the spaghetti.", summary: "Salt it like the sea." }],
    },
    { name: "Sauce", rows: [2], notes: ["cold, cubed"], steps: [{ title: "", text: "Melt the butter.", summary: "" }] },
    restyledPart("", ["Toss and serve."], []),
  ])!;

  expect(after.parts[0]!.steps[0]).toMatchObject({ title: "Boil", summary: "Salt it like the sea." });
  expect(after.parts[1]!.ingredients[0]!.note).toBe("cold, cubed");
  // Nothing but the note moved on the row: the quantity, the unit and the definition are the author's.
  expect(after.parts[1]!.ingredients[0]).toMatchObject({ quantity: 50, fixed: true, definition: expect.objectContaining({ name: "butter" }) });
  // The author's notes are kept with the author's recipe, so a restore reaches both.
  expect(kept()!.map((part) => part.notes)).toEqual([["", "to taste"], ["cold"], []]);

  const restored = repo.ref(created.id).restore()!;
  expect(restored.parts[1]!.ingredients[0]!.note).toBe("cold");
  expect(restored.parts[0]!.steps[0]).toMatchObject({ title: "", summary: "" });
});

test("a step's label and supporting line are read by the linker, so a row named only in a label is still linked", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));

  const after = repo
    .ref(created.id)
    .restyle([
      { name: "Pasta", rows: [0, 1], notes: ["", ""], steps: [{ title: "Cook the spaghetti", text: "Bring a pot to the boil.", summary: "" }] },
      restyledPart("Sauce", ["Melt it gently."], [2]),
      restyledPart("", ["Toss and serve."], []),
    ])!;

  expect(after.parts[0]!.steps[0]!.ingredientIds).toEqual([ids.ing1]);
});

test("a part the editor adds after a restyle is kept by a restore, after the author's parts", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));
  const after = repo.ref(created.id).restyle(restyled)!;

  const doc = recipeInputSchema.parse({
    ...after,
    parts: [
      ...after.parts,
      {
        name: "To serve",
        ingredients: [{ quantity: null, unit: null, definition: null, note: "", originalText: "parmesan", fixed: false }],
        steps: [{ text: "Grate over parmesan." }],
      },
    ],
  });
  repo.ref(created.id).replace(doc);
  expect(sourceSteps()).toEqual([["Boil the pasta."], ["Melt the butter."], ["Toss together and serve."]]);

  const restored = repo.ref(created.id).restore()!;
  expect(restored.parts.map((p) => p.name)).toEqual(["Pasta", "Sauce", "", "To serve"]);
  expect(restored.parts[3]!.ingredients.map((row) => row.originalText)).toEqual(["parmesan"]);
  expect(restored.parts[3]!.steps.map((step) => step.text)).toEqual(["Grate over parmesan."]);
});

test("a restyle keeps a step's row and photo where it kept the step: word for word anywhere, or in its place in a part of as many steps", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));
  const photo = (stepId: string) => `${stepId}.jpg`;
  for (const part of created.parts) for (const step of part.steps) repo.ref(created.id).setStepImage(step.id, photo(step.id));
  const [pasta, sauce, finish] = created.parts.map((part) => part.steps[0]!);

  const after = repo
    .ref(created.id)
    .restyle([
      restyledPart("Pasta", ["Bring a pot to the boil.", "Boil the pasta."], [0, 1]),
      restyledPart("Sauce", ["Melt the cold butter over a low heat."], [2]),
      restyledPart("", ["Bring the two together."], []),
    ])!;

  const [newPasta, newSauce, newFinish] = after.parts;
  // Pasta's step is kept word for word, though it moved down a place: its row, photo and links stay.
  expect(newPasta!.steps[1]).toMatchObject({ id: pasta!.id, image: photo(pasta!.id), ingredientIds: pasta!.ingredientIds });
  expect(newPasta!.steps[0]!.image).toBeNull();
  // Sauce's and the main body's are rewritten in place, one step for one: the photo stays on the rewrite.
  expect(newSauce!.steps[0]).toMatchObject({ id: sauce!.id, image: photo(sauce!.id), text: "Melt the cold butter over a low heat." });
  expect(newFinish!.steps[0]).toMatchObject({ id: finish!.id, image: photo(finish!.id) });

  // And back: the restore keeps them too.
  const restored = repo.ref(created.id).restore()!;
  expect(restored.parts.map((part) => part.steps.map((step) => step.image))).toEqual([[photo(pasta!.id)], [photo(sauce!.id)], [photo(finish!.id)]]);
});

// --- The form (M57.2) ---------------------------------------------------------
// A step with actions keeps '' for its words in the table and reads as what
// they print; a save whose words say something else keeps the words instead.

const NOWHERE = "99999999-9999-4999-8999-999999999999";
const boil = [
  action({ say: "Boil the spaghetti", until: "it still has bite", time: "9 minutes", uses: [{ ingredientId: ids.ing1, portion: "" }] }),
  action({
    say: "Drain",
    notes: [
      { kind: "warning", text: "The steam burns" },
      { kind: "tip", text: "Keep a cup of the water" },
    ],
  }),
];
const melt = [action({ say: "Melt the butter", heat: "low", uses: [{ ingredientId: ids.ing3, portion: "" }] })];

/** Butter Pasta with its first two steps as forms and the last in words. */
const formDoc = (): RecipeInput => ({
  ...fullDoc,
  equipment: ["a large pot"],
  keeping: ["Two days in the fridge"],
  parts: [
    { ...fullDoc.parts[0]!, steps: [{ id: ids.step1, title: "Boil", actions: boil, ingredientIds: [ids.ing1] }] },
    { ...fullDoc.parts[1]!, steps: [{ id: ids.step2, actions: melt, ingredientIds: [ids.ing3] }] },
    fullDoc.parts[2]!,
  ],
});
const createForm = () => repo.create(recipeInputSchema.parse(formDoc()));

/** One step as the table holds it, its JSON parsed. */
function stepRow(id: string) {
  const row = db.query<{ text: string; summary: string; actions: string | null }, [string]>("SELECT text, summary, actions FROM step WHERE id = ?").get(id)!;
  return { ...row, actions: row.actions === null ? null : JSON.parse(row.actions) };
}

test("a step with actions stores no words and reads as what they print; saving what was read keeps the form", () => {
  const created = createForm();

  expect(stepRow(ids.step1)).toEqual({ text: "", summary: "", actions: boil });
  expect(stepRow(ids.step3)).toEqual({ text: "Toss together and serve.", summary: "", actions: null });
  const [pasta] = created.parts;
  expect(pasta!.steps[0]).toMatchObject({ title: "Boil", actions: boil, ...printStep(boil) });
  expect(pasta!.steps[0]!.text).toContain("- **The steam burns.**");
  expect(pasta!.steps[0]!.summary).toBe("Keep a cup of the water.");
  expect(created).toMatchObject({ equipment: ["a large pot"], keeping: ["Two days in the fridge"] });
  expect(recipeSchema.parse(created)).toEqual(created);

  const again = repo.ref(created.id).replace(recipeInputSchema.parse(created))!;
  expect({ ...again, updatedAt: created.updatedAt }).toEqual(created);
  expect(stepRow(ids.step1)).toEqual({ text: "", summary: "", actions: boil });
});

test("a step's edited words are stored and its actions go, and the other steps keep theirs", () => {
  const created = createForm();
  const doc = recipeInputSchema.parse(created);
  const first = doc.parts[0]!.steps[0]!;
  first.text = `${first.text}\n- Salt it.`;

  const saved = repo.ref(created.id).replace(doc)!;
  expect(saved.parts[0]!.steps[0]).toMatchObject({ text: first.text, summary: "Keep a cup of the water.", actions: null });
  expect(stepRow(ids.step1)).toEqual({ text: first.text, summary: "Keep a cup of the water.", actions: null });
  expect(saved.parts[1]!.steps[0]!.actions).toEqual(melt);
});

test("an action's use of a row the recipe does not have is dropped, as a link to one is", () => {
  const doc = formDoc();
  doc.parts[1]!.steps![0]!.actions = [{ ...melt[0]!, uses: [{ ingredientId: NOWHERE, portion: "" }, ...melt[0]!.uses] }];
  const created = repo.create(recipeInputSchema.parse(doc));
  expect(created.parts[1]!.steps[0]!.actions).toEqual(melt);

  // And when the row goes later.
  const trimmed = recipeInputSchema.parse(created);
  trimmed.parts[1]!.ingredients = [];
  expect(repo.ref(created.id).replace(trimmed)!.parts[1]!.steps[0]!.actions).toEqual([{ ...melt[0]!, uses: [] }]);
});

test("a restyle keeps a form it left word for word, with its photo and links; a restore puts the forms it replaced back", () => {
  const created = createForm();
  for (const id of [ids.step1, ids.step2]) repo.ref(created.id).setStepImage(id, `${id}.jpg`);
  const [pasta, sauce] = created.parts.map((part) => part.steps[0]!);

  const after = repo.ref(created.id).restyle([
    {
      ...restyledPart("Pasta", [], [0, 1]),
      steps: [
        { title: "Boil", text: "Fill a pot.", summary: "" },
        { title: "Boil", text: pasta!.text, summary: pasta!.summary },
      ],
    },
    restyledPart("Sauce", ["Melt the butter gently."], [2]),
    restyledPart("", ["Toss together and serve."], []),
  ])!;
  // Matched on the printed words, since the column is empty: moved down a place, and still itself.
  expect(after.parts[0]!.steps[1]).toEqual({ ...pasta!, image: `${ids.step1}.jpg` });
  expect(after.parts[0]!.steps[0]!.actions).toBeNull();
  // Rewritten in its place: the photo stays and the new words win.
  expect(after.parts[1]!.steps[0]).toMatchObject({ id: ids.step2, image: `${ids.step2}.jpg`, text: "Melt the butter gently.", actions: null });

  // What is kept has its words in one place too, and is read with them.
  expect(kept()![0]!.steps[0]).toEqual({ title: "Boil", text: "", summary: "", actions: boil } as never);
  expect(repo.ref(created.id).authorParts()![0]!.steps[0]).toMatchObject(printStep(boil));

  const restored = repo.ref(created.id).restore()!;
  expect(restored.parts[0]!.steps).toEqual([{ ...pasta!, image: `${ids.step1}.jpg` }]);
  expect(restored.parts[1]!.steps[0]).toEqual({ ...sauce!, image: `${ids.step2}.jpg` });
  expect(stepRow(ids.step1)).toEqual({ text: "", summary: "", actions: boil });
});

test("a restyle that answers a form stores it: the rows its actions use, by id and as links, and the equipment and keeping", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));
  const after = repo.ref(created.id).restyle(
    [
      {
        name: "Pasta",
        rows: [0, 1],
        notes: ["", ""],
        steps: [
          formedStep(
            "Cook the pasta",
            // The words name the spaghetti alone; the links are what the actions use, the butter of another part too.
            restyledAction("Boil the spaghetti", {
              uses: [
                { row: 2, portion: "half" },
                { row: 0, portion: "" },
              ],
            }),
            restyledAction("Drain the spaghetti", {
              uses: [
                { row: 0, portion: "" },
                { row: 7, portion: "" },
              ],
            })
          ),
          formedStep("Rest", restyledAction("Let the spaghetti stand", { time: "1 minute" })),
        ],
      },
      { name: "Sauce", rows: [2], notes: ["cold"], steps: [] },
      { name: "", rows: [], notes: [], steps: [] },
    ],
    { equipment: ["a large pot"], keeping: ["The pasta keeps for a day."] }
  )!;

  const [cook, rest] = after.parts[0]!.steps;
  expect(cook!.actions!.map((step) => step.uses)).toEqual([
    [
      { ingredientId: ids.ing3, portion: "half" },
      { ingredientId: ids.ing1, portion: "" },
    ],
    // Row 7 is not one of the recipe's three.
    [{ ingredientId: ids.ing1, portion: "" }],
  ]);
  expect(cook!.ingredientIds).toEqual([ids.ing3, ids.ing1]);
  // An action that uses nothing links nothing, whatever its words name.
  expect(rest!.ingredientIds).toEqual([]);
  expect(stepRow(cook!.id)).toMatchObject({ text: "", summary: "" });
  expect(after).toMatchObject({ equipment: ["a large pot"], keeping: ["The pasta keeps for a day."] });

  const restored = repo.ref(created.id).restore()!;
  expect(restored).toMatchObject({ equipment: [], keeping: [], restyledAt: null });
  expect(restored.parts.map((part) => part.steps.map((step) => [step.text, step.actions]))).toEqual([
    [["Boil the pasta.", null]],
    [["Melt the butter.", null]],
    [["Toss together and serve.", null]],
  ]);
});

test("a restore of a recipe nobody restyled leaves its equipment and keeping", () => {
  const created = createForm();
  expect(repo.ref(created.id).restore()).toMatchObject({ equipment: ["a large pot"], keeping: ["Two days in the fridge"] });
});

test("a restore puts back the equipment and keeping typed before the first restyle, whatever a later one wrote", () => {
  const typed = { equipment: ["a large pot"], keeping: ["Two days in the fridge"] };
  const created = repo.create(recipeInputSchema.parse({ ...fullDoc, ...typed }));
  repo.ref(created.id).restyle(restyled, { equipment: ["a stockpot"], keeping: [] });
  const again = repo.ref(created.id).restyle(restyled, { equipment: [], keeping: ["Keeps for a day."] })!;
  expect(again).toMatchObject({ equipment: [], keeping: ["Keeps for a day."] });

  expect(repo.ref(created.id).restore()).toMatchObject(typed);
  expect(db.query("SELECT source_parts, source_lists FROM recipe").get()).toEqual({ source_parts: null, source_lists: null });
});

test("what an import left of the author's notes takes their place, and a restore brings theirs back before any added since", () => {
  const theirs = [{ title: "", text: "1. Use good butter. 2. Keeps a day." }];
  const said = (recipe: ReturnType<typeof repo.getById>) => recipe!.notes.map(({ title, text }) => ({ title, text }));
  const created = repo.create(recipeInputSchema.parse({ ...fullDoc, notes: theirs }));
  const left = [{ title: "Butter", text: "Use a good one." }];
  const sorted = repo.ref(created.id).restyle(restyled, { equipment: [], keeping: ["Keeps a day."], notes: left })!;
  expect(said(sorted)).toEqual(left);

  // A later restyle leaves the notes, and what is kept of the author's.
  const own = { title: "Made 2026-12-26", text: "More salt." };
  repo.ref(created.id).replace(recipeInputSchema.parse({ ...sorted, notes: [{ ...sorted.notes[0]!, text: "Use the best." }, own] }));
  expect(said(repo.ref(created.id).restyle(restyled, { equipment: [], keeping: [] }))).toEqual([{ title: "Butter", text: "Use the best." }, own]);
  expect(repo.ref(created.id).authorLists()!.notes).toMatchObject(theirs);

  expect(said(repo.ref(created.id).restore())).toEqual([...theirs, own]);
});

test("a restore leaves the notes of a recipe whose restyle left them", () => {
  const created = repo.create(recipeInputSchema.parse({ ...fullDoc, notes: [{ title: "Tip", text: "Salt the water." }] }));
  repo.ref(created.id).restyle(restyled, { equipment: [], keeping: [] });
  expect(repo.ref(created.id).restore()!.notes).toEqual(created.notes);
});

test("a recipe restyled before its lists were kept has them left alone by a restore, and kept by its next restyle", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));
  const before = repo.ref(created.id).restyle(restyled)!;
  db.run("UPDATE recipe SET source_lists = NULL");
  repo.ref(created.id).replace(recipeInputSchema.parse({ ...before, equipment: ["a large pot"] }));
  repo.ref(created.id).restyle(restyled, { equipment: ["a stockpot"], keeping: [] });
  expect(repo.ref(created.id).restore()).toMatchObject({ equipment: ["a large pot"], keeping: [] });

  const other = repo.create(recipeInputSchema.parse({ name: "Toast", equipment: ["a grill"], parts: [{ steps: [{ text: "Toast." }] }] }));
  repo.ref(other.id).restyle([restyledPart("", ["Toast the bread."])]);
  db.run("UPDATE recipe SET source_lists = NULL");
  expect(repo.ref(other.id).restore()).toMatchObject({ equipment: ["a grill"] });
});

test("a part with a form, added after a restyle, keeps it through a restore", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));
  const after = repo.ref(created.id).restyle(restyled)!;
  const serve = [action({ say: "Grate over the parmesan" })];
  repo.ref(created.id).replace(recipeInputSchema.parse({ ...after, parts: [...after.parts, { name: "To serve", steps: [{ actions: serve }] }] }));

  expect(repo.ref(created.id).restore()!.parts[3]).toMatchObject({ name: "To serve", steps: [{ actions: serve, ...printStep(serve) }] });
});

// Optimistic concurrency (a save names the copy it edited) and last-made (a logged cook's alone).

test("replace with the stamp it was read at writes; with an older stamp it throws and changes nothing", () => {
  const created = repo.create(recipeInputSchema.parse(minimal("Toast")));
  const first = repo.ref(created.id).replace(recipeInputSchema.parse(minimal("Cheese toast")), created.updatedAt)!;
  expect(first.name).toBe("Cheese toast");

  db.run("UPDATE recipe SET updated_at = '2099-01-01T00:00:00.000Z' WHERE id = ?", [created.id]);
  expect(() => repo.ref(created.id).replace(recipeInputSchema.parse(minimal("Stale toast")), first.updatedAt)).toThrow(
    "This recipe changed elsewhere — reload"
  );
  expect(repo.getById(created.id)!.name).toBe("Cheese toast");
  // Without a stamp (the MCP connector, the cook's review) the save is not checked.
  expect(repo.ref(created.id).replace(recipeInputSchema.parse(minimal("Toast again")))!.name).toBe("Toast again");
});

test("replace never writes last_made: a stale document cannot undo a logged cook", () => {
  const created = repo.create(recipeInputSchema.parse(minimal("Toast")));
  db.run("UPDATE recipe SET last_made = '2026-12-01T00:00:00.000Z' WHERE id = ?", [created.id]);
  const saved = repo.ref(created.id).replace(recipeInputSchema.parse(minimal("Toast", { lastMade: null })))!;
  expect(saved.lastMade).toBe("2026-12-01T00:00:00.000Z");
  const later = repo.ref(created.id).replace(recipeInputSchema.parse(minimal("Toast", { lastMade: "2027-01-01T00:00:00.000Z" })))!;
  expect(later.lastMade).toBe("2026-12-01T00:00:00.000Z");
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

// --- What points at a note (M69.2) --------------------------------------------

/** Butter Pasta in the form, its butter and its boiling pointing at its one note, and at one it does not have. */
function notedDoc(): RecipeInput {
  const doc = formDoc();
  const noteIds = [NOWHERE, ids.note, ids.note];
  doc.parts[1]!.ingredients![0]!.noteIds = noteIds;
  doc.parts[0]!.steps![0]!.actions = [{ ...boil[0]!, noteIds }, boil[1]!];
  return doc;
}
const pointers = (recipe: ReturnType<typeof repo.getById>) => ({
  rows: recipe!.parts.flatMap((part) => part.ingredients.map((row) => row.noteIds ?? [])),
  actions: recipe!.parts.flatMap((part) => part.steps.flatMap((step) => (step.actions ?? []).map((each) => each.noteIds ?? []))),
});

test("a line and an action keep their links to the recipe's notes, once each, and lose one with its note", () => {
  const created = repo.create(recipeInputSchema.parse(notedDoc()));
  expect(pointers(created)).toEqual({ rows: [[], [], [ids.note]], actions: [[ids.note], [], []] });
  expect(recipeSchema.parse(created)).toEqual(created);
  expect(repo.ref(created.id).replace(recipeInputSchema.parse(created))!.parts).toEqual(created.parts);

  const without = repo.ref(created.id).replace(recipeInputSchema.parse({ ...created, notes: [] }));
  expect(pointers(without)).toEqual({ rows: [[], [], []], actions: [[], [], []] });
});

test("an import's form points its rows and actions at the notes it left; Restore brings the author's notes and no link to those", () => {
  const created = repo.create(recipeInputSchema.parse(fullDoc));
  const left = { id: "abababab-abab-4bab-8bab-abababababab", title: "The butter", text: "Cold is best.", rows: [2, 40] };
  const steps = [{ title: "", text: "", summary: "", actions: [{ ...melt[0]!, uses: [], noteIds: [left.id, ids.note] }] }];
  const parts = [{ name: "", rows: [0, 1, 2], notes: ["", "", ""], steps }];
  const styled = repo.ref(created.id).restyle(parts, { equipment: [], keeping: [], notes: [left] });
  expect(styled!.notes).toEqual([{ id: left.id, title: left.title, text: left.text }]);
  // The author's own note is no longer the recipe's, so the action's link to it is not kept.
  expect(pointers(styled)).toEqual({ rows: [[], [], [left.id]], actions: [[left.id]] });

  const restored = repo.ref(created.id).restore();
  expect(restored!.notes).toEqual(fullDoc.notes);
  expect(pointers(restored)).toEqual({ rows: [[], [], []], actions: [] });
});

test("an ordinary restyle leaves the notes, and the lines pointing at them", () => {
  const created = repo.create(recipeInputSchema.parse(notedDoc()));
  const steps = [{ title: "", text: "", summary: "", actions: [{ ...melt[0]!, uses: [], noteIds: [ids.note] }] }];
  const styled = repo.ref(created.id).restyle([{ name: "", rows: [0, 1, 2], notes: ["", "", ""], steps }], { equipment: [], keeping: [] });
  expect(pointers(styled)).toEqual({ rows: [[], [], [ids.note]], actions: [[ids.note]] });
  // Restore puts back the author's own form, which pointed at it too.
  expect(pointers(repo.ref(created.id).restore())).toEqual({ rows: [[], [], [ids.note]], actions: [[ids.note], [], []] });
});
