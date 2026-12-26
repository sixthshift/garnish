// The recipe editor over a recipe with steps in the form beside steps in
// words: untouched it saves every action as it was, an edited line saves as
// actions with no words, a line that cannot be saved is named, and equipment
// and keeping are edited beside the method.
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { RecipeForm } from "../../../../../src/domain/recipes/components/editor/RecipeForm";
import { draftFromRecipe, emptyDraft, newStep, previewRecipe, withSteps } from "../../../../../src/domain/recipes/draft";
import type { ParsedRecipeInput } from "../../../../../src/domain/recipes/recipe";
import { renderInRouter } from "../../../../helpers/dom";
import { action } from "../../../../helpers/form";
import { resizeTo } from "../../../../helpers/layout";
import { memoryStorage } from "../../../../helpers/storage";

const updateRecipe = vi.hoisted(() => vi.fn());
vi.mock("../../../../../src/api/rpc/recipes", async (original) => ({ ...(await original<object>()), updateRecipe }));
const toast = vi.hoisted(() => vi.fn(() => ({ id: "toast", close: () => {} })));
vi.mock("@sixthshift/design-system/overlay", async (original) => ({ ...(await original<object>()), toast }));

const ID = "11111111-1111-4111-8111-111111111111";
const ROW = "22222222-2222-4222-8222-222222222222";
const uses = [{ ingredientId: ROW, portion: "1 tbsp" }];
const sear = [
  action({ say: "Heat the oil", heat: "high", uses }),
  action({ say: "Sear the beef", until: "browned", notes: [{ kind: "tip", text: "In batches" }] }),
];
const rest = [action({ say: "Rest the beef", time: "5 minutes" })];
const recipe = {
  ...previewRecipe(
    withSteps({ ...emptyDraft(), name: "Beef", equipment: ["a wok"] }, 0, [
      { ...newStep(), title: "Sear", actions: sear },
      { ...newStep(), title: "Rest", actions: rest },
      { ...newStep("Slice and serve."), title: "Serve" },
    ])
  ),
  id: ID,
};

beforeEach(() => {
  updateRecipe.mockReset().mockResolvedValue({ id: ID, slug: "beef" });
  toast.mockClear();
});
afterEach(() => resizeTo(390));

async function open(width: number) {
  resizeTo(width);
  const user = userEvent.setup();
  await renderInRouter(
    <RecipeForm initial={draftFromRecipe(recipe)} existing={{ id: ID, slug: "beef" }} units={[]} tags={[]} online storage={memoryStorage()} />
  );
  if (width < 1024) await user.click(screen.getByRole("tab", { name: /^Method/ }));
  return { user, method: within(screen.getByRole("region", { name: "Method" })) };
}

async function saved(user: ReturnType<typeof userEvent.setup>): Promise<ParsedRecipeInput> {
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(updateRecipe).toHaveBeenCalledOnce());
  return updateRecipe.mock.calls[0]![0].data.doc;
}
const actionsOf = (doc: ParsedRecipeInput) => doc.parts[0]!.steps.map((step) => step.actions);

for (const [layout, width] of [
  ["phone", 390],
  ["desktop", 1440],
] as const) {
  test(`on a ${layout}, saved untouched every action is as it was, and none has words beside it`, async () => {
    const { user, method } = await open(width);
    expect(method.getAllByTestId("step-form")).toHaveLength(2);
    expect(method.getByRole("textbox", { name: "Step 3" })).toHaveValue("Slice and serve.");
    const doc = await saved(user);
    expect(JSON.stringify(actionsOf(doc))).toBe(JSON.stringify([sear, rest, null]));
    expect(doc.parts[0]!.steps.map((step) => [step.text, step.summary])).toEqual([
      ["", ""],
      ["", ""],
      ["Slice and serve.", ""],
    ]);
  });

  test(`on a ${layout}, a line and a step in words are edited side by side, with the equipment and keeping`, async () => {
    const { user, method } = await open(width);
    await user.click(method.getByRole("button", { name: "Edit step 1 line 1" }));
    await user.click(await screen.findByRole("radio", { name: "medium" }));
    await user.click(screen.getAllByRole("button", { name: layout === "phone" ? "Done" : "Close" }).at(-1)!);
    await user.type(method.getByRole("textbox", { name: "Step 3" }), " Hot.");
    await user.click(method.getByRole("button", { name: "Add equipment" }));
    await user.type(method.getByRole("textbox", { name: "Equipment item 2" }), "tongs{Enter}");
    // Enter started a third, which is left blank and not saved.
    expect(method.getByRole("textbox", { name: "Equipment item 3" })).toHaveValue("");
    await user.click(method.getByRole("button", { name: "Move equipment item 2 up" }));
    await user.click(method.getByRole("button", { name: "Add keeping" }));
    await user.type(method.getByRole("textbox", { name: "Keeping line 1" }), "Keeps 3 days");
    const doc = await saved(user);
    expect(actionsOf(doc)).toEqual([[{ ...sear[0], heat: "medium" }, sear[1]], rest, null]);
    expect(doc.parts[0]!.steps[2]!.text).toBe("Slice and serve. Hot.");
    expect(doc).toMatchObject({ equipment: ["tongs", "a wok"], keeping: ["Keeps 3 days"] });
  });
}

test("a line left empty is not saved: a toast and the line itself say so", async () => {
  const { user, method } = await open(1440);
  await user.click(method.getAllByRole("button", { name: "Add line" })[1]!);
  await user.click(method.getByRole("button", { name: "Close" }));
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  expect(toast).toHaveBeenCalledWith({ intent: "danger", title: "Not saved yet", children: "Step 2, line 2: say what to do, or remove the line" });
  expect(method.getByRole("alert")).toHaveTextContent("Say what to do, or remove the line");
  expect(updateRecipe).not.toHaveBeenCalled();
});

test("a step is split at a line and merged back, both still in the form", async () => {
  const { user, method } = await open(1440);
  await user.click(method.getByRole("button", { name: "Edit step 1 line 2" }));
  await user.click(method.getByRole("button", { name: "Split step here" }));
  await waitFor(() => expect(method.getByRole("textbox", { name: "Step 2 label" })).toHaveFocus());
  expect(method.getAllByTestId("step-form")).toHaveLength(3);
  await user.click(method.getByRole("button", { name: "Step 1 actions" }));
  expect(screen.queryByRole("menuitem", { name: "Split by paragraph" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("menuitem", { name: "Merge with next" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(actionsOf(await saved(user))).toEqual([sear, rest, null]);
});

test("merging a form with words asks first, one step or all of them, and Cancel keeps both", async () => {
  const { user, method } = await open(1440);
  await user.click(method.getByRole("button", { name: "Step 2 actions" }));
  await user.click(screen.getByRole("menuitem", { name: "Merge with next" }));
  await user.click(within(screen.getByRole("dialog", { name: "Merge as plain text" })).getByRole("button", { name: "Cancel" }));
  expect(method.getAllByTestId("step-form")).toHaveLength(2);
  await user.click(method.getByRole("button", { name: "Merge all" }));
  await user.click(within(screen.getByRole("dialog", { name: "Merge as plain text" })).getByRole("button", { name: "Merge as plain text" }));
  const doc = await saved(user);
  expect(doc.parts[0]!.steps).toMatchObject([
    {
      title: "Sear",
      text: "- Heat the oil over high heat.\n- Sear the beef until browned.\n\n- Rest the beef, 5 minutes.\n\nSlice and serve.",
      summary: "In batches.",
      actions: null,
    },
  ]);
});
