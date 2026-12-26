// Which ingredients a step uses: linked, unlinked, and kept through a split or a merge.
import { describe, expect, test } from "vitest";
import {
  addIngredient,
  addPart,
  addStep,
  definitionReference,
  emptyDraft,
  linkableIngredients,
  linkedIngredients,
  linkIngredient,
  mergeAllSteps,
  mergeStepWithNext,
  newStep,
  type RecipeDraft,
  splitAllSteps,
  splitStepByParagraph,
  stepLinks,
  unionLinks,
  unlinkIngredient,
  unlinkStepIngredient,
  updateIngredient,
  updateStep,
} from "../../../../src/domain/recipes/draft";

// --- Ingredient links (M28.3) ----------------------------------------------

/** One part: three ingredients (flour, butter, water) and three steps, the first already linked to flour. */
function pastry(): RecipeDraft {
  let draft: RecipeDraft = { ...emptyDraft(), name: "Pastry" };
  draft = addIngredient(draft, 0);
  draft = updateIngredient(draft, 0, 0, { quantity: 200, definition: definitionReference({ name: "flour" }) });
  draft = addIngredient(draft, 0);
  draft = updateIngredient(draft, 0, 1, { quantity: 100, definition: definitionReference({ name: "butter" }) });
  draft = addIngredient(draft, 0);
  draft = updateIngredient(draft, 0, 2, { quantity: 2, definition: definitionReference({ name: "water" }) });
  draft = addStep(draft, 0, "Rub the butter into the flour.");
  draft = addStep(draft, 0, "Add the water.");
  draft = addStep(draft, 0, "Rest it.");
  return draft;
}

const rowIds = (draft: RecipeDraft) => draft.parts[0]!.ingredients.map((row) => row.id!);
const links = (draft: RecipeDraft, pi = 0) => draft.parts[pi]!.steps.map((step) => stepLinks(step));

describe("stepLinks, unionLinks and newStep's links", () => {
  test("a new step starts with no links", () => {
    expect(newStep("Mix.").ingredientIds).toEqual([]);
  });

  test("stepLinks reads a missing array as none", () => {
    expect(stepLinks({ id: "x", text: "Mix." })).toEqual([]);
    expect(stepLinks({ id: "x", text: "Mix.", ingredientIds: ["a"] })).toEqual(["a"]);
  });

  test("unionLinks keeps step order then link order, each id once", () => {
    const steps = [
      { id: "1", text: "", ingredientIds: ["a", "b"] },
      { id: "2", text: "" },
      { id: "3", text: "", ingredientIds: ["b", "c"] },
    ];
    expect(unionLinks(steps)).toEqual(["a", "b", "c"]);
  });
});

describe("linkedIngredients and linkableIngredients", () => {
  test("linked rows come back in link order, and a link naming no row is skipped", () => {
    const draft = pastry();
    const [flour, butter] = rowIds(draft);
    const step = { id: "s", text: "", ingredientIds: [butter!, flour!, "gone"] };
    expect(linkedIngredients(draft, step).map((row) => row.definition?.name)).toEqual(["butter", "flour"]);
  });

  test("a row already linked is not offered again", () => {
    const draft = pastry();
    const [flour] = rowIds(draft);
    const names = (offered: ReturnType<typeof linkableIngredients>) => offered.map(({ row }) => row.definition?.name);
    expect(names(linkableIngredients(draft, 0, { id: "s", text: "" }))).toEqual(["flour", "butter", "water"]);
    expect(names(linkableIngredients(draft, 0, { id: "s", text: "", ingredientIds: [flour!] }))).toEqual(["butter", "water"]);
  });

  test("another part's rows are linked and offered too, after the step's own, named by their part", () => {
    let draft = addPart(pastry(), "Glaze");
    draft = addIngredient(draft, 1);
    draft = updateIngredient(draft, 1, 0, { quantity: 1, definition: definitionReference({ name: "egg" }) });
    const egg = draft.parts[1]!.ingredients[0]!.id!;
    const [flour] = rowIds(draft);
    expect(linkedIngredients(draft, { id: "s", text: "", ingredientIds: [egg, flour!] }).map((row) => row.definition?.name)).toEqual(["egg", "flour"]);
    expect(linkableIngredients(draft, 0, { id: "s", text: "" }).map(({ row, part }) => [row.definition?.name, part])).toEqual([
      ["flour", null],
      ["butter", null],
      ["water", null],
      ["egg", "Glaze"],
    ]);
  });
});

describe("linkIngredient and unlinkStepIngredient", () => {
  test("linking appends to that step only, in the order picked", () => {
    const draft = pastry();
    const [flour, butter] = rowIds(draft);
    const next = linkIngredient(linkIngredient(draft, 0, 0, butter!), 0, 0, flour!);
    expect(links(next)).toEqual([[butter, flour], [], []]);
  });

  test("linking a row twice, or an out-of-range step, is an unchanged copy", () => {
    const base = pastry();
    const draft = linkIngredient(base, 0, 1, rowIds(base)[0]!);
    const [flour] = rowIds(draft);
    expect(links(linkIngredient(draft, 0, 1, flour!))).toEqual(links(draft));
    expect(linkIngredient(draft, 0, 9, flour!).parts).toEqual(draft.parts);
    expect(linkIngredient(draft, 9, 0, flour!).parts).toEqual(draft.parts);
  });

  test("unlinking removes one chip and leaves the rest", () => {
    const draft = pastry();
    const [flour, butter] = rowIds(draft);
    const linkedDraft = linkIngredient(linkIngredient(draft, 0, 0, flour!), 0, 0, butter!);
    expect(links(unlinkStepIngredient(linkedDraft, 0, 0, flour!))).toEqual([[butter], [], []]);
    expect(unlinkStepIngredient(linkedDraft, 0, 9, flour!).parts).toEqual(linkedDraft.parts);
  });
});

describe("unlinkIngredient", () => {
  test("strips the id from every step of the part", () => {
    const draft = pastry();
    const [flour, butter] = rowIds(draft);
    let linkedDraft = linkIngredient(draft, 0, 0, flour!);
    linkedDraft = linkIngredient(linkedDraft, 0, 0, butter!);
    linkedDraft = linkIngredient(linkedDraft, 0, 2, flour!);
    const part = unlinkIngredient(linkedDraft.parts[0]!, flour!);
    expect(part.steps.map((step) => stepLinks(step))).toEqual([[butter], [], []]);
  });

  test("a part that never linked it comes back as it was", () => {
    const part = pastry().parts[0]!;
    expect(unlinkIngredient(part, "nobody")).toBe(part);
  });
});

describe("split and merge decide what happens to links (M28.3)", () => {
  test("split keeps the links on the first chunk and starts the rest empty", () => {
    const base = updateStep(pastry(), 0, 0, "Rub the butter in.\n\nAdd flour.");
    const draft = linkIngredient(base, 0, 0, rowIds(base)[0]!);
    const linked = stepLinks(draft.parts[0]!.steps[0]!);
    const next = splitStepByParagraph(draft, 0, 0);
    expect(next.parts[0]!.steps.map((step) => stepLinks(step))).toEqual([linked, [], [], []]);
  });

  test("split all does the same for every step it splits", () => {
    let draft = updateStep(pastry(), 0, 1, "Add the water.\n\nBring it together.");
    const [flour, water] = rowIds(draft);
    draft = linkIngredient(draft, 0, 0, flour!);
    draft = linkIngredient(draft, 0, 1, water!);
    expect(links(splitAllSteps(draft, 0))).toEqual([[flour], [water], [], []]);
  });

  test("merge with next unions the two steps' links, in order", () => {
    let draft = pastry();
    const [flour, butter, water] = rowIds(draft);
    draft = linkIngredient(draft, 0, 0, butter!);
    draft = linkIngredient(draft, 0, 0, flour!);
    draft = linkIngredient(draft, 0, 1, water!);
    draft = linkIngredient(draft, 0, 1, flour!);
    expect(links(mergeStepWithNext(draft, 0, 0))).toEqual([[butter, flour, water], []]);
  });

  test("merge all unions every step's links, in order", () => {
    let draft = pastry();
    const [flour, butter, water] = rowIds(draft);
    draft = linkIngredient(draft, 0, 1, water!);
    draft = linkIngredient(draft, 0, 2, butter!);
    draft = linkIngredient(draft, 0, 2, flour!);
    expect(links(mergeAllSteps(draft, 0))).toEqual([[water, butter, flour]]);
  });
});
