// A recipe whose method is a form, drawn on the page: the wait to start ahead
// of and the equipment above the steps, a warning as its own line, Keeping
// after the last step, in both layouts, read and cooked from, and in the
// editor's preview. A recipe with none of it has none of it drawn.
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { startCooking } from "../../../../src/api/rpc/cooking";
import { createRecipe } from "../../../../src/api/rpc/recipes";
import { DraftPreview } from "../../../../src/domain/recipes/components/editor/DraftPreview";
import { draftFromRecipe } from "../../../../src/domain/recipes/draft";
import type { RecipeInput } from "../../../../src/domain/recipes/recipe";
import { styleInBackground } from "../../../../src/server/ai/houseStyle";
import { fakeAi } from "../../../helpers/ai";
import { elementHtml, renderRoute } from "../../../helpers/routes";
import { callServerFn, useTempDataDir } from "../../../helpers/server";

const local = vi.hoisted(() => async (importOriginal: () => Promise<Record<string, unknown>>) => {
  const { runLocally } = await import("../../../helpers/server");
  return runLocally(await importOriginal());
});
vi.mock("../../../../src/api/rpc/timeline", local);
vi.mock("../../../../src/api/rpc/units", local);
vi.mock("../../../../src/api/rpc/recipes", local);
vi.mock("../../../../src/api/rpc/cooking", local);
vi.mock("../../../../src/api/rpc/ai", local);

useTempDataDir();
afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

/** A loaf in two parts: the first step a form, the second in words, the third a form with a warning. */
const LOAF: RecipeInput = {
  name: "Loaf",
  recipeServings: 4,
  equipment: ["a Dutch oven", "baking paper"],
  keeping: ["Makes 1 loaf.", "Keeps 3 days in a tin."],
  notes: [{ title: "Flour", text: "Any strong flour." }],
  parts: [
    {
      name: "Dough",
      steps: [
        { title: "Prove", actions: [{ say: "Leave the dough on the bench", time: "12 to 18 hours", wait: "hands-off" }] },
        { title: "Shape", text: "Shape it gently." },
      ],
    },
    {
      name: "Baking",
      steps: [
        {
          title: "Bake",
          actions: [
            {
              say: "Bake the loaf",
              time: "30 minutes",
              wait: "hands-off",
              notes: [
                { kind: "warning", text: "The pot is very hot." },
                { kind: "tip", text: "Every peek adds 20 minutes." },
              ],
            },
            { say: "Cool the loaf" },
          ],
        },
      ],
    },
  ],
};

const count = (html: string, needle: string) => html.split(needle).length - 1;

/** Each of `needles` is in `html`, one after another. */
function expectInOrder(html: string, needles: string[]) {
  const at = needles.map((needle) => html.indexOf(needle));
  expect(at, needles.join(" | ")).not.toContain(-1);
  expect(at).toEqual([...at].sort((a, b) => a - b));
}

const METHOD = [
  "Start ahead: leave the dough on the bench, 12–18 hours.",
  "You&#x27;ll need:",
  ">Dough<",
  "Shape it gently.",
  "The pot is very hot.",
  "Every peek adds 20 minutes.",
  "Cool the loaf.",
  'data-testid="keeping"',
];

describe.each(["mobile", "desktop"] as const)("on a %s", (layout) => {
  test("the banner and the equipment lead the method, once, and Keeping ends it before the notes", async () => {
    await callServerFn(createRecipe, LOAF);
    const html = await renderRoute("/recipes/loaf", layout);
    const method = elementHtml(html, "method-column");
    expectInOrder(method, [...METHOD, 'data-testid="made-this-row"']);
    expect(count(html, "Start ahead:")).toBe(1);
    expect(elementHtml(html, "equipment")).toContain("a Dutch oven, baking paper");
    expect(count(method, 'data-line="warning"')).toBe(1);
    expect(count(method, "Every peek adds 20 minutes.")).toBe(1);
    const keeping = elementHtml(html, "keeping");
    expect(keeping).toMatch(/<h2[^>]*>Keeping<\/h2>/);
    expect(keeping).toContain("<li>Makes 1 loaf.</li><li>Keeps 3 days in a tin.</li>");
    expect(html.indexOf('data-testid="keeping"')).toBeLessThan(html.indexOf('data-testid="recipe-notes"'));
  });

  test("cooked from, it says the same", async () => {
    const recipe = await callServerFn(createRecipe, LOAF);
    await callServerFn(startCooking, { recipeId: recipe.id, servings: null, choices: null });
    const html = await renderRoute("/recipes/loaf?cooking=true", layout);
    expectInOrder(elementHtml(html, "method-column"), METHOD);
    expect(html.indexOf('data-testid="keeping"')).toBeLessThan(html.indexOf('data-testid="recipe-notes"'));
  });

  test("a recipe with no form, equipment or keeping has none of it: its method is its parts", async () => {
    const plain = { ...LOAF, equipment: [], keeping: [], parts: [{ name: "Dough", steps: [{ text: "Leave it 12 to 18 hours." }] }] };
    const recipe = await callServerFn(createRecipe, plain);
    await callServerFn(startCooking, { recipeId: recipe.id, servings: null, choices: null });
    for (const path of ["/recipes/loaf", "/recipes/loaf?cooking=true"]) {
      const html = await renderRoute(path, layout);
      for (const id of ["method-lead", "start-ahead", "equipment", "step-lines", "keeping"]) expect(html, id).not.toContain(`data-testid="${id}"`);
      // The first part opens the method, and nothing follows its last step but what did before.
      expect(elementHtml(html, "method-column")).toMatch(/^(?:<div[^>]*>)+<section class="flex flex-col gap-3" aria-label="Dough">/);
      expect(elementHtml(html, "method-column")).toMatch(
        /<\/ol><\/section>(?:<div[^>]*data-testid="made-this-row"|<section[^>]*data-testid="recipe-notes"|<\/div>)/
      );
    }
  });
});

test("equipment alone draws its line and no banner, and a 30 minute wait is no banner", async () => {
  await callServerFn(createRecipe, { ...LOAF, parts: [LOAF.parts[1]!] });
  const html = await renderRoute("/recipes/loaf");
  expect(html).not.toContain('data-testid="start-ahead"');
  expect(html).toContain('data-testid="equipment"');
});

test("the editor's preview shows the same: the lead, the warning's line, the tip under its own and Keeping", async () => {
  const recipe = await callServerFn(createRecipe, LOAF);
  const html = renderToString(<DraftPreview draft={draftFromRecipe(recipe)} image={null} />);
  expectInOrder(html, METHOD);
  expect(html).toContain('data-line="warning"');
  expect(count(html, "Every peek adds 20 minutes.")).toBe(1);
  expect(elementHtml(html, "keeping")).toMatch(/<h3[^>]*>Keeping<\/h3>/);
});

test("a recipe an assistant's import is still being read into says so on both layouts, and not under a cook", async () => {
  const recipe = await callServerFn(createRecipe, { ...LOAF, name: "Loaf being read" });
  const path = `/recipes/${recipe.slug}`;
  expect(await renderRoute(path)).not.toContain("Still being read");
  let finish: (value: { styled: false; reason: string }) => void = () => {};
  const done = new Promise<{ styled: false; reason: string }>((resolve) => {
    finish = resolve;
  });
  styleInBackground(
    recipe.id,
    fakeAi(async () => ""),
    { read: () => done }
  );
  expect(await renderRoute(path)).toContain("Still being read");
  expect(await renderRoute(`${path}?cooking=true`)).not.toContain("Still being read");
  finish({ styled: false, reason: "The rewrite lost" });
});
