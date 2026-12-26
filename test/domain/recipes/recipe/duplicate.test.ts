// duplicateInput: the write document a "Duplicate" sends, derived from a
// stored recipe. Pure.
import { describe, expect, test } from "vitest";
import { printStep } from "../../../../src/domain/recipes/form";
import { noFacets, storedWords } from "../../../../src/domain/recipes/recipe";
import { copyName, duplicateInput } from "../../../../src/domain/recipes/recipe/duplicate";
import { type Recipe, recipeInputSchema } from "../../../../src/domain/recipes/recipe/recipe";
import { action } from "../form/fixtures";

const id = () => crypto.randomUUID();

const FLOUR = id();

const tart: Recipe = {
  id: id(),
  slug: "lemon-tart",
  name: "Lemon tart",
  description: "Sharp.",
  image: "lemon-tart.jpg",
  rating: 4,
  lastMade: "2026-09-01T00:00:00.000Z",
  recipeServings: 8,
  recipeYieldQuantity: 1,
  yieldUnit: null,
  recipeYield: "1 tart",
  prepTime: 30,
  performTime: 45,
  sourceUrl: "https://example.test/tart",
  favourite: true,
  facets: noFacets(),
  equipment: [],
  keeping: [],
  notes: [{ id: id(), title: "Tip", text: "Chill the pastry." }],
  tags: [{ id: id(), name: "Dessert", slug: "dessert" }],
  parts: [
    {
      id: id(),
      name: "Pastry",
      ingredients: [
        {
          id: FLOUR,
          quantity: 200,
          quantityMax: null,
          unit: null,
          definition: null,
          note: "sifted",
          originalText: "200 g flour",
          fixed: true,
          alternatives: [],
        },
      ],
      steps: [
        {
          id: id(),
          text: "Rub in the butter.",
          title: "Make the pastry",
          summary: "Cold hands help.",
          ingredientIds: [FLOUR],
          image: "33333333-3333-4333-8333-333333333333.jpg",
          actions: null,
        },
      ],
    },
    { id: id(), name: "", ingredients: [], steps: [{ id: id(), text: "Serve cold.", title: "", summary: "", ingredientIds: [], image: null, actions: null }] },
  ],
  restyledAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-02-01T00:00:00.000Z",
};

describe("copyName", () => {
  test("appends the suffix", () => {
    expect(copyName("Lemon tart")).toBe("Lemon tart (copy)");
  });

  test("a copy of a copy says so again, as in Mealie", () => {
    expect(copyName("Lemon tart (copy)")).toBe("Lemon tart (copy) (copy)");
  });

  test("surrounding whitespace goes", () => {
    expect(copyName("  Lemon tart  ")).toBe("Lemon tart (copy)");
  });
});

describe("duplicateInput", () => {
  const copy = duplicateInput(tart);

  test("is a valid write document", () => {
    expect(recipeInputSchema.safeParse(copy).success).toBe(true);
  });

  test("takes the copy name and no id of its own", () => {
    expect(copy.name).toBe("Lemon tart (copy)");
    expect(copy.id).toBeUndefined();
  });

  test("gives every child a new id, or none, so the insert cannot collide", () => {
    expect(copy.notes!.map((note) => note.id)).toEqual([expect.not.stringMatching(tart.notes[0]!.id)]);
    expect(copy.parts.every((component) => component.id === undefined)).toBe(true);
    const old = new Set(tart.parts.flatMap((part) => [...part.ingredients.map((row) => row.id), ...part.steps.map((step) => step.id)]));
    const fresh = copy.parts.flatMap((part) => [...(part.ingredients ?? []).map((row) => row.id), ...(part.steps ?? []).map((step) => step.id)]);
    expect(fresh.every((childId) => childId !== undefined && !old.has(childId))).toBe(true);
    expect(new Set(fresh).size).toBe(fresh.length);
  });

  test("keeps each step whole: its title, summary and photo, and its links, pointed at the copy's rows", () => {
    const step = copy.parts[0]!.steps![0]!;
    expect(step).toMatchObject({
      title: "Make the pastry",
      text: "Rub in the butter.",
      summary: "Cold hands help.",
      image: "33333333-3333-4333-8333-333333333333.jpg",
    });
    expect(step.ingredientIds).toEqual([copy.parts[0]!.ingredients![0]!.id]);
  });

  test("copies a step's form with its uses pointed at the copy's rows, and the recipe's gear and keeping", () => {
    const actions = [action({ say: "Rub in the butter", uses: [{ ingredientId: FLOUR, portion: "half" }] }), action({ say: "Chill" })];
    const [pastry, body] = tart.parts;
    const formed = {
      ...tart,
      equipment: ["a tart tin"],
      keeping: ["Three days in the fridge"],
      parts: [{ ...pastry!, steps: [{ ...pastry!.steps[0]!, actions, ...printStep(actions) }] }, body!],
    };
    const made = recipeInputSchema.parse(duplicateInput(formed));
    const [copied] = made.parts;
    expect(copied!.steps[0]!.actions).toEqual([{ ...actions[0]!, uses: [{ ingredientId: copied!.ingredients[0]!.id, portion: "half" }] }, actions[1]]);
    expect(copied!.ingredients[0]!.id).not.toBe(FLOUR);
    // The words still say what the actions print, so the save keeps the form.
    expect(storedWords(copied!.steps[0]!)).toEqual({ text: "", summary: "", actions: copied!.steps[0]!.actions });
    expect(made).toMatchObject({ equipment: ["a tart tin"], keeping: ["Three days in the fridge"] });
  });

  test("points the copy's lines and actions at the copy's own notes", () => {
    const [pastry] = tart.parts;
    const noteIds = [tart.notes[0]!.id];
    const made = duplicateInput({
      ...tart,
      parts: [
        { ...pastry!, ingredients: [{ ...pastry!.ingredients[0]!, noteIds }], steps: [{ ...pastry!.steps[0]!, actions: [action({ say: "Chill", noteIds })] }] },
      ],
    });
    const own = [made.notes![0]!.id];
    expect(own).not.toEqual(noteIds);
    expect(made.parts[0]!.ingredients![0]!.noteIds).toEqual(own);
    expect(made.parts[0]!.steps![0]!.actions![0]!.noteIds).toEqual(own);
  });

  test("resets what records what happened to the original", () => {
    expect(copy.lastMade).toBeNull();
    expect(copy.favourite).toBe(false);
  });

  test("keeps the content: times, yield, source, image, tags, notes, rows", () => {
    expect(copy).toMatchObject({
      description: "Sharp.",
      image: "lemon-tart.jpg",
      rating: 4,
      recipeServings: 8,
      recipeYield: "1 tart",
      prepTime: 30,
      performTime: 45,
      sourceUrl: "https://example.test/tart",
    });
    expect(copy.tags).toEqual(tart.tags);
    expect(copy.notes).toEqual([{ id: expect.any(String), title: "Tip", text: "Chill the pastry." }]);
    expect(copy.parts[0]?.name).toBe("Pastry");
    expect(copy.parts[0]?.ingredients?.[0]).toMatchObject({ quantity: 200, note: "sifted", originalText: "200 g flour", fixed: true });
    expect(copy.parts[0]?.steps?.map((step) => step.text)).toEqual(["Rub in the butter."]);
    expect(copy.parts[1]?.steps).toEqual([
      { id: expect.any(String), title: "", text: "Serve cold.", summary: "", image: null, ingredientIds: [], actions: null },
    ]);
  });

  test("does not mutate the recipe it copies", () => {
    const before = JSON.stringify(tart);
    duplicateInput(tart);
    expect(JSON.stringify(tart)).toBe(before);
  });
});
