// The one check over a restyle, held to an author's recipe whose rows stand elsewhere now.
import { expect, test } from "vitest";
import { checkHeld, type HeldTo } from "../../../../src/domain/recipes/restyle";
import { formedStep, restyledAction } from "../../../helpers/restyle";

const oil = { food: { name: "oil", pluralName: null }, line: "2 tbsp oil", note: "" };
const garlic = { food: { name: "garlic", pluralName: null }, line: "3 cloves garlic", note: "crushed" };

/** The author had the garlic first; the recipe as it stands has the oil first. */
const heldTo: HeldTo = {
  parts: [{ name: "", ingredients: [garlic, oil], steps: [{ text: "Fry the garlic in the oil for 2 minutes." }] }],
  places: [1, 0],
  lines: [],
};
const fry = formedStep("Fry the garlic", restyledAction("Fry the garlic in the oil", { time: "2 minutes", uses: [{ row: 1 }, { row: 0 }] }));

test("each row, placed or used, is read as the author's own", () => {
  const recipe = { parts: [{ name: "", rows: [1, 0], notes: ["crushed", ""], steps: [fry] }], equipment: [], keeping: [] };
  const check = checkHeld(heldTo, recipe);
  // The rows in the author's order are the author's layout, though the recipe has them the other way round.
  expect(check).toMatchObject({ ok: true, rebuilt: false, issues: [] });
  expect(recipe.parts[0]!.rows).toEqual([1, 0]);
});

test("what the recipe's keeping carries counts, and what is lost is found", () => {
  const cold = formedStep("Fry the garlic", restyledAction("Fry the garlic in the oil"));
  const parts = [{ name: "", rows: [1, 0], notes: ["crushed", ""], steps: [cold] }];
  expect(checkHeld(heldTo, { parts, equipment: [], keeping: [] }).missingFacts).toEqual(["2 minutes"]);
  expect(checkHeld(heldTo, { parts, equipment: [], keeping: ["Best within 2 minutes."] }).missingFacts).toEqual([]);
});
