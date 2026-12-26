// The recipe repository over a migrated database: a document written and read
// back, its references, its slug, and the writes that touch one column.
import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { type RecipeRepository, recipeRepository } from "../../../../src/db/models/recipe/repo";
import { printStep } from "../../../../src/domain/recipes/form";
import { type RecipeInput, recipeInputSchema, recipeSchema } from "../../../../src/domain/recipes/recipe";
import { migratedDb } from "../../../helpers/db";
import { action } from "../../../helpers/form";
import { makeDefinition, makeStep, makeUnit } from "../../../helpers/recipe";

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
  expect(updated.parts[0]!.steps).toEqual([makeStep("Grate.", { id: ids.step1 })]);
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
  bad.parts[0]!.steps = [makeStep("dup", { id: ids.step1 }), makeStep("dup", { id: ids.step1 })];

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
  db.run("UPDATE ingredient_definition SET recipe_id = ? WHERE name = 'butter'", [created.id]);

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
  // An ingredient the recipe made is only an ingredient now.
  expect(db.query<{ recipe_id: string | null }, []>("SELECT recipe_id FROM ingredient_definition WHERE name = 'butter'").get()).toEqual({ recipe_id: null });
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
