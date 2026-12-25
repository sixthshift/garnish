// StepCard (M29.1): one step of the recipe page, cooked from or read.
// What is checked here is what the card promises — the linked ingredients as
// real `IngredientRow`s on the shared session ticks, the step's text through
// the safe subset, a footer of timer chips deduplicated by length, the tick
// that dims and collapses it, and the two type scales.
import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { QuickEditProvider } from "../../../../../src/domain/recipes/components/recipe/QuickEditContext";
import { linkedIngredients, StepCard, stepDurations } from "../../../../../src/domain/recipes/components/recipe/StepCard";
import { withAdjustments } from "../../../../../src/domain/recipes/cooking";
import { printStep } from "../../../../../src/domain/recipes/form";
import type { Ingredient, Recipe, Step } from "../../../../../src/domain/recipes/recipe";
import { noFacets } from "../../../../../src/domain/recipes/recipe";
import type { IngredientDefinition } from "../../../../../src/domain/recipes/reference";
import type { StorageLike } from "../../../../../src/lib/storage";
import { setIngredientTicked, setStepTicked } from "../../../../../src/lib/ticks";
import { memoryStorage as fakeStorage } from "../../../../helpers/storage";
import { action } from "../../form/fixtures";

const RECIPE_ID = "11111111-1111-4111-8111-111111111111";
const STEP_ID = "33333333-3333-4333-8333-333333333333";

let seq = 0;
const uuid = () => `55555555-5555-4555-8555-${String(seq++).padStart(12, "0")}`;

const definition = (name: string, pluralName: string | null = null): IngredientDefinition => ({
  id: uuid(),
  name,
  pluralName,
  aliases: [],
  aisle: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
});

const ingredient = (quantity: number | null, f: IngredientDefinition): Ingredient => ({
  id: uuid(),
  quantity,
  quantityMax: null,
  unit: null,
  definition: f,
  note: "",
  originalText: "",
  fixed: false,
  alternatives: [],
});

const step = (text: string, ingredientIds: string[] = [], id = STEP_ID): Step => ({
  id,
  text,
  title: "",
  summary: "",
  ingredientIds,
  image: null,
  actions: null,
});

/** An in-memory sessionStorage, so the tick hooks read what a test seeds. */
function withStorage(storage: StorageLike) {
  (globalThis as { window?: unknown }).window = { sessionStorage: storage };
}

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

describe("linkedIngredients", () => {
  const eggs = ingredient(2, definition("egg", "eggs"));
  const flour = ingredient(200, definition("flour"));

  test("resolves the ids in link order, not list order", () => {
    expect(linkedIngredients(step("Mix", [flour.id, eggs.id]), [eggs, flour]).map((row) => row.id)).toEqual([flour.id, eggs.id]);
  });

  test("a step with no links, and an id with no row, resolve to nothing", () => {
    expect(linkedIngredients(step("Mix"), [eggs, flour])).toEqual([]);
    expect(linkedIngredients(step("Mix", ["99999999-9999-4999-8999-999999999999"]), [eggs])).toEqual([]);
  });
});

describe("stepDurations", () => {
  test("one entry per duration, deduplicated by length", () => {
    expect(stepDurations("Simmer 20 minutes, rest 20 minutes, then 5 min.").map((d) => d.seconds)).toEqual([1200, 300]);
  });

  test("text naming no duration has none", () => {
    expect(stepDurations("Crack 2 eggs into the bowl")).toEqual([]);
  });
});

describe("StepCard", () => {
  const eggs = ingredient(2, definition("egg", "eggs"));
  const flour = ingredient(200, definition("flour"));
  const part = [eggs, flour];

  test("a card with two linked ingredients renders them as rows, above the text at every width", () => {
    withStorage(fakeStorage());
    const html = renderToString(
      <StepCard recipeId={RECIPE_ID} step={step("Beat the **eggs** into the flour", [eggs.id, flour.id])} position={1} ingredients={part} />
    );
    expect(html).toContain('data-testid="step-card"');
    // The design system's card surface, borrowed from `cardVariants` rather
    // than restated: a step is an `<li>`, so it cannot be a `Card`, but it is
    // the same surface as every other card on the page — tone and shadow
    // together, which is what lifts it off the base background.
    const card = html.slice(0, html.indexOf(">"));
    expect(card).toContain("card");
    expect(card).toContain("bg-(--card-bg)");
    expect(card).toContain("rounded-xl p-4");
    expect(html).toContain('aria-label="Ingredients for this step"');
    expect((html.match(/data-testid="ingredient-row"/g) ?? []).length).toBe(2);
    expect(html).toContain("2 eggs");
    expect(html).toContain("200 flour");
    // Critique #13: no gutter beside the text on the page, so every step's
    // text starts at one x whether it links rows or not.
    expect(html).not.toContain("desktop:grid");
    expect(html.indexOf('data-testid="step-ingredients"')).toBeLessThan(html.indexOf('data-testid="step-toggle"'));
    expect(html).toMatch(/<strong[^>]*>eggs<\/strong>/);
    expect(html).toContain("Step 1. ");
  });

  test("a card linking nothing has no list and no grid", () => {
    withStorage(fakeStorage());
    const html = renderToString(<StepCard recipeId={RECIPE_ID} step={step("Rest it")} position={2} ingredients={part} />);
    expect(html).not.toContain('data-testid="step-ingredients"');
    expect(html).not.toContain("desktop:grid");
    expect(html).toContain("Step 2. ");
  });

  test("the step number is neutral: brand is the primary action's alone (critique #8)", () => {
    withStorage(fakeStorage());
    const html = renderToString(<StepCard recipeId={RECIPE_ID} step={step("Rest it")} position={2} ingredients={part} />);
    const bubble = html.match(/<span class="([^"]*rounded-full[^"]*)" aria-hidden="true">2<\/span>/)?.[1] ?? "";
    expect(bubble).toContain("bg-bg-subtle-pressed");
    expect(bubble).not.toContain("brand");
  });

  test("a linked row reads its tick from the shared store", () => {
    const storage = fakeStorage();
    setIngredientTicked(storage, RECIPE_ID, eggs.id, true);
    withStorage(storage);

    const html = renderToString(<StepCard recipeId={RECIPE_ID} step={step("Beat the eggs", [eggs.id])} position={1} ingredients={part} />);
    expect(html).toMatch(/data-testid="ingredient-row"[^>]*data-ticked="true"/);
  });

  test("the same row linked from two steps shows on both cards", () => {
    withStorage(fakeStorage());
    const html = renderToString(
      <ol>
        <StepCard recipeId={RECIPE_ID} step={step("Melt the butter", [flour.id])} position={1} ingredients={part} />
        <StepCard recipeId={RECIPE_ID} step={step("And the rest", [flour.id], "44444444-4444-4444-8444-444444444444")} position={2} ingredients={part} />
      </ol>
    );
    expect((html.match(/data-testid="ingredient-row"/g) ?? []).length).toBe(2);
  });

  test("an unticked step is neither dimmed nor collapsed", () => {
    withStorage(fakeStorage());
    const html = renderToString(<StepCard recipeId={RECIPE_ID} step={step("Mix")} position={1} />);
    expect(html).not.toContain('data-ticked="true"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).not.toContain("line-clamp-1");
    expect(html).not.toContain("opacity-60");
  });

  test("tapping the text still ticks the step: it dims and collapses", () => {
    const storage = fakeStorage();
    setStepTicked(storage, RECIPE_ID, STEP_ID, true);
    withStorage(storage);

    const html = renderToString(<StepCard recipeId={RECIPE_ID} step={step("Mix", [eggs.id])} position={1} ingredients={part} />);
    expect(html).toContain('data-testid="step-toggle"');
    expect(html).toContain('data-ticked="true"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("opacity-60");
    expect(html).toContain("line-clamp-1");
    expect(html).toContain("Step 1. Done. ");
    // A collapsed card is one line: its rows go with the text.
    expect(html).not.toContain('data-testid="step-ingredients"');
  });

  test("ticks are per recipe", () => {
    const storage = fakeStorage();
    setStepTicked(storage, "99999999-9999-4999-8999-999999999999", STEP_ID, true);
    withStorage(storage);

    expect(renderToString(<StepCard recipeId={RECIPE_ID} step={step("Mix")} position={1} />)).not.toContain('data-ticked="true"');
  });

  test("a duration in the text becomes a chip in the footer, not in the prose", () => {
    withStorage(fakeStorage());
    const html = renderToString(<StepCard recipeId={RECIPE_ID} step={step("Rest for 20 minutes.")} position={1} />);
    expect(html).toContain('data-testid="step-timers"');
    expect(html).toContain('data-testid="timer-chip"');
    expect(html).toContain('data-seconds="1200"');
    // The text is untouched: the chip sits after the markdown, not inside it.
    expect(html).toMatch(/whitespace-pre-line">Rest for 20 minutes\.<\/p>/);
  });

  test("two mentions of the same length get one chip; a step naming none gets no footer", () => {
    withStorage(fakeStorage());
    const twice = renderToString(<StepCard recipeId={RECIPE_ID} step={step("Simmer 20 minutes, then rest 20 minutes.")} position={1} />);
    expect((twice.match(/data-testid="timer-chip"/g) ?? []).length).toBe(1);

    const none = renderToString(<StepCard recipeId={RECIPE_ID} step={step("Beat the eggs.")} position={1} />);
    expect(none).not.toContain('data-testid="timer-chip"');
    expect(none).not.toContain('data-testid="step-timers"');
  });

  // M35.1: a step's photo, above its text.
  test("a step with a photo shows it above the text", () => {
    withStorage(fakeStorage());
    const photographed = { ...step("Knead until smooth.", [flour.id]), image: "33333333-3333-4333-8333-333333333333.jpg" };
    const props = { recipeId: RECIPE_ID, step: photographed, position: 3, ingredients: part };
    const page = renderToString(<StepCard {...props} />);

    for (const html of [page]) {
      expect(html).toContain('data-testid="step-image"');
      expect(html).toContain('src="/api/images/steps/33333333-3333-4333-8333-333333333333.jpg"');
      expect(html).toContain('alt="Step 3"');
      // Above the text, not beside it or below it.
      expect(html.indexOf('data-testid="step-image"')).toBeLessThan(html.indexOf('data-testid="step-toggle"'));
    }
    expect(page).toContain("max-h-48");
  });

  test("a step with no photo renders no image, and a ticked one puts its photo away with the rest of the detail", () => {
    withStorage(fakeStorage());
    expect(renderToString(<StepCard recipeId={RECIPE_ID} step={step("Knead it.")} position={1} />)).not.toContain('data-testid="step-image"');

    const storage = fakeStorage();
    setStepTicked(storage, RECIPE_ID, STEP_ID, true);
    withStorage(storage);
    const ticked = renderToString(<StepCard recipeId={RECIPE_ID} step={{ ...step("Knead it."), image: "a.jpg" }} position={1} />);
    expect(ticked).toContain('data-ticked="true"');
    expect(ticked).not.toContain('data-testid="step-image"');
  });
});

// M29.4: the long-press pencil is gone. Inside a QuickEditProvider the card
// gets a quiet "…" menu in its corner instead, one item, "Edit step" —
// checked here rather than in QuickEdit.test.tsx since it is StepCard that
// wires the trigger on.
describe("StepCard's quick-edit menu (M29.4)", () => {
  const PART_ID = "66666666-6666-4666-8666-666666666666";

  const recipe: Recipe = {
    id: "77777777-7777-4777-8777-777777777777",
    slug: "test-recipe",
    name: "Test recipe",
    description: "",
    image: null,
    rating: null,
    lastMade: null,
    favourite: false,
    facets: noFacets(),
    equipment: [],
    keeping: [],
    recipeServings: 4,
    recipeYieldQuantity: 0,
    yieldUnit: null,
    recipeYield: "",
    prepTime: null,
    performTime: null,
    sourceUrl: null,
    notes: [],
    tags: [],
    parts: [{ id: PART_ID, name: "", ingredients: [], steps: [step("Mix")] }],
    restyledAt: null,
    createdAt: "2026-03-04T02:30:00.000Z",
    updatedAt: "2026-03-04T02:30:00.000Z",
  };

  async function renderInProvider(): Promise<string> {
    const rootRoute = createRootRoute({
      component: () => (
        <QuickEditProvider recipe={recipe}>
          <StepCard recipeId={RECIPE_ID} step={step("Mix")} position={1} partId={PART_ID} />
        </QuickEditProvider>
      ),
    });
    const router = createRouter({ routeTree: rootRoute, history: createMemoryHistory({ initialEntries: ["/"] }) });
    await router.load();
    return renderToString(<RouterProvider router={router} />);
  }

  test("carries a 'Step actions' menu trigger, not a pencil, marked hidden from print", async () => {
    withStorage(fakeStorage());
    const html = await renderInProvider();
    expect(html).toContain('data-testid="menu-trigger"');
    expect(html).toContain('aria-label="Step actions"');
    expect(html).toContain('data-print="hide"');
    expect(html).not.toContain('data-testid="quick-edit-trigger"');
  });

  test("closed by default: the Edit step item and the sheet are not in the markup", async () => {
    withStorage(fakeStorage());
    const html = await renderInProvider();
    expect(html).not.toContain('role="menu"');
    expect(html).not.toContain(">Edit step<");
  });
});

describe("the label and the supporting line", () => {
  const titled = (title: string, summary: string): Step => ({
    id: STEP_ID,
    title,
    text: "Heat 1 tbsp of the olive oil and sear the beef.",
    summary,
    ingredientIds: [],
    image: null,
    actions: null,
  });

  test("a step with a label reads it before its text", () => {
    const html = renderToString(<StepCard recipeId={RECIPE_ID} step={titled("Sear beef", "")} position={1} />);
    expect(html).toContain("Sear beef");
    expect(html).toMatch(/Sear beef[\s\S]*Heat 1 tbsp/);
  });

  test("a step without one renders no label", () => {
    const html = renderToString(<StepCard recipeId={RECIPE_ID} step={titled("", "")} position={1} />);
    expect(html).not.toContain('data-testid="step-title"');
  });

  test("the supporting line renders quieter, after the text", () => {
    const html = renderToString(<StepCard recipeId={RECIPE_ID} step={titled("", "Well marbled meat will cook faster.")} position={1} />);
    expect(html).toContain("Well marbled meat will cook faster.");
    expect(html).toMatch(/Heat 1 tbsp[\s\S]*Well marbled meat/);
    expect(html).toContain("text-fg-subtle");
  });

  test("whitespace is not a label", () => {
    expect(renderToString(<StepCard recipeId={RECIPE_ID} step={titled("   ", "  ")} position={1} />)).not.toContain('data-testid="step-title"');
  });
});

describe("a step with a form", () => {
  const actions = [
    action({ say: "Boil the syrup", until: "it colours", time: "6 to 8 minutes", notes: [{ kind: "warning", text: "Do not stir." }] }),
    action({ say: "Rest the **caramel**", time: "10 minutes", wait: "hands-off", notes: [{ kind: "tip", text: "It thickens as it cools." }] }),
  ];
  const formed: Step = { ...step(""), title: "Make the caramel", actions, ...printStep(actions) };
  const render = (s: Step) => renderToString(<StepCard recipeId={RECIPE_ID} step={s} position={1} />);

  test("draws a line an action, and a warning in the warning treatment with a mark and a word, not colour alone", () => {
    withStorage(fakeStorage());
    const html = render(formed);
    expect(html.match(/data-line="action"/g)).toHaveLength(2);
    const warnings = [...html.matchAll(/<li class="([^"]*)" data-line="warning">(.*?)<\/li>/g)];
    expect(warnings).toHaveLength(1);
    expect(warnings[0]![1]).toContain("text-fg-warning");
    expect(warnings[0]![2]).toMatch(/<svg.*Warning: .*Do not stir\./);
    expect(html).toMatch(/<strong[^>]*>caramel<\/strong>/);
    expect(html).not.toContain("- Boil");
  });

  test("a tip is quiet, under its own action with no bullet, and not again at the bottom", () => {
    withStorage(fakeStorage());
    const [boil, rest] = actions;
    const tipped = [{ ...boil!, notes: [...boil!.notes, { kind: "tip" as const, text: "Swirl the pan instead." }] }, rest!];
    const html = render({ ...formed, actions: tipped, ...printStep(tipped) });
    expect([...html.matchAll(/data-line="(\w+)"/g)].map((match) => match[1])).toEqual(["action", "warning", "note", "action", "note"]);
    const notes = [...html.matchAll(/<li class="([^"]*)" data-line="note">(.*?)<\/li>/g)];
    expect(notes.map((note) => note[2])).toEqual(["Swirl the pan instead.", "It thickens as it cools."]);
    expect(notes[0]![1]).toMatch(/list-none.*text-sm text-fg-subtle/);
    expect(html).not.toContain('data-testid="step-summary"');
  });

  test("a tip taken tonight is the step's last line, where keeping it will put it, and not again at the bottom", () => {
    withStorage(fakeStorage());
    const recipe = { parts: [{ ingredients: [], steps: [formed] }] } as unknown as Recipe;
    const tip = { id: uuid(), kind: "tip" as const, stepId: STEP_ID, tip: "Use the small pan.", summary: "Small pan" };
    const tonight = withAdjustments(recipe, [tip]).parts[0]!.steps[0]!;
    const html = render(tonight);
    expect([...html.matchAll(/data-line="note">(.*?)<\/li>/g)].map((match) => match[1])).toEqual(["It thickens as it cools.", "Use the small pan."]);
    expect(html).not.toContain('data-testid="step-summary"');
  });

  test("its timers are those of the printed text: the same step in words has the same chips", () => {
    withStorage(fakeStorage());
    const chips = (html: string) => html.slice(html.indexOf('data-testid="step-timers"'));
    expect(chips(render(formed))).toBe(chips(render({ ...formed, actions: null })));
    expect(render(formed).match(/data-testid="timer-chip"/g)).toHaveLength(2);
  });

  test("done, it is one line: its first action, with no bullet and no warning", () => {
    const storage = fakeStorage();
    setStepTicked(storage, RECIPE_ID, STEP_ID, true);
    withStorage(storage);
    const html = render(formed);
    expect(html).toMatch(/<p class="line-clamp-1"[^>]*>Boil the syrup until it colours, 6–8 minutes\.<\/p>/);
    expect(html).not.toContain("data-line=");
  });

  test("a step in words is its markdown, bold and bullets as written, and no line is a warning", () => {
    withStorage(fakeStorage());
    const html = render(step("- Boil it.\n- **Do not stir.**"));
    expect(html).toContain('<ul class="list-disc pl-5"><li>Boil it.</li><li><strong class="font-semibold">Do not stir.</strong></li></ul>');
    expect(html).not.toContain("data-line=");
  });
});
