// A restyle and its restore: the author's recipe is kept whole beside the new
// steps, rows keep their ids, and Restore puts back what was there.
import type { Database } from "bun:sqlite";
import { beforeEach, describe, expect, test } from "vitest";
import { type RecipeRepository, recipeRepository } from "../../../../src/db/models/recipe/repo";
import { printStep, stepActionSchema } from "../../../../src/domain/recipes/form";
import { type RecipeInput, recipeInputSchema, recipeSchema } from "../../../../src/domain/recipes/recipe";
import { migratedDb } from "../../../helpers/db";
import { action } from "../../../helpers/form";
import { makeDefinition, makeUnit } from "../../../helpers/recipe";
import { formedStep, restyledAction, restyledPart } from "../../../helpers/restyle";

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
