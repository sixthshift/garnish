// The merge confirm settings' Definitions, Tags and Units share: which rows can be a
// target, and the dialog content MergeDialogContent renders.
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { MergeDialogContent } from "../../../../../src/app/features/settings/components/MergeDialog";
import type { IngredientDefinition } from "../../../../../src/db/models/ingredientDefinition/repo";
import { mergeTargets } from "../../../../../src/lib/lists";

function definition(id: string, name: string): IngredientDefinition {
  return { id, name, pluralName: null, aliases: [], aisleId: null, recipeId: null, checkIn: null, lastGotAt: null, image: null, conversions: [] };
}

const butter = definition("f1", "Butter");
const unsalted = definition("f2", "Unsalted butter");
const salt = definition("f3", "Salt");

describe("mergeTargets", () => {
  test("every ingredient but the source, in the given order", () => {
    expect(mergeTargets([butter, unsalted, salt], unsalted.id)).toEqual([butter, salt]);
  });

  test("empty when the source is the only ingredient", () => {
    expect(mergeTargets([butter], butter.id)).toEqual([]);
  });

  test("an id that matches nothing changes nothing", () => {
    expect(mergeTargets([butter, salt], "missing")).toEqual([butter, salt]);
  });
});

describe("MergeDialogContent render", () => {
  test("asks which ingredient survives and lists the other ingredients as targets", () => {
    const html = renderToString(<MergeDialogContent noun="ingredient" source={unsalted} targets={[butter, salt]} onCancel={() => {}} onConfirm={() => {}} />);
    expect(html).toContain("Merge Unsalted butter?");
    expect(html).toContain("Unsalted butter will be deleted");
    expect(html).toContain(">Merge<");
    expect(html).toContain(">Cancel<");
  });

  test("no other ingredient to merge into says so instead of offering a picker", () => {
    const html = renderToString(<MergeDialogContent noun="ingredient" source={butter} targets={[]} onCancel={() => {}} onConfirm={() => {}} />);
    expect(html).toContain("There is no other ingredient to merge into.");
    expect(html).toContain(
      "Every recipe and shopping line using it will point at the ingredient you pick below instead, and its name will read as that ingredient from now on."
    );
    expect(html.match(/<button[^>]*disabled/g)?.length).toBeGreaterThanOrEqual(1);
  });

  test("busy disables the buttons and reads Merging…", () => {
    const html = renderToString(<MergeDialogContent noun="ingredient" source={unsalted} targets={[butter]} busy onCancel={() => {}} onConfirm={() => {}} />);
    expect(html).toContain("Merging…");
    expect(html.match(/<button[^>]*disabled/g)?.length).toBeGreaterThanOrEqual(2);
  });
});

test("each kind says what happens to what pointed at it", () => {
  const tag = renderToString(<MergeDialogContent noun="tag" source={butter} targets={[]} onCancel={() => {}} onConfirm={() => {}} />);
  expect(tag).toContain("Every recipe carrying it will carry the tag you pick below instead.");
  expect(tag).toContain("There is no other tag to merge into.");
  const unit = renderToString(<MergeDialogContent noun="unit" source={butter} targets={[]} onCancel={() => {}} onConfirm={() => {}} />);
  expect(unit).toContain(
    "Every ingredient, recipe yield and shopping line using it will point at the unit you pick below instead, and its conversions and pack sizes move with it."
  );
});
