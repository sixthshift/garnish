// StepList: the ordering around the cards. Everything a single step renders
// is `StepCard`'s (test/components/StepCard.test.tsx); what is checked here is
// that the list numbers its steps, labels itself, and hands each card the
// part's rows so a link resolves.
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { StepList } from "../../../../../src/domain/recipes/components/recipe/StepList";
import type { Ingredient, Step } from "../../../../../src/domain/recipes/recipe";
import type { IngredientDefinition } from "../../../../../src/domain/recipes/reference";
import type { StorageLike } from "../../../../../src/lib/storage";
import { memoryStorage as fakeStorage } from "../../../../helpers/storage";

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

function withStorage(storage: StorageLike) {
  (globalThis as { window?: unknown }).window = { sessionStorage: storage };
}

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

describe("StepList", () => {
  test("numbers each step, in order, as cards", () => {
    withStorage(fakeStorage());
    const html = renderToString(
      <StepList recipeId={RECIPE_ID} steps={[step("Mix the **dough**"), step("Rest it", [], "44444444-4444-4444-8444-444444444444")]} />
    );
    expect(html).toContain('aria-label="Steps"');
    expect((html.match(/data-testid="step-card"/g) ?? []).length).toBe(2);
    expect(html).toMatch(/<strong[^>]*>dough<\/strong>/);
    expect(html).toContain("Step 1. ");
    expect(html).toContain("Step 2. ");
  });

  test("the part's rows reach the card, so a link resolves", () => {
    withStorage(fakeStorage());
    const eggs = ingredient(2, definition("egg", "eggs"));
    const html = renderToString(<StepList recipeId={RECIPE_ID} steps={[step("Beat them in", [eggs.id])]} ingredients={[eggs]} />);
    expect(html).toContain('aria-label="Ingredients for this step"');
    expect(html).toContain("2 eggs");
  });

  test("an empty list of steps is an empty list", () => {
    withStorage(fakeStorage());
    const html = renderToString(<StepList recipeId={RECIPE_ID} steps={[]} />);
    expect(html).toContain('aria-label="Steps"');
    expect(html).not.toContain('data-testid="step-card"');
  });
});
