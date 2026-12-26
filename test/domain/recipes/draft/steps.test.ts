// A draft's steps added, changed, moved, split and merged, the original draft untouched.
import { describe, expect, test } from "vitest";
import {
  addBulkSteps,
  addNote,
  addPart,
  addStep,
  canSplitAll,
  emptyDraft,
  insertStepAbove,
  insertStepBelow,
  linkIngredient,
  mergeAllSteps,
  mergeStepWithNext,
  moveStep,
  newStep,
  type RecipeDraft,
  removeStep,
  renamePart,
  setStepImage,
  splitAllSteps,
  splitStepByParagraph,
  stepsOf,
  stepsPath,
  updateNote,
  updateStep,
  validateDraft,
  withSteps,
} from "../../../../src/domain/recipes/draft";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/** Two parts — Dough with three steps, the unnamed main body with two — and two titled notes, built with the helpers. */
function focaccia(): RecipeDraft {
  let draft = renamePart({ ...emptyDraft(), name: "Focaccia" }, 0, "Dough");
  draft = addStep(draft, 0, "Mix.");
  draft = addStep(draft, 0, "Rest.");
  draft = addStep(draft, 0, "Fold.");
  draft = addPart(draft);
  draft = addStep(draft, 1, "Dimple.");
  draft = addStep(draft, 1, "Bake.");
  draft = updateNote(addNote(draft), 0, { title: "Flour", text: "Bread flour, not plain." });
  draft = updateNote(addNote(draft), 1, { title: "Timing", text: "Overnight in the fridge is better." });
  return draft;
}

const texts = (draft: RecipeDraft, pi: number) => stepsOf(draft, pi)!.map((step) => step.text);

describe("newStep, stepsOf, withSteps, stepsPath", () => {
  test("a new step is blank with a fresh uuid", () => {
    const step = newStep();
    expect(step.text).toBe("");
    expect(step.id).toMatch(UUID);
    expect(newStep("Mix.").text).toBe("Mix.");
    expect(newStep().id).not.toBe(step.id);
  });

  test("stepsOf picks that part's steps, or undefined out of range", () => {
    const draft = focaccia();
    expect(stepsOf(draft, 0)).toBe(draft.parts[0]!.steps);
    expect(stepsOf(draft, 1)).toBe(draft.parts[1]!.steps);
    expect(stepsOf(draft, 2)).toBeUndefined();
    expect(stepsOf(draft, -1)).toBeUndefined();
  });

  test("withSteps replaces only the named array and leaves the original alone", () => {
    const draft = focaccia();
    const inDough = withSteps(draft, 0, [newStep("Only.")]);
    expect(texts(inDough, 0)).toEqual(["Only."]);
    expect(texts(inDough, 1)).toEqual(["Dimple.", "Bake."]);
    const cleared = withSteps(draft, 1, []);
    expect(texts(cleared, 1)).toEqual([]);
    expect(texts(cleared, 0)).toEqual(["Mix.", "Rest.", "Fold."]);
    expect(texts(draft, 0)).toEqual(["Mix.", "Rest.", "Fold."]);
    expect(texts(draft, 1)).toEqual(["Dimple.", "Bake."]);
    expect(withSteps(draft, 5, [newStep()])).toEqual(draft);
  });

  test("stepsPath names the field prefix", () => {
    expect(stepsPath(0)).toBe("parts.0.steps");
    expect(stepsPath(2)).toBe("parts.2.steps");
  });
});

describe("addStep", () => {
  test("appends to the component or the recipe, keeping the other lists", () => {
    const draft = focaccia();
    const next = addStep(draft, 0);
    expect(texts(next, 0)).toEqual(["Mix.", "Rest.", "Fold.", ""]);
    expect(next.parts[0]!.steps[3]!.id).toMatch(UUID);
    expect(texts(next, 1)).toEqual(["Dimple.", "Bake."]);
    expect(texts(addStep(draft, 1, "Cool."), 1)).toEqual(["Dimple.", "Bake.", "Cool."]);
    expect(texts(draft, 0)).toHaveLength(3);
  });

  test("an out-of-range component returns an unchanged copy", () => {
    const draft = focaccia();
    const next = addStep(draft, 3);
    expect(next).toEqual(draft);
    expect(next).not.toBe(draft);
  });

  test("the result still validates", () => {
    expect(validateDraft(addStep(addStep(focaccia(), 0), 1)).ok).toBe(true);
  });
});

describe("updateStep", () => {
  test("changes only the indexed step's text, keeping its id", () => {
    const draft = focaccia();
    const id = draft.parts[0]!.steps[1]!.id;
    const next = updateStep(draft, 0, 1, "Rest an hour.");
    expect(texts(next, 0)).toEqual(["Mix.", "Rest an hour.", "Fold."]);
    expect(next.parts[0]!.steps[1]!.id).toBe(id);
    expect(texts(updateStep(draft, 1, 0, "Dimple deeply."), 1)).toEqual(["Dimple deeply.", "Bake."]);
    expect(texts(draft, 0)).toEqual(["Mix.", "Rest.", "Fold."]);
  });

  test("out-of-range indices return an unchanged copy", () => {
    const draft = focaccia();
    expect(updateStep(draft, 0, 3, "x")).toEqual(draft);
    expect(updateStep(draft, 0, -1, "x")).toEqual(draft);
    expect(updateStep(draft, 2, 0, "x")).toEqual(draft);
    expect(updateStep(draft, 1, 2, "x")).toEqual(draft);
  });
});

describe("removeStep", () => {
  test("drops the indexed step from the named list", () => {
    const draft = focaccia();
    expect(texts(removeStep(draft, 0, 1), 0)).toEqual(["Mix.", "Fold."]);
    expect(texts(removeStep(draft, 1, 0), 1)).toEqual(["Bake."]);
    expect(texts(draft, 0)).toHaveLength(3);
  });

  test("out-of-range indices return an unchanged copy", () => {
    const draft = focaccia();
    expect(removeStep(draft, 0, 3)).toEqual(draft);
    expect(removeStep(draft, 4, 0)).toEqual(draft);
    expect(removeStep(draft, 1, -1)).toEqual(draft);
  });
});

describe("moveStep", () => {
  test("moves within the named list and leaves the original alone", () => {
    const draft = focaccia();
    expect(texts(moveStep(draft, 0, 2, 0), 0)).toEqual(["Fold.", "Mix.", "Rest."]);
    expect(texts(moveStep(draft, 0, 0, 1), 0)).toEqual(["Rest.", "Mix.", "Fold."]);
    expect(texts(moveStep(draft, 1, 0, 1), 1)).toEqual(["Bake.", "Dimple."]);
    expect(texts(draft, 0)).toEqual(["Mix.", "Rest.", "Fold."]);
  });

  test("out-of-range, same index or missing component is a copy in the original order", () => {
    const draft = focaccia();
    expect(moveStep(draft, 0, 0, 0)).toEqual(draft);
    expect(moveStep(draft, 0, 0, 3)).toEqual(draft);
    expect(moveStep(draft, 1, 5, 0)).toEqual(draft);
    expect(moveStep(draft, 7, 0, 1)).toEqual(draft);
  });
});

describe("addBulkSteps", () => {
  test("appends one step per line, in order, to the named list only", () => {
    const draft = focaccia();
    const next = addBulkSteps(draft, 0, ["Shape.", "Prove."]);
    expect(texts(next, 0)).toEqual(["Mix.", "Rest.", "Fold.", "Shape.", "Prove."]);
    expect(next.parts[0]!.steps[4]!.id).toMatch(UUID);
    expect(texts(next, 1)).toEqual(["Dimple.", "Bake."]);
    expect(texts(addBulkSteps(draft, 1, ["Cool."]), 1)).toEqual(["Dimple.", "Bake.", "Cool."]);
    expect(texts(draft, 0)).toHaveLength(3);
  });

  test("no lines, or an out-of-range component, returns an unchanged copy", () => {
    const draft = focaccia();
    for (const next of [addBulkSteps(draft, 0, []), addBulkSteps(draft, 3, ["x"])]) {
      expect(next).toEqual(draft);
      expect(next).not.toBe(draft);
    }
  });
});

describe("insertStepAbove and insertStepBelow", () => {
  test("insert a blank step before, or after, the named index, keeping the rest in order", () => {
    const draft = focaccia();
    expect(texts(insertStepAbove(draft, 0, 1), 0)).toEqual(["Mix.", "", "Rest.", "Fold."]);
    expect(texts(insertStepBelow(draft, 0, 1), 0)).toEqual(["Mix.", "Rest.", "", "Fold."]);
    expect(texts(insertStepAbove(draft, 1, 0), 1)).toEqual(["", "Dimple.", "Bake."]);
    expect(texts(insertStepBelow(draft, 1, 1), 1)).toEqual(["Dimple.", "Bake.", ""]);
    expect(texts(draft, 0)).toEqual(["Mix.", "Rest.", "Fold."]);
  });

  test("the new step has a fresh id", () => {
    const next = insertStepAbove(focaccia(), 0, 0);
    expect(next.parts[0]!.steps[0]!.id).toMatch(UUID);
  });

  test("an out-of-range index returns an unchanged copy", () => {
    const draft = focaccia();
    for (const next of [insertStepAbove(draft, 0, 3), insertStepAbove(draft, 0, -1), insertStepBelow(draft, 0, 3), insertStepBelow(draft, 5, 0)]) {
      expect(next).toEqual(draft);
      expect(next).not.toBe(draft);
    }
  });
});

describe("splitStepByParagraph", () => {
  test("replaces a multi-paragraph step with one step per paragraph, at the same position", () => {
    const draft = updateStep(focaccia(), 0, 1, "Cover the bowl.\n\nLeave it somewhere warm\nfor an hour.");
    const next = splitStepByParagraph(draft, 0, 1);
    expect(texts(next, 0)).toEqual(["Mix.", "Cover the bowl.", "Leave it somewhere warm for an hour.", "Fold."]);
    expect(next.parts[0]!.steps[1]!.id).toMatch(UUID);
    expect(next.parts[0]!.steps[2]!.id).toMatch(UUID);
  });

  test("a step with one paragraph, or none, is unaffected", () => {
    const draft = focaccia();
    expect(splitStepByParagraph(draft, 0, 0)).toEqual(draft);
    const blank = updateStep(draft, 0, 0, "   ");
    expect(splitStepByParagraph(blank, 0, 0)).toEqual(blank);
  });

  test("an out-of-range index returns an unchanged copy", () => {
    const draft = focaccia();
    expect(splitStepByParagraph(draft, 0, 9)).toEqual(draft);
    expect(splitStepByParagraph(draft, 9, 0)).toEqual(draft);
  });
});

describe("mergeStepWithNext", () => {
  test("joins a step's text with the next step's, kept at the first step's id, and drops the next", () => {
    const draft = focaccia();
    const id = draft.parts[0]!.steps[0]!.id;
    const next = mergeStepWithNext(draft, 0, 0);
    expect(texts(next, 0)).toEqual(["Mix.\n\nRest.", "Fold."]);
    expect(next.parts[0]!.steps[0]!.id).toBe(id);
    expect(texts(draft, 0)).toEqual(["Mix.", "Rest.", "Fold."]);
  });

  test("the last step has nothing to merge with and is unaffected", () => {
    const draft = focaccia();
    expect(mergeStepWithNext(draft, 0, 2)).toEqual(draft);
    expect(mergeStepWithNext(draft, 1, 1)).toEqual(draft);
  });

  test("an out-of-range index returns an unchanged copy", () => {
    const draft = focaccia();
    expect(mergeStepWithNext(draft, 0, 9)).toEqual(draft);
    expect(mergeStepWithNext(draft, 9, 0)).toEqual(draft);
  });
});

describe("setStepImage (M35.1)", () => {
  test("points one step at the stored file, leaving its text, links and siblings alone", () => {
    const draft = linkIngredient(focaccia(), 0, 0, focaccia().parts[0]!.steps[0]!.id!);
    const next = setStepImage(draft, 0, 1, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa.jpg");
    expect(next.parts[0]!.steps[1]!.image).toBe("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa.jpg");
    expect(next.parts[0]!.steps[1]!.text).toBe(draft.parts[0]!.steps[1]!.text);
    expect(next.parts[0]!.steps[0]).toEqual(draft.parts[0]!.steps[0]);
    expect(next.parts[0]!.steps[2]).toEqual(draft.parts[0]!.steps[2]);
    expect(draft.parts[0]!.steps[1]!.image).toBeUndefined();
  });

  test("null drops the photo from the document", () => {
    const withPhoto = setStepImage(focaccia(), 0, 0, "a.jpg");
    expect(setStepImage(withPhoto, 0, 0, null).parts[0]!.steps[0]!.image).toBeNull();
  });

  test("an out-of-range index changes nothing", () => {
    const draft = focaccia();
    expect(setStepImage(draft, 0, 9, "a.jpg")).toEqual(draft);
    expect(setStepImage(draft, 0, -1, "a.jpg")).toEqual(draft);
    expect(setStepImage(draft, 9, 0, "a.jpg")).toEqual(draft);
  });
});

describe("splitAllSteps, mergeAllSteps and canSplitAll (M21.2)", () => {
  test("canSplitAll is true only when some step holds more than one paragraph", () => {
    expect(canSplitAll(focaccia().parts[0]!.steps)).toBe(false);
    expect(canSplitAll(updateStep(focaccia(), 0, 0, "Mix.\n\nKnead.").parts[0]!.steps)).toBe(true);
  });

  test("split all splits every multi-paragraph step and leaves the rest alone", () => {
    const draft = updateStep(focaccia(), 0, 1, "Rest.\n\nCover it.");
    const next = splitAllSteps(draft, 0);
    expect(next.parts[0]!.steps.map((step) => step.text)).toEqual(["Mix.", "Rest.", "Cover it.", "Fold."]);
    // The step that was split keeps its id on the first chunk.
    expect(next.parts[0]!.steps[1]!.id).toBe(draft.parts[0]!.steps[1]!.id);
  });

  test("split all with nothing to split is an unchanged copy", () => {
    const draft = focaccia();
    const next = splitAllSteps(draft, 0);
    expect(next.parts[0]!.steps).toEqual(draft.parts[0]!.steps);
    expect(next).not.toBe(draft);
  });

  test("merge all joins the list into one step on the first step's id", () => {
    const draft = focaccia();
    const next = mergeAllSteps(draft, 0);
    expect(next.parts[0]!.steps).toHaveLength(1);
    expect(next.parts[0]!.steps[0]!.text).toBe("Mix.\n\nRest.\n\nFold.");
    expect(next.parts[0]!.steps[0]!.id).toBe(draft.parts[0]!.steps[0]!.id);
    // The other part is untouched.
    expect(next.parts[1]).toEqual(draft.parts[1]);
  });

  test("merge all with fewer than two steps, or an out-of-range part, is an unchanged copy", () => {
    const one = withSteps(emptyDraft(), 0, [newStep("Only one.")]);
    expect(mergeAllSteps(one, 0).parts[0]!.steps).toEqual(one.parts[0]!.steps);
    const draft = focaccia();
    expect(mergeAllSteps(draft, 9).parts).toEqual(draft.parts);
    expect(splitAllSteps(draft, 9).parts).toEqual(draft.parts);
  });

  test("merge all drops blank steps rather than leaving blank lines", () => {
    const draft = withSteps(emptyDraft(), 0, [newStep("Mix."), newStep("  "), newStep("Bake.")]);
    expect(mergeAllSteps(draft, 0).parts[0]!.steps[0]!.text).toBe("Mix.\n\nBake.");
  });
});
