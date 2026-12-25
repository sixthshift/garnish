// The delete confirm that names the recipes a reference row is used by.
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { UsageConfirmDialogContent, usageListLimit, usageNames, usageSummary } from "../../../src/components/ui/UsageConfirmDialog";
import type { RecipeSummary } from "../../../src/domain/recipes/recipe";
import { noFacets } from "../../../src/domain/recipes/recipe";

function summary(name: string): RecipeSummary {
  return {
    id: name,
    slug: name.toLowerCase(),
    name,
    image: null,
    rating: null,
    prepTime: null,
    performTime: null,
    totalTime: null,
    lastMade: null,
    favourite: false,
    facets: noFacets(),
    tags: [],
    ingredientPreview: [],
  };
}

const effect = "they will keep the line as plain text.";

describe("usageSummary", () => {
  test("counts the recipes, singular and plural, and says nothing is affected", () => {
    expect(usageSummary(0, "ingredient", effect)).toBe("No recipes use this ingredient.");
    expect(usageSummary(1, "ingredient", effect)).toBe(`1 recipe uses this ingredient; ${effect}`);
    expect(usageSummary(3, "unit", effect)).toBe(`3 recipes use this unit; ${effect}`);
  });

  test("several rows going are 'these', one is 'this'", () => {
    expect(usageSummary(17, "ingredient", effect, 763)).toBe(`17 recipes use these ingredients; ${effect}`);
    expect(usageSummary(0, "unit", effect, 2)).toBe("No recipes use these units.");
    expect(usageSummary(1, "ingredient", effect, 1)).toBe(`1 recipe uses this ingredient; ${effect}`);
  });
});

describe("usageNames", () => {
  test("names every recipe when the list is short, with nothing left over", () => {
    expect(usageNames([summary("Shortbread"), summary("Pancakes")])).toEqual({ names: ["Shortbread", "Pancakes"], rest: 0 });
    expect(usageNames([])).toEqual({ names: [], rest: 0 });
  });

  test("caps a long list and counts the rest", () => {
    const many = Array.from({ length: usageListLimit + 4 }, (_, index) => summary(`Recipe ${index}`));
    const { names, rest } = usageNames(many);
    expect(names).toHaveLength(usageListLimit);
    expect(rest).toBe(4);
    expect(usageNames(many, 2)).toEqual({ names: ["Recipe 0", "Recipe 1"], rest: usageListLimit + 2 });
  });
});

describe("UsageConfirmDialogContent render", () => {
  const render = (recipes: RecipeSummary[], busy = false) =>
    renderToString(
      <UsageConfirmDialogContent name="butter" itemName="ingredient" effect={effect} recipes={recipes} busy={busy} onCancel={() => {}} onConfirm={() => {}} />
    );

  test("asks the question, counts the recipes and lists them", () => {
    const html = render([summary("Shortbread"), summary("Pancakes")]);
    expect(html).toContain("Delete butter?");
    expect(html).toContain("2 recipes use this ingredient");
    expect(html).toContain("Shortbread");
    expect(html).toContain("Pancakes");
    expect(html).toContain("data-usage-list");
    expect(html).toContain(">Delete<");
    expect(html).toContain(">Cancel<");
  });

  test("deleting several names them and the button repeats the count; one keeps a plain Delete", () => {
    const many = renderToString(
      <UsageConfirmDialogContent
        name="763 ingredients"
        itemName="ingredient"
        count={763}
        effect={effect}
        recipes={[summary("Shortbread")]}
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    );
    expect(many).toContain("Delete 763 ingredients?");
    expect(many).toContain("1 recipe uses these ingredients");
    expect(many).toContain(">Delete 763 ingredients<");
    const one = render([summary("Shortbread")]);
    expect(one).toContain("1 recipe uses this ingredient");
    expect(one).toContain(">Delete<");
  });

  test("an unused row says so and shows no list", () => {
    const html = render([]);
    expect(html).toContain("No recipes use this ingredient.");
    expect(html).not.toContain("data-usage-list");
  });

  test("a long list is capped with an 'and N more' line", () => {
    const html = render(Array.from({ length: usageListLimit + 2 }, (_, index) => summary(`Recipe ${index}`)));
    expect(html).toContain(`${usageListLimit + 2} recipes use this ingredient`);
    expect(html.match(/<li[^>]*>/g)).toHaveLength(usageListLimit);
    expect(html).toContain("and ");
    expect(html).toContain("2");
  });

  test("busy disables the buttons and the danger button counts down", () => {
    const html = render([], true);
    expect(html).toContain("Deleting…");
    expect(html.match(/<button[^>]*disabled/g)?.length).toBeGreaterThanOrEqual(2);
  });
});
