// A draft's ingredient rows added, changed, moved and removed, the original draft untouched.
import { describe, expect, test } from "vitest";
import {
  addIngredient,
  addPart,
  addStep,
  definitionReference,
  emptyDraft,
  ingredientSummary,
  isTextOnly,
  linkIngredient,
  moveIngredient,
  moveIngredientTo,
  newIngredient,
  type RecipeDraft,
  removeIngredient,
  renamePart,
  textOnlyPatch,
  unitReference,
  updateIngredient,
} from "../../../../src/domain/recipes/draft";
import { makeUnit } from "../../../helpers/recipe";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const gram = makeUnit("gram");
const cup = {
  ...gram,
  id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
  name: "cup",
  pluralName: "cups",
  abbreviation: "",
  useAbbreviation: false,
  fraction: true,
  portion: false,
};

function tart(): RecipeDraft {
  let draft = renamePart({ ...emptyDraft(), name: "Lemon tart" }, 0, "Pastry");
  draft = addPart(draft, "Filling");
  draft = addIngredient(draft, 0);
  draft = updateIngredient(draft, 0, 0, { quantity: 200, unit: gram, definition: definitionReference({ name: "flour" }) });
  draft = addIngredient(draft, 0);
  draft = updateIngredient(draft, 0, 1, { quantity: 1, unit: cup, note: "cold" });
  draft = addIngredient(draft, 1);
  draft = updateIngredient(draft, 1, 0, { quantity: 3, definition: definitionReference({ name: "lemon" }) });
  return draft;
}

describe("newIngredient, isTextOnly, textOnlyPatch", () => {
  test("a new row is blank and structured, with a fresh uuid", () => {
    const row = newIngredient();
    expect(row).toMatchObject({ quantity: null, unit: null, definition: null, note: "", originalText: "", fixed: false });
    expect(row.id).toMatch(UUID);
    expect(newIngredient().id).not.toBe(row.id);
    expect(isTextOnly(row)).toBe(false);
  });

  test("text only means no ingredient and some original text", () => {
    expect(isTextOnly({ originalText: "a pinch of salt" })).toBe(true);
    expect(isTextOnly({ originalText: "   " })).toBe(false);
    expect(isTextOnly({ originalText: "2 eggs", definition: definitionReference({ name: "egg" }) })).toBe(false);
  });

  test("the mode patches clear what the other mode owns", () => {
    expect(textOnlyPatch(true)).toEqual({ quantity: null, quantityMax: null, unit: null, definition: null, fixed: false });
    expect(textOnlyPatch(false)).toEqual({ originalText: "" });
  });
});

describe("addIngredient, updateIngredient, removeIngredient", () => {
  test("addIngredient appends a blank row to the indexed component only", () => {
    const draft = addPart(emptyDraft(), "Filling");
    const next = addIngredient(draft, 1);
    expect(next.parts[0]!.ingredients).toHaveLength(0);
    expect(next.parts[1]!.ingredients).toHaveLength(1);
    expect(next.parts[1]!.ingredients[0]!.id).toMatch(UUID);
    expect(draft.parts[1]!.ingredients).toHaveLength(0);
    expect(next.parts[0]).toBe(draft.parts[0]);
  });

  test("updateIngredient merges a patch into one row, leaving the rest alone", () => {
    const draft = tart();
    const next = updateIngredient(draft, 0, 1, { note: "chilled", fixed: true });
    expect(next.parts[0]!.ingredients[1]).toMatchObject({ quantity: 1, unit: cup, note: "chilled", fixed: true });
    expect(next.parts[0]!.ingredients[0]).toBe(draft.parts[0]!.ingredients[0]);
    expect(next.parts[1]).toBe(draft.parts[1]);
    expect(draft.parts[0]!.ingredients[1]!.note).toBe("cold");
  });

  test("removeIngredient drops one row", () => {
    const draft = tart();
    const next = removeIngredient(draft, 0, 0);
    expect(next.parts[0]!.ingredients.map((r) => r.note)).toEqual(["cold"]);
    expect(draft.parts[0]!.ingredients).toHaveLength(2);
  });

  test("out-of-range indices return an unchanged copy", () => {
    const draft = tart();
    for (const next of [
      addIngredient(draft, 2),
      updateIngredient(draft, 0, 5, { note: "x" }),
      updateIngredient(draft, -1, 0, {}),
      removeIngredient(draft, 1, 1),
      removeIngredient(draft, 3, 0),
    ]) {
      expect(next.parts).toEqual(draft.parts);
      expect(next.parts).not.toBe(draft.parts);
    }
  });
});

describe("moveIngredient", () => {
  test("appends the row to the target component and removes it from the source", () => {
    const draft = tart();
    const moved = draft.parts[0]!.ingredients[0]!;
    const next = moveIngredient(draft, 0, 0, 1);
    expect(next.parts[0]!.ingredients.map((r) => r.note)).toEqual(["cold"]);
    expect(next.parts[1]!.ingredients).toHaveLength(2);
    expect(next.parts[1]!.ingredients[1]).toBe(moved);
    expect(draft.parts[0]!.ingredients).toHaveLength(2);
    expect(draft.parts[1]!.ingredients).toHaveLength(1);
  });

  test("same component or out-of-range indices return an unchanged copy", () => {
    const draft = tart();
    for (const next of [moveIngredient(draft, 0, 0, 0), moveIngredient(draft, 0, 2, 1), moveIngredient(draft, 0, 0, 2), moveIngredient(draft, 5, 0, 1)]) {
      expect(next.parts).toEqual(draft.parts);
      expect(next.parts).not.toBe(draft.parts);
    }
  });
});

describe("moveIngredientTo", () => {
  test("a drag drops the row at the index it was released over", () => {
    const draft = tart();
    const moved = draft.parts[0]!.ingredients[0]!;
    const next = moveIngredientTo(draft, 0, 0, 1, 0);
    expect(next.parts[1]!.ingredients[0]).toBe(moved);
    expect(next.parts[1]!.ingredients).toHaveLength(2);
    expect(next.parts[0]!.ingredients.map((r) => r.note)).toEqual(["cold"]);
  });

  test("an index past the end appends, and a negative one lands first", () => {
    const draft = tart();
    const moved = draft.parts[0]!.ingredients[1]!;
    expect(moveIngredientTo(draft, 0, 1, 1, 99).parts[1]!.ingredients[1]).toBe(moved);
    expect(moveIngredientTo(draft, 0, 1, 1, -3).parts[1]!.ingredients[0]).toBe(moved);
  });

  test("with no index it appends, which is what the move-to select does", () => {
    const draft = tart();
    expect(moveIngredientTo(draft, 0, 0, 1)).toEqual(moveIngredient(draft, 0, 0, 1));
  });

  test("same component or out-of-range indices return an unchanged copy", () => {
    const draft = tart();
    for (const next of [moveIngredientTo(draft, 0, 0, 0, 0), moveIngredientTo(draft, 0, 9, 1, 0), moveIngredientTo(draft, 0, 0, 7, 0)]) {
      expect(next.parts).toEqual(draft.parts);
      expect(next.parts).not.toBe(draft.parts);
    }
  });
});

describe("ingredientSummary", () => {
  test("is the formatted line for a structured row", () => {
    const draft = tart();
    expect(ingredientSummary(draft.parts[0]!.ingredients[0]!)).toBe("200 g flour");
    expect(ingredientSummary(draft.parts[0]!.ingredients[1]!)).toBe("1 cup, cold");
    expect(ingredientSummary(draft.parts[1]!.ingredients[0]!)).toBe("3 lemon");
  });

  test("is the raw line for a text-only row, and blank for an empty one", () => {
    expect(ingredientSummary({ originalText: "a pinch of salt" })).toBe("a pinch of salt");
    expect(ingredientSummary(newIngredient())).toBe("");
  });

  test("survives a reference with only a name on it", () => {
    const row = { quantity: 2, unit: unitReference("slice"), definition: definitionReference({ name: "bread" }) };
    expect(ingredientSummary(row)).toBe("2 slice bread");
  });
});

// --- A deleted row leaves every step's links; a moved one keeps them

/** The tart, with a step in Pastry linking both of its rows and a step in Filling linking its one. */
function tartWithLinks(): RecipeDraft {
  let draft = addStep(tart(), 0, "Rub the butter into the flour.");
  draft = addStep(draft, 1, "Squeeze the lemon.");
  const [flour, butter] = draft.parts[0]!.ingredients.map((row) => row.id!);
  draft = linkIngredient(draft, 0, 0, flour!);
  draft = linkIngredient(draft, 0, 0, butter!);
  draft = linkIngredient(draft, 1, 0, draft.parts[1]!.ingredients[0]!.id!);
  return draft;
}

const stepLinksOf = (draft: RecipeDraft, pi: number) => draft.parts[pi]!.steps.map((step) => step.ingredientIds ?? []);

describe("removeIngredient clears the row's links, and moveIngredientTo keeps them", () => {
  test("deleting a row removes it from every step of its part", () => {
    const draft = tartWithLinks();
    const [flour, butter] = draft.parts[0]!.ingredients.map((row) => row.id!);
    const next = removeIngredient(draft, 0, 0);
    expect(next.parts[0]!.ingredients.map((row) => row.id)).toEqual([butter]);
    expect(stepLinksOf(next, 0)).toEqual([[butter]]);
    // The other part is untouched.
    expect(stepLinksOf(next, 1)).toEqual(stepLinksOf(draft, 1));
    expect(flour).not.toBe(butter);
  });

  test("deleting a row another part's step links removes it there too", () => {
    let draft = tartWithLinks();
    const [flour, butter] = draft.parts[0]!.ingredients.map((row) => row.id!);
    const lemon = draft.parts[1]!.ingredients[0]!.id!;
    draft = linkIngredient(draft, 1, 0, flour!);
    const next = removeIngredient(draft, 0, 0);
    expect(stepLinksOf(next, 0)).toEqual([[butter]]);
    expect(stepLinksOf(next, 1)).toEqual([[lemon]]);
  });

  test("moving a row to another part keeps every step's links to it", () => {
    const draft = tartWithLinks();
    const [flour, butter] = draft.parts[0]!.ingredients.map((row) => row.id!);
    const lemon = draft.parts[1]!.ingredients[0]!.id!;
    const next = moveIngredient(draft, 0, 0, 1);
    expect(next.parts[1]!.ingredients.map((row) => row.id)).toEqual([lemon, flour]);
    expect(stepLinksOf(next, 0)).toEqual([[flour, butter]]);
    expect(stepLinksOf(next, 1)).toEqual([[lemon]]);
  });

  test("moveIngredientTo at an index does the same", () => {
    const draft = tartWithLinks();
    const [, butter] = draft.parts[0]!.ingredients.map((row) => row.id!);
    const next = moveIngredientTo(draft, 0, 1, 1, 0);
    expect(next.parts[1]!.ingredients[0]!.id).toBe(butter);
    expect(stepLinksOf(next, 0)).toEqual(stepLinksOf(draft, 0));
  });

  test("a row nothing links leaves the links alone", () => {
    const draft = tartWithLinks();
    const before = stepLinksOf(draft, 1);
    const next = removeIngredient(addIngredient(draft, 1), 1, 1);
    expect(stepLinksOf(next, 1)).toEqual(before);
  });
});
