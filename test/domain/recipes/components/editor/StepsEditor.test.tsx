// The step editor drawn: its rows, the paste box, a form's lines, the
// ingredient picker, and what it writes saved and read back in order. The draft
// it edits is test/domain/recipes/draft/'s.
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { createRecipe, getRecipe, updateRecipe } from "../../../../../src/api/rpc/recipes";
import { StepsEditor } from "../../../../../src/domain/recipes/components/editor/StepsEditor";
import { suggestNotice } from "../../../../../src/domain/recipes/components/editor/stepsEditorText";
import {
  addBulkSteps,
  addIngredient,
  addNote,
  addPart,
  addStep,
  canSplitAll,
  definitionReference,
  emptyDraft,
  formedEdit,
  ingredientLine,
  linkIngredient,
  moveNote,
  moveStep,
  newStep,
  previewRecipe,
  type RecipeDraft,
  removePart,
  renamePart,
  type StepEdit,
  setStepImage,
  splitAllSteps,
  splitStepByParagraph,
  stepLinks,
  stepsOf,
  suggestPartLinks,
  updateIngredient,
  updateNote,
  updateStep,
  validateDraft,
  withStepReplaced,
  withSteps,
} from "../../../../../src/domain/recipes/draft";
import { printStep } from "../../../../../src/domain/recipes/form";
import { paragraphs } from "../../../../../src/domain/recipes/ingredient";
import { action } from "../../../../helpers/form";
import { callServerFn, useTempDataDir } from "../../../../helpers/server";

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

/** The opening tag of the control carrying `label`. */
function tagWithLabel(html: string, label: string): string {
  const match = html.match(new RegExp(`<(?:button|input)[^>]*aria-label="${label}"[^>]*>`));
  if (!match) throw new Error(`no control labelled ${label}`);
  return match[0];
}

describe("StepsEditor", () => {
  test("a step's reorder controls sit at its first line, not halfway down a tall step (critique #15b)", () => {
    const html = renderToString(<StepsEditor draft={focaccia()} pi={0} onChange={() => {}} />);
    const row = html.match(/<li class="([^"]*)" data-index="0"/)?.[1] ?? "";
    expect(row).toContain("items-start");
    expect(row).not.toContain("items-center");
    // The row's own handle too, which a stretched flex child would centre.
    expect(html).toMatch(/<div class="flex items-start gap-2[^"]*" data-step="0"[^>]*>/);
  });

  // M35.1: the row menu's "Add image" opens a hidden file input per row. The
  // menu itself is closed in a server render (the test above says so), so what
  // is observable here is the input it clicks and the thumbnail of a stored one.
  test("every step row carries a hidden image picker, and a stored photo shows as a thumbnail", () => {
    const bare = renderToString(<StepsEditor draft={focaccia()} pi={0} onChange={() => {}} />);
    expect(bare.match(/type="file"/g)).toHaveLength(3);
    expect(bare).toContain('aria-label="Step 1 image"');
    expect(bare).toContain('aria-label="Step 3 image"');
    expect(bare).not.toContain("data-step-image");

    const withPhoto = renderToString(
      <StepsEditor draft={setStepImage(focaccia(), 0, 1, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb.png")} pi={0} onChange={() => {}} />
    );
    expect(withPhoto).toContain('data-step-image="1"');
    expect(withPhoto).toContain('src="/api/images/steps/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb.png"');
    expect(withPhoto).toContain('alt="Step 2"');
  });

  test("a disabled editor disables the image pickers too", () => {
    const html = renderToString(<StepsEditor draft={focaccia()} pi={0} onChange={() => {}} disabled />);
    expect(html).toMatch(/<input[^>]*type="file"[^>]*disabled=""/);
  });

  test("has a Bulk add button beside Add step, and the sheet is closed by default", () => {
    const html = renderToString(<StepsEditor draft={focaccia()} pi={0} onChange={() => {}} />);
    expect(html).toContain(">Bulk add<");
    expect(html).toContain(">Add step<");
    expect(html).not.toContain('role="dialog"');
  });

  test("every step opens editing, with Preview only in its menu (M22.1)", () => {
    const html = renderToString(<StepsEditor draft={focaccia()} pi={0} onChange={() => {}} />);
    // Three textareas, no preview panes, and the toggle is behind the menu.
    expect(html.match(/<textarea/g)).toHaveLength(3);
    expect(html).not.toContain("data-step-preview");
    expect(html).not.toContain(">Preview<");
    expect(html).not.toContain('data-testid="markdown"');
  });

  test("a previewed step renders markdown while the rest stay editable (M22.1)", () => {
    const draft = updateStep(focaccia(), 0, 1, "Rest, then **fold**.");
    const id = draft.parts[0]!.steps[1]!.id!;
    const html = renderToString(<StepsEditor draft={draft} pi={0} onChange={() => {}} previewSteps={[id]} />);
    expect(html).toContain('data-step-preview="1"');
    expect(html).toContain('data-testid="markdown"');
    expect(html).toContain("<strong");
    expect(html).toContain("fold");
    // Only that one: the other two are still textareas.
    expect(html.match(/<textarea/g)).toHaveLength(2);
    expect(html).not.toContain('name="parts.0.steps.1.text"');
    expect(html).toContain('name="parts.0.steps.0.text"');
    expect(html).toContain('name="parts.0.steps.2.text"');
  });

  test("a blank step previews as nothing rather than an empty box", () => {
    const draft = withSteps(emptyDraft(), 0, [newStep("  ")]);
    const html = renderToString(<StepsEditor draft={draft} pi={0} onChange={() => {}} previewSteps={[draft.parts[0]!.steps[0]!.id!]} />);
    expect(html).toContain("Nothing to preview");
    expect(html).not.toContain('data-testid="markdown"');
  });

  test("each step has one actions menu, not a row of buttons (M21.2)", () => {
    const html = renderToString(<StepsEditor draft={focaccia()} pi={0} onChange={() => {}} />);
    expect(html.match(/aria-label="Step \d actions"/g)).toHaveLength(3);
    // The four inline tools are gone; the menu holds them, closed until asked.
    expect(html).not.toContain("Insert above");
    expect(html).not.toContain("Insert below");
    expect(html).not.toContain("Split by paragraph");
    expect(html).not.toContain("Merge with next");
    expect(html).not.toContain('role="menu"');
  });

  test("each step is a card with the list's one drag handle and its number in a circle, as the recipe page's step is", () => {
    const html = renderToString(<StepsEditor draft={focaccia()} pi={0} onChange={() => {}} />);
    expect(html).toContain('data-narrow="row"');
    expect(html.match(/aria-label="Drag step \d"/g)).toHaveLength(3);
    expect(html.match(/<span[^>]*rounded-full[^>]*aria-hidden="true"[^>]*>\d<\/span>/g)).toHaveLength(3);
  });

  test("split all and merge all sit once in the header, disabled when they would do nothing", () => {
    const html = renderToString(<StepsEditor draft={focaccia()} pi={0} onChange={() => {}} />);
    expect(html).toContain(">Split all<");
    expect(html).toContain(">Merge all<");
    // No step has two paragraphs, so Split all has nothing to do.
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Split all</);
    // Three steps, so Merge all does.
    expect(html).not.toMatch(/<button[^>]*disabled=""[^>]*>Merge all</);

    const split = renderToString(<StepsEditor draft={updateStep(focaccia(), 0, 0, "Mix.\n\nKnead.")} pi={0} onChange={() => {}} />);
    expect(split).not.toMatch(/<button[^>]*disabled=""[^>]*>Split all</);

    const one = renderToString(<StepsEditor draft={withSteps(emptyDraft(), 0, [newStep("Only one.")])} pi={0} onChange={() => {}} />);
    expect(one).toMatch(/<button[^>]*disabled=""[^>]*>Merge all</);
  });

  test("renders a numbered textarea per step, in order, with reorder and remove controls", () => {
    const html = renderToString(<StepsEditor draft={focaccia()} pi={0} onChange={() => {}} />);
    expect(html).toContain(">Steps<");
    expect(html).toContain(">Add step<");
    expect(html).toMatch(/<textarea[^>]*name="parts\.0\.steps\.0\.text"[^>]*>Mix\.<\/textarea>/);
    expect(html).toMatch(/<textarea[^>]*name="parts\.0\.steps\.1\.text"[^>]*>Rest\.<\/textarea>/);
    expect(html).toMatch(/<textarea[^>]*name="parts\.0\.steps\.2\.text"[^>]*>Fold\.<\/textarea>/);
    expect(html.indexOf("Mix.")).toBeLessThan(html.indexOf("Rest."));
    expect(html.indexOf("Rest.")).toBeLessThan(html.indexOf("Fold."));
    expect(html).toContain('aria-label="Step 1"');
    expect(html).toContain('aria-label="Step 3"');
    expect(html.match(/aria-label="Move step \d up"/g)).toHaveLength(3);
    expect(html.match(/aria-label="Move step \d down"/g)).toHaveLength(3);
    // Delete moved into the row's menu (M21.2), so the list has no remove button.
    expect(html).not.toContain('aria-label="Remove step 1"');
    // Recipe-level steps are not part of a component's editor.
    expect(html).not.toContain("Dimple.");
  });

  test("a second part's steps render under a caller-chosen heading", () => {
    const html = renderToString(<StepsEditor draft={focaccia()} pi={1} heading="To finish" onChange={() => {}} />);
    expect(html).toContain(">To finish<");
    expect(html).toMatch(/<textarea[^>]*name="parts\.1\.steps\.0\.text"[^>]*>Dimple\.<\/textarea>/);
    expect(html).toMatch(/<textarea[^>]*name="parts\.1\.steps\.1\.text"[^>]*>Bake\.<\/textarea>/);
    expect(html).not.toContain("Mix.");
  });

  test("disabled disables the textareas and the add button; errors show inline", () => {
    const disabled = renderToString(<StepsEditor draft={focaccia()} pi={0} onChange={() => {}} disabled />);
    expect(disabled).toMatch(/<textarea[^>]*disabled=""[^>]*name="parts\.0\.steps\.0\.text"|<textarea[^>]*name="parts\.0\.steps\.0\.text"[^>]*disabled=""/);
    expect(disabled).toMatch(/<button[^>]*disabled=""[^>]*>Add step</);

    const withError = renderToString(<StepsEditor draft={focaccia()} pi={0} onChange={() => {}} errors={{ "parts.0.steps.1.text": "Too long" }} />);
    expect(withError).toContain('role="alert"');
    expect(withError).toContain("Too long");
    expect(withError.match(/aria-invalid="true"/g)).toHaveLength(1);
  });

  test("an out-of-range component renders nothing", () => {
    expect(renderToString(<StepsEditor draft={focaccia()} pi={4} onChange={() => {}} />)).toBe("");
  });
});

// M27.3: entry is text first, same as the ingredients side (M27.2). An empty
// list is a textarea inviting the whole method, and its Add lands one step
// per paragraph, not per line.
describe("Text-first steps (M27.3)", () => {
  test("empty: the list renders a textarea, the method placeholder, and no step row", () => {
    const html = renderToString(<StepsEditor draft={emptyDraft()} pi={0} onChange={() => {}} />);
    expect(html).not.toContain("No steps yet");
    expect(html).toContain('aria-label="New steps"');
    expect(html).toContain("The method, a blank line between steps");
    expect(html).toContain(">Add<");
    expect(html).not.toContain('aria-label="Step 1"');
    expect(html).not.toContain('name="parts.0.steps.0.text"');
    // Bulk add and Add step stay in the header, same as a populated list.
    expect(html).toContain(">Bulk add<");
    expect(html).toContain(">Add step<");
  });

  test("populated: the textarea is gone and the step rows are back", () => {
    const html = renderToString(<StepsEditor draft={focaccia()} pi={0} onChange={() => {}} />);
    expect(html).not.toContain("The method, a blank line between steps");
    expect(html).not.toContain('aria-label="New steps"');
    expect(html).toContain('aria-label="Step 1"');
  });

  test("a paste of three paragraphs through the inline Add lands three steps", () => {
    // The exact wiring the empty state's `BulkInlineAdd` runs: `paragraphs`
    // splits the pasted text, `addBulkSteps` appends one step per line.
    const pasted = "Mix the dry ingredients.\n\nFold in the wet ingredients\nuntil just combined.\n\nBake for 40 minutes.";
    const lines = paragraphs(pasted);
    expect(lines).toHaveLength(3);
    const next = addBulkSteps(emptyDraft(), 0, lines);
    expect(texts(next, 0)).toEqual(["Mix the dry ingredients.", "Fold in the wet ingredients until just combined.", "Bake for 40 minutes."]);
  });
});

describe("Check: saved step and note order matches the draft", () => {
  useTempDataDir();

  test("create, read back, move a step and a note, update, read back", async () => {
    const draft = focaccia();
    const parsed = validateDraft(draft);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const created = await callServerFn(createRecipe, parsed.data);
    let fetched = await callServerFn(getRecipe, { slug: created.slug });
    expect(fetched.parts.map((c) => c.name)).toEqual(["Dough", ""]);
    expect(fetched.parts[0]!.steps.map((s) => s.text)).toEqual(["Mix.", "Rest.", "Fold."]);
    expect(fetched.parts[1]!.steps.map((s) => s.text)).toEqual(["Dimple.", "Bake."]);
    expect(fetched.notes.map((n) => n.title)).toEqual(["Flour", "Timing"]);
    expect(fetched.notes.map((n) => n.text)).toEqual(["Bread flour, not plain.", "Overnight in the fridge is better."]);
    // Client ids survive, so rows keep their keys after save.
    expect(fetched.parts[0]!.steps.map((s) => s.id)).toEqual(draft.parts[0]!.steps.map((s) => s.id));
    expect(fetched.parts[1]!.steps.map((s) => s.id)).toEqual(draft.parts[1]!.steps.map((s) => s.id));
    expect(fetched.notes.map((n) => n.id)).toEqual(draft.notes.map((n) => n.id));

    // Reorder: Dough's last step to the front, the unnamed part's two swapped, notes swapped.
    let moved = moveStep({ ...draft, id: created.id }, 0, 2, 0);
    moved = moveStep(moved, 1, 0, 1);
    moved = moveNote(moved, 1, 0);
    const reordered = validateDraft(moved);
    expect(reordered.ok).toBe(true);
    if (!reordered.ok) return;
    const updated = await callServerFn(updateRecipe, { id: created.id, doc: reordered.data });
    expect(updated.parts[0]!.steps.map((s) => s.text)).toEqual(["Fold.", "Mix.", "Rest."]);

    fetched = await callServerFn(getRecipe, { slug: created.slug });
    expect(fetched.parts[0]!.steps.map((s) => s.text)).toEqual(["Fold.", "Mix.", "Rest."]);
    expect(fetched.parts[1]!.steps.map((s) => s.text)).toEqual(["Bake.", "Dimple."]);
    expect(fetched.notes.map((n) => n.title)).toEqual(["Timing", "Flour"]);
    expect(fetched.notes.map((n) => n.text)).toEqual(["Overnight in the fridge is better.", "Bread flour, not plain."]);
  });
});

describe("a step with a form (M57.2)", () => {
  const actions = [action({ say: "Mix the dough" }), action({ say: "Rest", time: "1 hour", notes: [{ kind: "tip", text: "Longer is fine" }] })];
  const formed = { ...newStep(), title: "Mix", ...printStep(actions), actions };
  const draft = (...steps: RecipeDraft["parts"][number]["steps"]) => withSteps({ ...emptyDraft(), name: "Dough" }, 0, steps);
  const actionsOf = (next: RecipeDraft) => next.parts[0]!.steps.map((step) => step.actions ?? null);

  test("keeps it through a move; text typed over it turns it into words, its notes the supporting line", () => {
    const start = draft(formed, newStep("Bake."));
    expect(actionsOf(moveStep(start, 0, 0, 1))).toEqual([null, actions]);
    const typed = updateStep(start, 0, 0, "Mix it.").parts[0]!.steps[0];
    expect(typed).toMatchObject({ title: "Mix", text: "Mix it.", summary: "Longer is fine.", actions: null });
  });

  test("a step replaced in a stored recipe is what the edit says, in the form or in words", () => {
    const recipe = previewRecipe(draft(formed));
    const part = recipe.parts[0]!.id;
    const replaced = (edit: StepEdit) => withStepReplaced(recipe, part, formed.id!, edit).parts[0]!.steps[0];
    expect(replaced(formedEdit("Mix it", actions))).toMatchObject({ title: "Mix it", text: "", summary: "", actions });
    expect(replaced({ title: "Mix", text: "", summary: "", actions: null })).toMatchObject({ text: "", actions: null });
  });

  test("Split all leaves it whole, and splits the steps in words round it", () => {
    const start = draft(formed, newStep("Bake.\n\nCool."));
    expect(canSplitAll(start.parts[0]!.steps)).toBe(true);
    expect(actionsOf(splitAllSteps(start, 0))).toEqual([actions, null, null]);
    expect(splitStepByParagraph(start, 0, 0)).toEqual(start);
    expect(canSplitAll([formed])).toBe(false);
  });
});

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

describe("suggestPartLinks and suggestNotice", () => {
  test("fills only the steps with no links, and counts them", () => {
    const draft = pastry();
    const [flour, butter, water] = rowIds(draft);
    // Step 1 is already linked to water by hand, though its text names butter and flour.
    const seeded = linkIngredient(draft, 0, 0, water!);
    const suggested = suggestPartLinks(seeded, 0);
    expect(links(suggested.draft)).toEqual([[water], [water], []]);
    expect(suggested.filled).toBe(1);

    const fresh = suggestPartLinks(draft, 0);
    expect(links(fresh.draft)).toEqual([[flour, butter], [water], []]);
    expect(fresh.filled).toBe(2);
  });

  test("a step may be linked to another part's row it names", () => {
    let draft = addPart(pastry(), "Glaze");
    draft = addIngredient(draft, 1);
    draft = updateIngredient(draft, 1, 0, { quantity: 1, definition: definitionReference({ name: "egg" }) });
    draft = addStep(draft, 1, "Brush the pastry with the egg and the water.");
    const egg = draft.parts[1]!.ingredients[0]!.id!;
    const [, , water] = rowIds(draft);
    expect(links(suggestPartLinks(draft, 1).draft, 1)).toEqual([[egg, water]]);
  });

  test("an out-of-range part fills nothing", () => {
    const draft = pastry();
    const suggested = suggestPartLinks(draft, 9);
    expect(suggested.filled).toBe(0);
    expect(suggested.draft.parts).toEqual(draft.parts);
  });

  test("says how many it linked", () => {
    expect(suggestNotice(0)).toBe("Nothing to link");
    expect(suggestNotice(1)).toBe("Linked 1 step");
    expect(suggestNotice(3)).toBe("Linked 3 steps");
  });
});

describe("StepsEditor ingredient picker (M28.3)", () => {
  test("every step gets an Ingredients combobox over the part's rows, closed on the server", () => {
    const html = renderToString(<StepsEditor draft={pastry()} pi={0} onChange={() => {}} />);
    expect(html.match(/aria-label="Step \d ingredients"/g)).toHaveLength(3);
    expect(tagWithLabel(html, "Step 1 ingredients")).toContain('role="combobox"');
    expect(html).not.toContain('role="listbox"');
  });

  test("a linked row shows as a chip with a remove button under the textarea", () => {
    const draft = pastry();
    const [flour, butter] = rowIds(draft);
    const line = ingredientLine(draft.parts[0]!.ingredients[0]!);
    const linkedDraft = linkIngredient(linkIngredient(draft, 0, 0, flour!), 0, 0, butter!);
    const html = renderToString(<StepsEditor draft={linkedDraft} pi={0} onChange={() => {}} />);
    expect(html).toContain('data-step-links="0"');
    expect(html).toContain(line);
    expect(html).toContain(`aria-label="Unlink ${line} from step 1"`);
    // Only the step that links anything gets a chip row.
    expect(html).not.toContain('data-step-links="1"');
  });

  test("a step linking every row of the part is offered no picker", () => {
    let draft = pastry();
    for (const id of rowIds(draft)) draft = linkIngredient(draft, 0, 0, id);
    const html = renderToString(<StepsEditor draft={draft} pi={0} onChange={() => {}} />);
    expect(html).not.toContain('aria-label="Step 1 ingredients"');
    expect(html).toContain('aria-label="Step 2 ingredients"');
  });

  test("a part with no ingredients has no picker and cannot suggest", () => {
    const html = renderToString(<StepsEditor draft={focaccia()} pi={0} onChange={() => {}} />);
    expect(html).not.toContain("ingredients");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Suggest links</);
  });

  test("a part with no ingredients of its own may still suggest links to the recipe's other rows", () => {
    let draft = addPart(pastry(), "To serve");
    draft = addStep(draft, 1, "Dust with the flour.");
    const html = renderToString(<StepsEditor draft={draft} pi={1} onChange={() => {}} />);
    expect(html).toContain(">Suggest links<");
    expect(html).not.toMatch(/<button[^>]*disabled=""[^>]*>Suggest links</);
    // And what it suggests is the other part's row.
    expect(links(suggestPartLinks(draft, 1).draft, 1)).toEqual([[rowIds(draft)[0]]]);
  });

  test("removing a part takes the other parts' links to its rows with it", () => {
    let draft = addPart(pastry(), "Glaze");
    draft = addIngredient(draft, 1);
    draft = updateIngredient(draft, 1, 0, { quantity: 1, definition: definitionReference({ name: "egg" }) });
    const egg = draft.parts[1]!.ingredients[0]!.id!;
    const [flour] = rowIds(draft);
    draft = linkIngredient(linkIngredient(draft, 0, 2, egg), 0, 2, flour!);
    expect(links(draft)[2]).toEqual([egg, flour]);
    const removed = removePart(draft, 1);
    expect(removed.parts).toHaveLength(1);
    expect(links(removed)[2]).toEqual([flour]);
  });

  test("Suggest links sits in the header beside Split all", () => {
    const html = renderToString(<StepsEditor draft={pastry()} pi={0} onChange={() => {}} />);
    expect(html).toContain(">Suggest links<");
    expect(html.indexOf(">Suggest links<")).toBeLessThan(html.indexOf(">Split all<"));
    expect(html).not.toMatch(/<button[^>]*disabled=""[^>]*>Suggest links</);
  });
});
