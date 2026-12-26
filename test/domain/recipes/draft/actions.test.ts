// A step edited as its form: the list helpers over its actions, the step-level
// ones over a draft, and what the draft keeps, prints, refuses and stores.
import { describe, expect, test } from "vitest";
import {
  addAction,
  addActionNote,
  asPlainText,
  draftFromJson,
  draftFromRecipe,
  draftToJson,
  editStep,
  emptyDraft,
  formedEdit,
  formProblem,
  getDraft,
  isDirty,
  mergeAllSteps,
  mergeLosesForm,
  mergeStepWithNext,
  moveAction,
  newStep,
  previewRecipe,
  printable,
  putDraft,
  type RecipeDraft,
  removeAction,
  removeActionNote,
  splitStepAt,
  stepWords,
  suggestPartLinks,
  updateAction,
  updateActionNote,
  validateDraft,
  withSteps,
} from "../../../../src/domain/recipes/draft";
import { printStep } from "../../../../src/domain/recipes/form";
import { action, FORMS } from "../../../helpers/form";
import { memoryStorage } from "../../../helpers/storage";

const ONION = "11111111-1111-4111-8111-111111111111";
const BEEF = "22222222-2222-4222-8222-222222222222";
const SALT = "33333333-3333-4333-8333-333333333333";
const uses = (...ids: string[]) => ids.map((ingredientId) => ({ ingredientId, portion: "half" }));

const soften = action({ say: "Soften the onion", heat: "low", uses: uses(ONION) });
const sear = action({ say: "Sear the beef", heat: "high", uses: uses(BEEF), notes: [{ kind: "warning", text: "It spits" }] });
const rest = action({ say: "Rest", time: "5 minutes", uses: uses(BEEF, ONION), notes: [{ kind: "tip", text: "Longer is fine" }] });
const three = [soften, sear, rest];
const says = (actions: readonly { say: string }[]) => actions.map((each) => each.say);

describe("an action list", () => {
  test("a field changes its action alone, which keeps the rows it uses", () => {
    const next = updateAction(three, 1, { heat: "medium", until: "browned" });
    expect(next).toEqual([soften, { ...sear, heat: "medium", until: "browned" }, rest]);
    expect(three[1]).toBe(sear);
    expect(updateAction(three, 9, { heat: "low" })).toEqual(three);
  });

  test("a blank one goes in after the one named, and the first place is after -1", () => {
    expect(says(addAction(three, 0))).toEqual(["Soften the onion", "", "Sear the beef", "Rest"]);
    expect(says(addAction(three, -1))[0]).toBe("");
    expect(addAction(three, 2)[3]).toEqual({ ...action({ say: "x" }), say: "" });
  });

  test("one is removed with its rows and notes, and one is moved with them", () => {
    expect(removeAction(three, 1)).toEqual([soften, rest]);
    expect(moveAction(three, 2, 0)).toEqual([rest, soften, sear]);
    expect(moveAction(three, 0, 3)).toEqual(three);
  });

  test("a note is added, changed and removed on its own action", () => {
    const added = addActionNote(three, 1, "tip");
    expect(added[1]!.notes).toEqual([...sear.notes, { kind: "tip", text: "" }]);
    expect(updateActionNote(added, 1, 1, { kind: "reason", text: "For colour" })[1]!.notes[1]).toEqual({ kind: "reason", text: "For colour" });
    expect(removeActionNote(added, 1, 0)[1]!.notes).toEqual([{ kind: "tip", text: "" }]);
    expect(added[0]).toEqual(soften);
  });

  test("what is not written yet is not printed, and is said by its line", () => {
    const blank = addAction(three, 2);
    expect(printable(blank)).toEqual(three);
    expect(formProblem(blank)).toBe("line 4: say what to do, or remove the line");
    const noted = addActionNote(three, 0, "warning");
    expect(printable(noted)).toEqual(three);
    expect(formProblem(noted)).toBe("line 1: write the note, or remove it");
    expect(formProblem(three)).toBeNull();
  });

  test("turned into words it is what it prints; with nothing left it is an empty step", () => {
    expect(asPlainText("Beef", three)).toEqual({
      title: "Beef",
      text: "- Soften the onion over low heat.\n- Sear the beef over high heat.\n- **It spits.**\n- Rest, 5 minutes.",
      summary: "Longer is fine.",
      actions: null,
    });
    expect(formedEdit("Beef", [])).toEqual({ title: "Beef", text: "", summary: "", actions: null });
  });
});

const formed = { ...newStep(), title: "Beef", summary: "", actions: three, ingredientIds: [ONION, BEEF, SALT], image: "beef.jpg" };
const words = { ...newStep("Serve."), title: "", summary: "Hot." };
const of = (...steps: RecipeDraft["parts"][number]["steps"]) => withSteps({ ...emptyDraft(), name: "Stew" }, 0, steps);
const stepsIn = (draft: RecipeDraft) => draft.parts[0]!.steps;

describe("a step of a draft in the form", () => {
  test("is edited in place, its id, links and photo kept", () => {
    const next = stepsIn(editStep(of(formed, words), 0, 0, formedEdit("Brown it", [sear])));
    expect(next).toEqual([{ ...formed, title: "Brown it", text: "", actions: [sear] }, words]);
  });

  test("splits at an action: a label on the first, each link with the actions that use it", () => {
    const [first, second, last] = stepsIn(splitStepAt(of(formed, words), 0, 0, 1));
    expect(first).toMatchObject({ id: formed.id, title: "Beef", image: "beef.jpg", actions: [soften], ingredientIds: [ONION, SALT] });
    expect(second).toMatchObject({ title: "", text: "", actions: [sear, rest], ingredientIds: [ONION, BEEF] });
    expect(second!.id).not.toBe(formed.id);
    expect(last).toEqual(words);
    for (const at of [0, 3]) expect(stepsIn(splitStepAt(of(formed), 0, 0, at))).toEqual([formed]);
    expect(stepsIn(splitStepAt(of(words), 0, 0, 1))).toEqual([words]);
  });

  test("merged with another in the form, the one step has both's actions", () => {
    const next = { ...newStep(), title: "Rest", actions: [rest], ingredientIds: [BEEF] };
    expect(mergeLosesForm([formed, next])).toBe(false);
    expect(stepsIn(mergeStepWithNext(of(formed, next, words), 0, 0))).toEqual([{ ...formed, actions: [...three, rest] }, words]);
    // A blank step has nothing to lose, or to turn the form into words with.
    expect(mergeLosesForm([newStep(), formed])).toBe(false);
    expect(stepsIn(mergeStepWithNext(of(newStep(), formed), 0, 0))[0]).toMatchObject({ title: "Beef", actions: three });
  });

  test("merged with one in words, it is in words, and nothing either said is lost", () => {
    expect(mergeLosesForm([formed, words])).toBe(true);
    const print = printStep(three);
    const merged = { title: "Beef", text: `${print.text}\n\nServe.`, summary: "Longer is fine. Hot.", actions: null };
    expect(stepsIn(mergeStepWithNext(of(formed, words), 0, 0))).toMatchObject([merged]);
    expect(stepsIn(mergeAllSteps(of(formed, words), 0))).toMatchObject([merged]);
    expect(mergeLosesForm([words, words])).toBe(false);
  });

  test("is named to the ingredient matcher by its print", () => {
    const definition = { id: SALT, name: "onion", pluralName: "onions" };
    const draft = of({ ...formed, ingredientIds: [] });
    draft.parts[0]!.ingredients = [{ id: ONION, definition }];
    expect(suggestPartLinks(draft, 0)).toMatchObject({ filled: 1, draft: { parts: [{ steps: [{ ingredientIds: [ONION] }] }] } });
  });
});

describe("a draft of a recipe in the form", () => {
  const steps = FORMS.stirfry.map(({ title, actions }, i) => ({
    ...newStep(),
    title,
    actions,
    ...printStep(actions),
    id: `${i}`.padStart(8, "0") + ONION.slice(8),
  }));
  const recipe = { ...previewRecipe(of(...steps)), id: BEEF };

  test("holds the actions and no words, and an untouched save sends every action as it was", () => {
    const draft = draftFromRecipe(recipe);
    expect(stepsIn(draft).map((step) => [step.text, step.summary])).toEqual(steps.map(() => ["", ""]));
    const result = validateDraft(draft);
    if (!result.ok) throw new Error("the recipe is valid");
    expect(JSON.stringify(result.data.parts[0]!.steps.map((step) => step.actions))).toBe(JSON.stringify(steps.map((step) => step.actions)));
    expect(result.data.parts[0]!.steps.every((step) => step.text === "" && step.summary === "")).toBe(true);
    // And reads as the page prints it.
    expect(previewRecipe(draft).parts[0]!.steps.map((step) => step.text)).toEqual(steps.map((step) => step.text));
    expect(stepWords(stepsIn(draft)[0]!)).toEqual({ text: steps[0]!.text, summary: steps[0]!.summary });
  });

  test("goes to the JSON view and back unchanged", () => {
    const draft = draftFromRecipe({ ...recipe, equipment: ["a wok"], keeping: ["Three days"] });
    const back = draftFromJson(draftToJson(draft));
    expect(back).toEqual({ ok: true, draft });
  });

  test("one autosaved is resumed with its form, a line not written yet left out rather than the draft", () => {
    const draft = draftFromRecipe(recipe);
    const storage = memoryStorage();
    putDraft(storage, recipe.id, draft, false);
    expect(isDirty(draft, { ...draft, ...getDraft(storage, recipe.id)!.draft })).toBe(false);

    const first = stepsIn(draft)[0]!;
    const actions = addAction(addActionNote(steps[0]!.actions, 0, "warning"), 0);
    putDraft(storage, recipe.id, withSteps(draft, 0, [{ ...first, actions }]), false);
    expect(getDraft(storage, recipe.id)!.draft.parts[0]!.steps[0]!.actions).toEqual(steps[0]!.actions);
  });

  test("a line that cannot be saved is refused by its place, and its part's name where there are several", () => {
    const blank = of(words, { ...formed, actions: addAction(three, 0) });
    const at = "parts.0.steps.1.actions.1.say";
    expect(validateDraft(blank)).toEqual({ ok: false, errors: { [at]: "Step 2, line 2: say what to do, or remove the line" } });
    const noted = { ...formed, actions: addActionNote(three, 1, "tip") };
    expect(validateDraft(of(noted))).toMatchObject({ errors: { "parts.0.steps.0.actions.1.notes.1.text": "Step 1, line 2: write the note, or remove it" } });
    const parts = [{ ...blank.parts[0]!, name: "Filling" }, emptyDraft().parts[0]!];
    expect(validateDraft({ ...blank, parts })).toMatchObject({ errors: { [at]: "Filling, step 2, line 2: say what to do, or remove the line" } });
  });

  test("equipment and keeping are saved and shown without their blank lines", () => {
    const draft = { ...of(words), equipment: [" a wok ", ""], keeping: ["  "] };
    expect(validateDraft(draft)).toMatchObject({ ok: true, data: { equipment: ["a wok"], keeping: [] } });
    expect(previewRecipe(draft)).toMatchObject({ equipment: ["a wok"], keeping: [] });
  });
});
