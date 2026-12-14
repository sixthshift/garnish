// How a day of the week reads on its tile in Settings › Planner (decisions.md row 265).
import { expect, test } from "vitest";
import { dayChip } from "../../../../../../src/app/features/settings/components/planner/labels";

test("a day's tile: the kind of night, then what it asks, a line each; a night off with what it writes", () => {
  expect(dayChip({ plan: true, text: "", leftovers: false, week: "weeknight", facets: [], maxMinutes: 45 })).toEqual({
    kind: "Weeknight",
    details: ["Under 45 min"],
  });
  expect(
    dayChip({ plan: true, text: "", leftovers: false, week: "any", facets: [{ layer: "mainIngredient", values: ["fish", "seafood"] }], maxMinutes: null })
  ).toEqual({
    kind: "Any night",
    details: ["Fish or Seafood"],
  });
  expect(dayChip({ plan: false, text: "Leftovers", leftovers: true, week: "weeknight", facets: [], maxMinutes: 45 })).toEqual({
    kind: "Night off",
    details: ["Leftovers"],
  });
  expect(dayChip({ plan: false, text: "", leftovers: false, week: "weekend", facets: [], maxMinutes: null })).toEqual({ kind: "Night off", details: [] });
  // A leftovers night with nothing to write still says what it is (row 270).
  expect(dayChip({ plan: false, text: "", leftovers: true, week: "weekend", facets: [], maxMinutes: null })).toEqual({
    kind: "Night off",
    details: ["Leftovers"],
  });
});
