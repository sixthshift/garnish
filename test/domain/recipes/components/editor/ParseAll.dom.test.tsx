// Parse all, pressed: the rows it fills mount afresh, so
// a row that was text only shows its new amount, unit and definition rather than
// keeping its raw-text field.
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { IngredientsEditor } from "../../../../../src/domain/recipes/components/editor/IngredientsEditor";
import { emptyDraft, newIngredient, type RecipeDraft } from "../../../../../src/domain/recipes/draft";
import type { IngredientDefinitionRow, Unit } from "../../../../../src/domain/recipes/reference";
import { LayoutContext } from "../../../../../src/lib/useLayout";
import { renderInRouter } from "../../../../helpers/dom";

const gram: Unit = {
  id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  name: "gram",
  pluralName: "grams",
  abbreviation: "g",
  useAbbreviation: true,
  fraction: false,
  portion: false,
  standardQuantity: null,
  standardUnitId: null,
};
const flour: IngredientDefinitionRow = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "flour",
  pluralName: null,
  aliases: [],
  aisleId: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
};

vi.mock("../../../../../src/api/rpc/ingredientDefinitions", () => ({ listDefinitions: vi.fn(async () => [flour]) }));

function Editor() {
  const base = emptyDraft();
  const [draft, setDraft] = useState<RecipeDraft>({
    ...base,
    parts: [
      {
        ...base.parts[0]!,
        ingredients: [
          { ...newIngredient(), originalText: "200 g flour" },
          { ...newIngredient(), originalText: "a pinch of saffron" },
        ],
      },
    ],
  });
  return (
    <LayoutContext value="desktop">
      <IngredientsEditor draft={draft} pi={0} units={[gram]} onChange={setDraft} />
    </LayoutContext>
  );
}

test("a row Parse all fills shows its ingredient, not the text-only field it had", async () => {
  const user = userEvent.setup();
  await renderInRouter(<Editor />);
  expect(screen.queryByDisplayValue("flour")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Parse all" }));
  const sheet = await screen.findByRole("dialog", { name: "Parse all ingredients" });
  const apply = within(sheet).getByRole("button", { name: "Apply" });
  await vi.waitFor(() => expect(apply).toBeEnabled());
  await user.click(apply);
  // Opened, the row is the parsed line's fields, its definition among them; the unparsed one stays text.
  await user.click(await screen.findByRole("button", { name: "Edit ingredient 1" }));
  expect(await screen.findByDisplayValue("flour")).toBeInTheDocument();
});
