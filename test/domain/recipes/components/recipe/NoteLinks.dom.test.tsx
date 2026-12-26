// A note's number, on the ingredient and the step that point at it: pressed, it opens the note there, in a sheet on a phone
// and beside the number on a desktop, and does not tick the line it is on. In the editor a line is pointed at notes from a list.
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, expect, test } from "vitest";
import { ActionFields } from "../../../../../src/domain/recipes/components/form/ActionFields";
import { PartIngredients } from "../../../../../src/domain/recipes/components/recipe/IngredientList";
import { RecipeNotesProvider } from "../../../../../src/domain/recipes/components/recipe/NoteLinks";
import { PartSteps } from "../../../../../src/domain/recipes/components/recipe/PartSteps";
import { emptyDraft, newStep, previewRecipe, withSteps } from "../../../../../src/domain/recipes/draft";
import type { Recipe } from "../../../../../src/domain/recipes/recipe";
import { renderInRouter } from "../../../../helpers/dom";
import { action } from "../../../../helpers/form";
import { resizeTo } from "../../../../helpers/layout";

afterEach(() => resizeTo(390));

const [CORN, SERVE, OIL] = ["11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222", "33333333-3333-4333-8333-333333333333"] as const;
const notes = [
  { id: SERVE, title: "Serving", text: "Good with a salad." },
  { id: CORN, title: "Choosing the corn", text: "Not creamed corn." },
  { id: OIL, title: "", text: "Peanut oil gives the crispest edge of any that we have tried." },
];
const actions = [action({ say: "Drain the corn", noteIds: [CORN] }), action({ say: "Heat the oil", noteIds: [OIL, CORN] })];
const draft = withSteps({ ...emptyDraft(), name: "Fritters", notes }, 0, [{ ...newStep(), title: "Fry", actions }]);
const base = previewRecipe(draft);
const line = { quantity: null, quantityMax: null, unit: null, definition: null, note: "", fixed: false, alternatives: [] };
const recipe: Recipe = {
  ...base,
  parts: [
    {
      ...base.parts[0]!,
      ingredients: [
        { ...line, id: "corn", originalText: "1 can corn", noteIds: [CORN] },
        { ...line, id: "salt", originalText: "salt" },
      ],
    },
  ],
};

const draw = () =>
  renderInRouter(
    <RecipeNotesProvider recipe={recipe}>
      <PartIngredients part={recipe.parts[0]!} recipeId="recipe" />
      <PartSteps part={recipe.parts[0]!} recipeId="recipe" ingredients={recipe.parts[0]!.ingredients} />
    </RecipeNotesProvider>
  );

test.each([
  ["phone", 390],
  ["desktop", 1440],
])("on a %s, an ingredient's number opens its note there and leaves the line unticked", async (_layout, width) => {
  resizeTo(width);
  const user = userEvent.setup();
  await draw();
  const [corn, salt] = screen.getAllByTestId("ingredient-row");
  expect(within(salt!).queryByTestId("note-links")).toBeNull();
  await user.click(within(corn!).getByRole("button", { name: "Note 1: Choosing the corn" }));
  expect(within(await screen.findByRole("dialog", { name: "Choosing the corn" })).getByText("Not creamed corn.")).toBeInTheDocument();
  expect(corn).not.toHaveAttribute("data-ticked");
});

test("a step's lines end in the numbers they point at, and each note once is a button under them", async () => {
  const user = userEvent.setup();
  await draw();
  const step = screen.getByTestId("step-card");
  expect(within(step).getByTestId("step-toggle")).toHaveTextContent("Drain the corn. (note 1)1");
  expect(within(step).getByTestId("step-toggle").querySelector("button")).toBeNull();
  expect(
    within(step)
      .getAllByRole("button", { name: /^Note / })
      .map((button) => button.getAttribute("aria-label"))
  ).toEqual(["Note 1: Choosing the corn", "Note 2: Peanut oil gives the crispest edge of an…"]);
  await user.click(within(step).getByRole("button", { name: /^Note 2/ }));
  expect(await screen.findByRole("dialog", { name: "Note 2" })).toBeInTheDocument();
  expect(step).not.toHaveAttribute("data-ticked");
});

test("a line of a step is pointed at a note from the list of them, and away from it again", async () => {
  const user = userEvent.setup();
  let latest = actions;
  function Editor() {
    const [now, setNow] = useState(actions);
    latest = now;
    return (
      <RecipeNotesProvider recipe={recipe}>
        <ActionFields actions={now} at={0} onChange={setNow} />
      </RecipeNotesProvider>
    );
  }
  await renderInRouter(<Editor />);
  const picker = within(screen.getByRole("group", { name: "Points to a note" }));
  expect(picker.getByRole("checkbox", { name: "Choosing the corn" })).toBeChecked();
  await user.click(picker.getByRole("checkbox", { name: "Serving" }));
  expect(latest[0]!.noteIds).toEqual([CORN, SERVE]);
  await user.click(picker.getByRole("checkbox", { name: "Serving" }));
  await user.click(picker.getByRole("checkbox", { name: "Choosing the corn" }));
  expect(latest[0]!.noteIds).toBeUndefined();
});
