// Quick edit of a step in the form: the menu opens its lines rather than a
// text box, in place in the sheet, and Save sends its actions with no words.
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { QuickEditProvider } from "../../../../../src/domain/recipes/components/recipe/QuickEditContext";
import { StepCard } from "../../../../../src/domain/recipes/components/recipe/StepCard";
import { emptyDraft, newStep, previewRecipe, withSteps } from "../../../../../src/domain/recipes/draft";
import { renderInRouter } from "../../../../helpers/dom";
import { action } from "../../../../helpers/form";
import { resizeTo } from "../../../../helpers/layout";

const updateRecipe = vi.hoisted(() => vi.fn());
vi.mock("../../../../../src/api/rpc/recipes", async (original) => ({ ...(await original<object>()), updateRecipe }));

const actions = [action({ say: "Sear the beef", heat: "high" }), action({ say: "Rest", time: "5 minutes", notes: [{ kind: "tip", text: "Longer is fine" }] })];
const recipe = {
  ...previewRecipe(withSteps({ ...emptyDraft(), name: "Beef" }, 0, [{ ...newStep(), title: "Beef", actions }, newStep("Serve.")])),
  id: "11111111-1111-4111-8111-111111111111",
};
const part = recipe.parts[0]!;

beforeEach(() => updateRecipe.mockReset().mockResolvedValue({}));
afterEach(() => resizeTo(390));

async function openStep(width: number) {
  resizeTo(width);
  const user = userEvent.setup();
  await renderInRouter(
    <QuickEditProvider recipe={recipe}>
      <ul>
        <StepCard recipeId={recipe.id} step={part.steps[0]!} position={1} partId={part.id} />
      </ul>
    </QuickEditProvider>
  );
  await user.click(screen.getByRole("button", { name: "Step actions" }));
  await user.click(screen.getByRole("menuitem", { name: "Edit step" }));
  return { user, sheet: within(await screen.findByRole("dialog", { name: "Edit step" })) };
}
const sent = () => updateRecipe.mock.calls[0]![0].data.doc.parts[0].steps;

test.each([
  ["phone", 390],
  ["desktop", 1440],
])("on a %s, one line is edited in the sheet and saved as actions, the other step as it was", async (_layout, width) => {
  const { user, sheet } = await openStep(width);
  await user.click(sheet.getByRole("button", { name: "Edit step line 1" }));
  await user.click(sheet.getByRole("radio", { name: "medium" }));
  expect(screen.getAllByRole("dialog")).toHaveLength(1);
  await user.click(sheet.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(updateRecipe).toHaveBeenCalledOnce());
  expect(sent()[0]).toMatchObject({ title: "Beef", text: "", summary: "", actions: [{ ...actions[0], heat: "medium" }, actions[1]] });
  expect(sent()[1]).toMatchObject({ text: "Serve.", actions: null });
});

test("a line left empty is refused, and named in the sheet", async () => {
  const { user, sheet } = await openStep(390);
  await user.click(sheet.getByRole("button", { name: "Add line" }));
  await user.click(sheet.getByRole("button", { name: "Save" }));
  expect(await sheet.findByText("Step 1, line 3: say what to do, or remove the line")).toBeInTheDocument();
  expect(updateRecipe).not.toHaveBeenCalled();
});

test("turned into plain text, the sheet has the text and supporting line it always had, and saves them", async () => {
  const { user, sheet } = await openStep(390);
  await user.click(sheet.getByRole("button", { name: "Edit as plain text" }));
  await user.click(within(sheet.getByTestId("plain-text-confirm")).getByRole("button", { name: "Edit as plain text" }));
  expect(sheet.getByRole("textbox", { name: "Supporting line" })).toHaveValue("Longer is fine.");
  await user.type(sheet.getByRole("textbox", { name: "Step" }), " Serve.");
  await user.click(sheet.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(updateRecipe).toHaveBeenCalledOnce());
  expect(sent()[0]).toMatchObject({
    title: "Beef",
    text: "- Sear the beef over high heat.\n- Rest, 5 minutes. Serve.",
    summary: "Longer is fine.",
    actions: null,
  });
});
