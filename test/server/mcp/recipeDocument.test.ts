// Claude's recipe shape to garnish's document and back: lines parsed against the household's vocabulary.
import { expect, test } from "vitest";
import { recipeRepository } from "../../../src/db/models/recipe/repo";
import { printStep } from "../../../src/domain/recipes/form";
import { recipeInputSchema, recipeSchema } from "../../../src/domain/recipes/recipe";
import type { IngredientDefinitionRow, Unit } from "../../../src/domain/recipes/reference";
import { createRecipeSchema, documentFromMcp, parseDocument, recipeForMcp, updateRecipeSchema } from "../../../src/server/mcp/recipeDocument";
import { action } from "../../domain/recipes/form/fixtures";
import { migratedDb } from "../../helpers/db";

const unit = (id: string, name: string, abbreviation: string): Unit => ({
  id,
  name,
  pluralName: null,
  abbreviation,
  useAbbreviation: true,
  fraction: false,
  portion: false,
  standardQuantity: null,
  standardUnitId: null,
});
const definition = (id: string, name: string, pluralName: string | null = null, aliases: string[] = []): IngredientDefinitionRow => ({
  id,
  name,
  pluralName,
  aliases,
  aisleId: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
});

const GRAM = unit("00000000-0000-4000-8000-0000000000a1", "gram", "g");
const ONION = definition("00000000-0000-4000-8000-0000000000b1", "spring onion", "spring onions", ["scallion"]);
const TBSP = unit("00000000-0000-4000-8000-0000000000a2", "tablespoon", "tbsp");
const TSP = unit("00000000-0000-4000-8000-0000000000a3", "teaspoon", "tsp");
const vocabulary = {
  units: [GRAM, TBSP, TSP],
  definitions: [ONION],
  tags: [{ id: "00000000-0000-4000-8000-0000000000c1", name: "Weeknight", slug: "weeknight" }],
};

test("a line is parsed against the household's ingredients, by plural or other name too", () => {
  const input = createRecipeSchema.parse({
    name: "Noodles",
    parts: [{ ingredients: ["200 g spring onions, thinly sliced", "1 scallion"] }],
    tags: ["weeknight"],
  });
  const { doc, report } = documentFromMcp(input, vocabulary, null);
  const [first, second] = doc.parts[0]!.ingredients!;
  expect(first).toMatchObject({ quantity: 200, unit: { id: GRAM.id }, definition: { id: ONION.id }, note: "thinly sliced" });
  expect(second).toMatchObject({ quantity: 1, definition: { id: ONION.id } });
  expect(doc.tags).toEqual([vocabulary.tags[0]]);
  expect(report).toEqual({ createdIngredients: [], textOnly: [] });
});

test("no word of a line is lost: a size the household has no unit for and the words after the ingredient stay in the note", () => {
  const input = createRecipeSchema.parse({ name: "Onions", parts: [{ ingredients: ["2 large spring onions, sliced", "1 tbsp spring onion paste"] }] });
  const [first, second] = documentFromMcp(input, vocabulary, null).doc.parts[0]!.ingredients!;
  expect(first).toMatchObject({ quantity: 2, unit: null, definition: { id: ONION.id }, note: "large, sliced" });
  expect(second).toMatchObject({ quantity: 1, unit: { id: TBSP.id }, definition: { id: ONION.id }, note: "paste" });
});

test("a line can name its ingredient outright; a name the household doesn't have is refused", () => {
  const BLACK = definition("00000000-0000-4000-8000-0000000000b2", "black peppercorns", null, ["white peppercorns"]);
  const WHITE = definition("00000000-0000-4000-8000-0000000000b3", "white peppercorns", null);
  const peppers = { ...vocabulary, definitions: [BLACK, WHITE] };
  const read = (ingredients: unknown[]) =>
    documentFromMcp(createRecipeSchema.parse({ name: "Stock", parts: [{ ingredients }] }), peppers, null).doc.parts[0]!.ingredients!;

  expect(read(["½ tbsp white peppercorns"])[0]).toMatchObject({ definition: { id: BLACK.id } });
  expect(read([{ text: "½ tbsp white peppercorns", ingredient: "white peppercorns" }])[0]).toMatchObject({
    quantity: 0.5,
    unit: { id: TBSP.id },
    definition: { id: WHITE.id },
    note: "",
  });
  expect(read([{ text: "1 tsp whole pepper, cracked", ingredient: "White Peppercorns" }])[0]).toMatchObject({
    definition: { id: WHITE.id },
    note: "whole pepper, cracked",
  });
  expect(() => read([{ text: "1 tsp pink peppercorns", ingredient: "pink peppercorns" }])).toThrow(/not one of the household's ingredients/);
});

test("an unknown short ingredient is created once however many lines name it; a long one stays text", () => {
  const input = createRecipeSchema.parse({
    name: "Kimchi",
    parts: [{ ingredients: ["2 tbsp gochugaru", "1 tsp gochugaru", "1 handful of whatever greens are left in the fridge"] }],
  });
  const { doc, report } = documentFromMcp(input, vocabulary, null);
  const rows = doc.parts[0]!.ingredients!;
  expect(rows[0]!.definition).toBe(rows[1]!.definition);
  expect(rows[0]).toMatchObject({ quantity: 2, unit: { id: TBSP.id }, definition: { name: "gochugaru" } });
  expect(report.createdIngredients).toEqual(["gochugaru"]);
  expect(rows[2]).toMatchObject({ definition: null, quantity: null, originalText: "1 handful of whatever greens are left in the fridge" });
  expect(report.textOnly).toEqual(["1 handful of whatever greens are left in the fridge"]);
});

test("steps get links to the ingredients they mention", () => {
  const input = createRecipeSchema.parse({ name: "Onions", parts: [{ ingredients: ["2 spring onions"], steps: ["Slice the spring onions.", "Serve."] }] });
  const { doc } = documentFromMcp(input, vocabulary, null);
  const part = doc.parts[0]!;
  expect(part.steps![0]!.ingredientIds).toEqual([part.ingredients![0]!.id]);
  expect(part.steps![1]!.ingredientIds).toEqual([]);
});

test("a step links an ingredient another part lists", () => {
  const input = createRecipeSchema.parse({
    name: "Onions",
    parts: [
      { name: "", ingredients: [], steps: ["Prepare the ingredients: slice the spring onions."] },
      { name: "To serve", ingredients: ["2 spring onions"], steps: [] },
    ],
  });
  const { doc } = documentFromMcp(input, vocabulary, null);
  expect(doc.parts[0]!.steps![0]!.ingredientIds).toEqual([doc.parts[1]!.ingredients![0]!.id]);
});

test("the week is read, set, and kept by an update that does not send it", () => {
  const created = parseDocument(
    documentFromMcp(createRecipeSchema.parse({ name: "Laksa", facets: { week: ["weeknight"] }, parts: [{}] }), vocabulary, null).doc
  );
  expect(created.facets.week).toEqual(["weeknight"]);
  const stored = recipeSchema.parse({
    ...created,
    id: "00000000-0000-4000-8000-0000000000d2",
    slug: "laksa",
    createdAt: "2026-10-26T00:00:00.000Z",
    updatedAt: "2026-10-26T00:00:00.000Z",
    parts: created.parts.map((part) => ({ ...part, id: crypto.randomUUID() })),
  });
  expect(recipeForMcp(stored).facets.week).toEqual(["weeknight"]);
  expect(documentFromMcp(updateRecipeSchema.parse({ name: "Chicken laksa" }), vocabulary, stored).doc.facets?.week).toEqual(["weeknight"]);
  expect(parseDocument(documentFromMcp(updateRecipeSchema.parse({ facets: { week: ["weekend", "weeknight"] } }), vocabulary, stored).doc).facets.week).toEqual([
    "weeknight",
    "weekend",
  ]);
  expect(documentFromMcp(updateRecipeSchema.parse({ facets: { week: [] } }), vocabulary, stored).doc.facets?.week).toEqual([]);
});

test("facets are read, set on a create, and merged by layer on an update: a layer sent replaces, [] clears, one left out stays", () => {
  const created = parseDocument(
    documentFromMcp(createRecipeSchema.parse({ name: "Salsa verde", facets: { course: ["sauce"], cuisine: ["italian"] }, parts: [{}] }), vocabulary, null).doc
  );
  expect(created.facets).toEqual({ course: ["sauce"], meal: [], week: [], cuisine: ["italian"], diet: [], mainIngredient: [], method: [], season: [] });
  const stored = recipeSchema.parse({
    ...created,
    id: "00000000-0000-4000-8000-0000000000d3",
    slug: "salsa-verde",
    createdAt: "2026-11-07T00:00:00.000Z",
    updatedAt: "2026-11-07T00:00:00.000Z",
    parts: created.parts.map((part) => ({ ...part, id: crypto.randomUUID() })),
  });
  expect(recipeForMcp(stored).facets).toEqual(created.facets);
  expect(documentFromMcp(updateRecipeSchema.parse({ name: "Green sauce" }), vocabulary, stored).doc.facets).toEqual(created.facets);
  const changed = documentFromMcp(updateRecipeSchema.parse({ facets: { diet: ["vegan", "vegetarian"], cuisine: [] } }), vocabulary, stored).doc;
  expect(parseDocument(changed).facets).toEqual({
    course: ["sauce"],
    meal: [],
    week: [],
    cuisine: [],
    diet: ["vegetarian", "vegan"],
    mainIngredient: [],
    method: [],
    season: [],
  });
  expect(() => updateRecipeSchema.parse({ facets: { course: ["chutney"] } })).toThrow();
});

test("a range in a line is kept, and reads back as the same line", () => {
  const created = parseDocument(
    documentFromMcp(
      createRecipeSchema.parse({ name: "Onions", parts: [{ ingredients: ["5–6 tbsp spring onions, sliced", "1-2 spring onions"] }] }),
      vocabulary,
      null
    ).doc
  );
  const [ranged, counted] = created.parts[0]!.ingredients;
  expect(ranged).toMatchObject({ quantity: 5, quantityMax: 6, unit: { id: TBSP.id }, definition: { id: ONION.id }, note: "sliced" });
  expect(counted).toMatchObject({ quantity: 1, quantityMax: 2, unit: null });
  const stored = recipeSchema.parse({
    ...created,
    id: "00000000-0000-4000-8000-0000000000d2",
    slug: "onions",
    createdAt: "2026-11-08T00:00:00.000Z",
    updatedAt: "2026-11-08T00:00:00.000Z",
    parts: created.parts.map((part) => ({ ...part, id: crypto.randomUUID() })),
  });
  expect(recipeForMcp(stored).parts[0]!.ingredients.map((row) => row.text)).toEqual(["5–6 tbsp spring onions, sliced", "1–2 spring onions"]);
});

test("an update keeps what it does not send, and keeps unchanged rows whole", () => {
  const created = parseDocument(
    documentFromMcp(
      createRecipeSchema.parse({ name: "Onions", servings: 4, parts: [{ ingredients: ["2 spring onions"], steps: ["Slice the spring onions."] }] }),
      vocabulary,
      null
    ).doc
  );
  const stored = recipeSchema.parse({
    ...created,
    id: "00000000-0000-4000-8000-0000000000d1",
    slug: "onions",
    createdAt: "2026-10-26T00:00:00.000Z",
    updatedAt: "2026-10-26T00:00:00.000Z",
    parts: created.parts.map((part) => ({ ...part, id: crypto.randomUUID(), steps: part.steps.map((step) => ({ ...step, image: "photo.jpg" })) })),
  });
  const read = recipeForMcp(stored);
  expect(read.parts[0]!.ingredients[0]).toMatchObject({ text: "2 spring onions", ingredient: "spring onion" });

  // Just the name: everything else stays.
  const renamed = documentFromMcp(updateRecipeSchema.parse({ name: "Charred onions" }), vocabulary, stored).doc;
  expect(renamed).toMatchObject({ name: "Charred onions", recipeServings: 4 });
  expect(renamed.parts).toBe(stored.parts);

  // Parts sent back with ids: an unchanged step keeps its photo and links; a new line is parsed.
  const [part] = read.parts;
  const edited = documentFromMcp(
    updateRecipeSchema.parse({
      parts: [
        {
          id: part!.id,
          name: "",
          ingredients: [{ id: part!.ingredients[0]!.id, text: "2 spring onions" }, "50 g butter"],
          steps: [{ id: part!.steps[0]!.id, text: "Slice the spring onions." }],
        },
      ],
    }),
    vocabulary,
    stored
  ).doc;
  const editedPart = edited.parts[0]!;
  expect(editedPart.id).toBe(part!.id);
  expect(editedPart.ingredients![0]).toBe(stored.parts[0]!.ingredients[0]);
  expect(editedPart.steps![0]).toMatchObject({ id: part!.steps[0]!.id, image: "photo.jpg", ingredientIds: [part!.ingredients[0]!.id] });
  expect(editedPart.ingredients![1]).toMatchObject({ quantity: 50, unit: { id: GRAM.id }, definition: { name: "butter" } });
});

test("a step's form survives an update that leaves its text alone, and goes with one that changes it", () => {
  const db = migratedDb();
  const recipes = recipeRepository(db);
  const actions = [action({ say: "Char the onions", heat: "high", notes: [{ kind: "tip", text: "Leave them be" }] })];
  const { id } = recipes.create(
    recipeInputSchema.parse({ name: "Onions", equipment: ["a grill pan"], keeping: ["A day"], parts: [{ steps: [{ actions }, { text: "Serve." }] }] })
  );
  const update = (change: (part: ReturnType<typeof recipeForMcp>["parts"][number]) => unknown) => {
    const current = recipes.getById(id)!;
    const sent = updateRecipeSchema.parse({ parts: [change(recipeForMcp(current).parts[0]!)] });
    return recipes.ref(id).replace(parseDocument(documentFromMcp(sent, vocabulary, current).doc))!;
  };

  const read = recipeForMcp(recipes.getById(id)!).parts[0]!.steps[0]!;
  expect(read).toMatchObject(printStep(actions));
  expect(read).not.toHaveProperty("actions");

  // Another step rewritten, this one sent back by its id and text alone.
  const kept = update((part) => ({
    id: part.id,
    steps: [
      { id: part.steps[0]!.id, text: part.steps[0]!.text },
      { id: part.steps[1]!.id, text: "Serve hot." },
    ],
  }));
  expect(kept.parts[0]!.steps.map((step) => step.actions)).toEqual([actions, null]);
  expect(kept).toMatchObject({ equipment: ["a grill pan"], keeping: ["A day"] });

  // Sent without ids, each step is known by its words: the form, its photo and its label stay.
  recipes.ref(id).setStepImage(read.id, "photo.jpg");
  const unnamed = update((part) => ({ steps: ["Serve warm.", part.steps[0]!.text, { text: part.steps[1]!.text }] }));
  expect(unnamed.parts[0]!.steps.map((step) => step.actions)).toEqual([null, actions, null]);
  expect(unnamed.parts[0]!.steps[1]).toMatchObject({ id: read.id, image: "photo.jpg" });
  // The same words twice are one step kept and one new.
  const twice = update((part) => ({ steps: [part.steps[1]!.text, part.steps[1]!.text] }));
  expect(twice.parts[0]!.steps.map((step) => step.actions)).toEqual([actions, null]);

  const changed = update((part) => ({ id: part.id, steps: [{ id: part.steps[0]!.id, text: "Char the onions until black." }] }));
  expect(changed.parts[0]!.steps[0]).toMatchObject({ text: "Char the onions until black.", actions: null });
  db.close();
});

test("a step in the form keeps the links its actions made, none included", () => {
  const db = migratedDb();
  const recipes = recipeRepository(db);
  const onions = { id: crypto.randomUUID(), quantity: 2, definition: { id: ONION.id, name: ONION.name } };
  const { id } = recipes.create(
    recipeInputSchema.parse({ name: "Onions", parts: [{ ingredients: [onions], steps: [{ actions: [action({ say: "Rest the spring onion" })] }] }] })
  );
  const current = recipes.getById(id)!;
  const [part] = recipeForMcp(current).parts;
  const sent = updateRecipeSchema.parse({ parts: [{ ...part, steps: part!.steps.map(({ id: stepId, text }) => ({ id: stepId, text })) }] });
  expect(documentFromMcp(sent, vocabulary, current).doc.parts[0]!.steps![0]!.ingredientIds).toEqual([]);
  db.close();
});

/** A two-part recipe in the form: the first step's two actions use a row each, the second part's step uses its own and the first part's. */
function formed() {
  const db = migratedDb();
  const made = recipeRepository(db);
  const row = (n: number) => `00000000-0000-4000-8000-0000000000f${n}`;
  const use = (n: number, portion = "") => ({ ingredientId: row(n), portion });
  const stored = made.create(
    recipeInputSchema.parse({
      name: "Salad",
      parts: [
        {
          name: "",
          ingredients: [
            { id: row(1), quantity: 1, definition: definition(row(4), "onion", "onions"), note: "diced" },
            { id: row(2), quantity: 2, definition: definition(row(5), "carrot", "carrots") },
          ],
          steps: [
            {
              title: "Prep",
              ingredientIds: [row(1), row(2)],
              actions: [action({ say: "Dice the onion", uses: [use(1, "half")] }), action({ say: "Grate the carrot", uses: [use(2)] })],
            },
          ],
        },
        {
          name: "Dressing",
          ingredients: [{ id: row(3), quantity: 1, definition: definition(row(6), "lemon", "lemons") }],
          steps: [{ title: "Dress", ingredientIds: [row(3), row(1)], actions: [action({ say: "Squeeze the lemon over the onion", uses: [use(3), use(1)] })] }],
        },
      ],
    })
  );
  const definitions = stored.parts.flatMap((part) =>
    part.ingredients.map((line) => ({ ...definition(line.definition!.id, line.definition!.name, line.definition!.pluralName) }))
  );
  const known = { ...vocabulary, definitions: [...definitions, definition(row(7), "beetroot")] };
  /** The recipe after an assistant sends back every step word for word and these lines, as plain text. */
  const send = (...lines: string[][]) => {
    const parts = recipeForMcp(stored).parts.map((part, p) => ({ name: part.name, ingredients: lines[p]!, steps: part.steps.map((step) => step.text) }));
    const { doc } = documentFromMcp(updateRecipeSchema.parse({ parts }), known, stored);
    return made.ref(stored.id).replace(parseDocument(doc))!;
  };
  return { stored, send, row };
}

test("lines sent back without their ids are the rows they were, so a form keeps its links and what each action uses", () => {
  const { stored, send } = formed();
  const lines = recipeForMcp(stored).parts.map((part) => part.ingredients.map((line) => line.text));
  const after = send(...lines);
  expect(after.parts.map((part) => [part.ingredients, part.steps])).toEqual(stored.parts.map((part) => [part.ingredients, part.steps]));
  // In another order, and one moved to the other part.
  const moved = send([lines[0]![1]!], [lines[1]![0]!, lines[0]![0]!]);
  expect(moved.parts[1]!.ingredients[1]!.id).toBe(stored.parts[0]!.ingredients[0]!.id);
  expect(moved.parts.flatMap((part) => part.steps)).toEqual(stored.parts.flatMap((part) => part.steps));
});

test("a line with a new amount is its part's only line of that ingredient, and two of one ingredient are told apart by no guess", () => {
  const { stored, send, row } = formed();
  const more = send(["3 onions, diced", "2 carrots"], ["1 lemon"]);
  expect(more.parts[0]!.ingredients[0]).toMatchObject({ id: row(1), quantity: 3 });
  expect(more.parts[0]!.steps).toEqual(stored.parts[0]!.steps);
  const two = send(["3 onions", "4 onions", "2 carrots"], ["1 lemon"]);
  expect(two.parts[0]!.ingredients.map((line) => line.id)).not.toContain(row(1));
});

test("a form step whose lines are gone is linked by its words again, and never left with none it could have", () => {
  const { stored, send, row } = formed();
  const other = send(["3 onions", "4 onions", "1 beetroot"], ["1 lemon"]);
  const [first] = other.parts[0]!.steps;
  expect(first!.actions).toHaveLength(2);
  const onion = other.parts[0]!.ingredients[0]!.id;
  expect(first!.ingredientIds).toEqual([onion]);
  // The step that kept the lemon keeps it, and finds the new onion by its words.
  const [dress] = other.parts[1]!.steps;
  expect(dress!.ingredientIds).toEqual([row(3), onion]);
  expect(dress!.actions![0]!.uses).toEqual([{ ingredientId: row(3), portion: "" }]);
  expect(stored.parts[1]!.steps[0]!.text).toBe(dress!.text);
});

test("parseDocument says what is wrong", () => {
  expect(() => parseDocument({ name: "", parts: [] })).toThrow(/parts/);
});

test("what a line and a step point at is read by note id; a line's can be set, and is kept when left out or its note is sent again without an id", () => {
  const repo = recipeRepository(migratedDb());
  const [tip, serve] = ["00000000-0000-4000-8000-0000000000d1", "00000000-0000-4000-8000-0000000000d2"] as const;
  const stored = repo.create(
    recipeInputSchema.parse({
      name: "Onions",
      notes: [
        { id: tip, title: "Which onions", text: "Thin ones." },
        { id: serve, title: "", text: "Good with fish." },
      ],
      parts: [
        {
          name: "",
          ingredients: [{ originalText: "2 spring onions", noteIds: [tip] }],
          steps: [{ actions: [action({ say: "Slice", noteIds: [tip] }), action({ say: "Serve", noteIds: [serve, tip] })] }],
        },
      ],
    })
  );
  const read = recipeForMcp(stored);
  const [row] = read.parts[0]!.ingredients;
  expect(row!.noteIds).toEqual([tip]);
  expect(read.parts[0]!.steps[0]!.noteIds).toEqual([tip, serve]);

  const write = (input: object) => parseDocument(documentFromMcp(updateRecipeSchema.parse(input), vocabulary, stored).doc);
  const rowOf = (entry: object | string) => write({ parts: [{ ingredients: [entry], steps: [] }] }).parts[0]!.ingredients[0]!.noteIds;
  expect(rowOf(row!.text)).toEqual([tip]);
  expect(rowOf({ id: row!.id, text: "3 spring onions" })).toEqual([tip]);
  expect(rowOf({ id: row!.id, text: row!.text, noteIds: [serve] })).toEqual([serve]);
  expect(rowOf({ id: row!.id, text: row!.text, noteIds: [] })).toEqual([]);

  const again = write({ notes: [{ text: "Good with fish." }, { title: "Which onions", text: "Fat ones." }, { text: "New." }] });
  expect(again.notes.map((note) => note.id)).toEqual([serve, tip, undefined]);
});
