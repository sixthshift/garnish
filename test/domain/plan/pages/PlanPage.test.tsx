// The meal plan week (M33.2; a phone's page for a hand since M48.3,
// decisions.md row 208): what `PlanWeekView` renders on a phone for a week —
// the seven days as sections under a sticky strip of day buttons, each with
// its one "Add to", today marked, the two week arrows — an entry of each kind
// (a recipe, a plain line, a recipe that has since been deleted), the empty
// day, and the add sheet's form; plus the route end to end, loader and all,
// against a temp DATA_DIR, which draws next week under the chosen one.
//
// The view takes its writes as callbacks, so these render it directly; the
// route test below proves the loader, the `?week=` param and the nav item.
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { addPlanEntry, listPlanWeek } from "../../../../src/api/rpc/plan";
import { createRecipe } from "../../../../src/api/rpc/recipes";
import { nextMeal } from "../../../../src/domain/plan/components/week/MealPicker";
import { foundLine, PLAN_RESULT_LIMIT, PlanAddForm } from "../../../../src/domain/plan/components/week/PlanAddForm";
import { PlanSearchResult } from "../../../../src/domain/plan/components/week/PlanSearchResult";
import { PlanWeekView } from "../../../../src/domain/plan/components/week/PlanWeekView";
import { searchPlanRecipes } from "../../../../src/domain/plan/components/week/searchPlanRecipes";
import { SuggestedContext } from "../../../../src/domain/plan/components/week/suggested";
import { groupByDay, type PlanDay, type PlanEntry, planEntrySchema, weekDates } from "../../../../src/domain/plan/plan";
import type { RecipeSummary } from "../../../../src/domain/recipes/recipe";
import { elementHtml, renderRoute } from "../../../helpers/routes";
import { callServerFn, useTempDataDir } from "../../../helpers/server";

const local = vi.hoisted(() => async (importOriginal: () => Promise<Record<string, unknown>>) => {
  const { runLocally } = await import("../../../helpers/server");
  return runLocally(await importOriginal());
});
vi.mock("../../../../src/api/rpc/plan", local);
vi.mock("../../../../src/api/rpc/recipes", local);

const MONDAY = "2026-09-14"; // a Monday; the week runs to Sunday 2026-09-20
const TODAY = "2026-09-16"; // ... and Wednesday is the day being lived

const tart = { id: "11111111-1111-4111-8111-111111111111", slug: "lemon-tart", name: "Lemon tart", image: "tart.jpg" };

let n = 0;
function entry(date: string, over: Record<string, unknown> = {}): PlanEntry {
  n += 1;
  return planEntrySchema.parse({
    id: `99999999-9999-4999-8999-${String(n).padStart(12, "0")}`,
    date,
    position: n,
    ...over,
  });
}

const noop = () => {};

/** Render the week inside a throwaway router, so its `Link`s resolve. */
async function render(days: PlanDay[], props: Partial<Parameters<typeof PlanWeekView>[0]> = {}, suggested: Record<string, string> = {}): Promise<string> {
  const rootRoute = createRootRoute({
    component: () => (
      <SuggestedContext value={suggested}>
        <PlanWeekView monday={MONDAY} days={days} today={TODAY} onAddText={noop} onAddRecipe={noop} onMove={noop} onRemove={noop} {...props} />
      </SuggestedContext>
    ),
  });
  const children = [
    createRoute({ getParentRoute: () => rootRoute, path: "/plan", component: () => null }),
    createRoute({ getParentRoute: () => rootRoute, path: "/recipes/$slug", component: () => null }),
  ];
  const router = createRouter({
    routeTree: rootRoute.addChildren(children),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return renderToString(<RouterProvider router={router} />);
}

/** An empty week, the shape the loader hands the page. */
function emptyWeek(): PlanDay[] {
  return groupByDay(MONDAY, []);
}

/** The week with `entries` laid into their days. */
function weekOf(entries: PlanEntry[]): PlanDay[] {
  return groupByDay(MONDAY, entries);
}

describe("the week", () => {
  test("seven days, Monday to Sunday, in order, as sections of one list under seven day buttons", async () => {
    const html = await render(emptyWeek());
    const dates = [...html.matchAll(/data-testid="plan-day" data-date="([^"]+)"/g)].map((match) => match[1]);
    expect(dates).toEqual(weekDates(MONDAY));
    const week = elementHtml(html, "plan-week");
    expect(week.startsWith("<ol")).toBe(true);
    const day = elementHtml(html, "plan-day");
    expect(day.startsWith("<section")).toBe(true);
    expect(day).toContain("<h2");
    expect(day).toContain(">Monday 14<");
    expect(html).toContain(">Sunday 20<");
    // The strip in the sticky header: a button a day, named in full, before the days it brings up.
    expect(html.match(/data-testid="plan-day-button"/g)).toHaveLength(7);
    expect(html).toContain('aria-label="Monday 14 September"');
    expect(html.indexOf('data-testid="plan-day-button"')).toBeLessThan(html.indexOf('data-testid="plan-week"'));
    expect(/<div[^>]*data-testid="plan-head"/.exec(html)?.[0]).toContain("sticky");
  });

  test("a day button says when its day has something on it, with a dot and in words", async () => {
    const html = await render(weekOf([entry("2026-09-18", { text: "Leftovers" })]));
    expect(html.match(/data-testid="plan-day-dot"/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Friday 18 September, planned"');
    expect(html).toContain('aria-label="Thursday 17 September"');
  });

  test("each day has one +, named with the day in full, and no form", async () => {
    const html = await render(emptyWeek());
    expect(html).toContain('aria-label="Add to Monday 14 September"');
    expect(html).toContain('aria-label="Add to Sunday 20 September"');
    expect(html.match(/aria-label="Add to /g)).toHaveLength(7);
    // The search and the meal chips live in the sheet the sprig opens.
    expect(html).not.toContain('data-testid="plan-add"');
    expect(html).not.toContain('data-testid="plan-meal-picker"');
    expect(html).not.toContain("<input");
  });

  test("today is the only day marked: its section says Today, and its day button the one pressed, neutral rather than the brand (design-language rule 5)", async () => {
    const html = await render(emptyWeek());
    expect(html.match(/data-today="true"/g)).toHaveLength(1);
    expect(html).toMatch(new RegExp(`data-date="${TODAY}" data-today="true"`));
    expect(elementHtml(html, "plan-today")).toContain("Today");
    expect(html.match(/data-testid="plan-today"/g)).toHaveLength(1);
    // The day button: aria-current in words, the brand fill to the eye (the mockup's strip, row 208).
    expect(html.match(/aria-current="date"/g)).toHaveLength(1);
    const button = /<button[^>]*aria-current="date"[^>]*>/.exec(html)?.[0] ?? "";
    expect(button).toContain('aria-label="Wednesday 16 September"');
    expect(button).toContain("border-transparent bg-bg-strong text-fg-on-strong");
    expect(html.match(/border-transparent bg-bg-strong text-fg-on-strong/g)).toHaveLength(1);
    expect(html).not.toContain("text-fg-on-brand");
  });

  test("the arrows step a week either way and the label names the span", async () => {
    const html = await render(emptyWeek());
    expect(elementHtml(html, "plan-week-label")).toContain("14 – 20 Sep 2026");
    expect(html).toContain('href="/plan?week=2026-09-07"');
    expect(html).toContain('href="/plan?week=2026-09-21"');
    expect(html).toContain('aria-label="Previous week"');
    expect(html).toContain('aria-label="Next week"');
  });

  test("adding the week to the shopping list sits after the days, not in the header", async () => {
    const html = await render(emptyWeek());
    expect(elementHtml(html, "plan-add-week")).toContain("Add this week to the shopping list");
    expect(html.indexOf('data-testid="plan-week"')).toBeLessThan(html.indexOf('data-testid="plan-add-week"'));
    expect(elementHtml(html, "plan-week-actions")).toContain('data-testid="plan-add-week"');
  });

  test("Plan the week opens the session for the shown week, while the week is not over", async () => {
    const html = await render(emptyWeek());
    expect(elementHtml(html, "plan-week-actions")).toContain(`href="/plan/fill?week=${MONDAY}"`);
  });

  test("a suggested week shows its dinners faintly on the empty nights to come, and Plan the week becomes Review (decisions.md row 272)", async () => {
    const html = await render(emptyWeek(), {}, { "2026-09-17": "Laksa", "2026-09-15": "Ragu" });
    expect(html).toContain("Suggested: <!-- -->Laksa");
    // A night gone by shows no suggestion.
    expect(html).not.toContain("Ragu");
    expect(html).toContain("Review the suggestion (2)");
    expect(html).not.toContain(">Plan the week<");
  });
});

describe("an entry of each kind", () => {
  test("a recipe entry is its picture, its name and a link to it", async () => {
    const html = await render(weekOf([entry(TODAY, { recipe: tart, text: tart.name })]));
    const row = elementHtml(html, "plan-entry");
    expect(row).toContain('data-kind="recipe"');
    expect(row).toContain("Lemon tart");
    expect(row).toContain('href="/recipes/lemon-tart"');
    expect(row).toContain('src="/api/images/tart.jpg"');
    expect(row).not.toContain("serves"); // the recipe's own servings stand
  });

  test("an entry that names a meal says so quietly, beside the servings", async () => {
    const html = await render(weekOf([entry(TODAY, { recipe: tart, text: tart.name, meal: "dinner", servings: 6 })]));
    const row = elementHtml(html, "plan-entry");
    expect(row).toContain("Dinner");
    expect(row).toContain("serves 6");
    // The meal comes before the servings badge, and is not a badge itself.
    expect(row.indexOf("Dinner")).toBeLessThan(row.indexOf("serves 6"));
  });

  test("an entry with no meal draws no label at all", async () => {
    const html = await render(weekOf([entry(TODAY, { text: "Leftovers" })]));
    expect(elementHtml(html, "plan-entry")).not.toContain("plan-entry-meal");
  });

  test("a recipe entry with its own servings says so", async () => {
    const html = await render(weekOf([entry(TODAY, { recipe: tart, text: tart.name, servings: 6 })]));
    expect(elementHtml(html, "plan-entry")).toContain("serves 6");
  });

  test("a plain line is text, with no image and no link", async () => {
    const html = await render(weekOf([entry("2026-09-18", { text: "Leftovers" })]));
    const row = elementHtml(html, "plan-entry");
    expect(row).toContain('data-kind="text"');
    expect(row).toContain("Leftovers");
    expect(row).not.toContain("<img");
    expect(row).not.toContain("<a ");
  });

  test("a recipe deleted since it was planned still reads as what was cooked", async () => {
    // `recipe_id` went null; the name copied into `text` at add time is left.
    const html = await render(weekOf([entry(TODAY, { recipe: null, text: "Lemon tart" })]));
    const row = elementHtml(html, "plan-entry");
    expect(row).toContain('data-kind="text"');
    expect(row).toContain("Lemon tart");
    expect(row).not.toContain("href=");
  });

  test("an entry is a card that swipes, with its menu beside it and no drag handle", async () => {
    const html = await render(weekOf([entry(TODAY, { recipe: tart, text: tart.name })]));
    expect(html.match(/data-swipe-row=""/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Actions for Lemon tart"');
    // The menu sits outside the swipe, which clips what it moves.
    const swipe = html.slice(html.indexOf("data-swipe-row"), html.indexOf('aria-label="Actions for Lemon tart"'));
    expect(swipe).toContain('data-testid="plan-entry"');
    // Reordering is the menu's now: a sideways finger on a card is the swipe.
    expect(html).not.toContain("data-reorder-group");
    expect(html).not.toContain("Drag entry");
  });
});

describe("the empty day", () => {
  test("an empty day to come is a dashed Add to its weekday; one gone by is a quiet dash, said in words", async () => {
    const html = await render(weekOf([entry(TODAY, { text: "Leftovers" })]));
    expect(html.match(/data-testid="plan-day-empty"/g)).toHaveLength(6); // every day but Wednesday
    // Monday and Tuesday are gone by.
    expect(elementHtml(html, "plan-day-empty")).toContain("—");
    expect(elementHtml(html, "plan-day-empty")).toContain('aria-hidden="true"');
    expect(html.match(/<span class="sr-only">Nothing planned<\/span>/g)).toHaveLength(2);
    // Thursday to Sunday are still to come.
    expect(html.match(/<button[^>]*data-testid="plan-day-empty"[^>]*>\+ Add to <!-- -->\w+day<\/button>/g)).toHaveLength(4);
    expect(html).toContain("border-dashed");
  });
});

describe("the add sheet's form", () => {
  test("the meal chips come first, then the box, with nothing between it and its results", () => {
    const html = renderToString(<PlanAddForm date={MONDAY} onAddText={noop} onAddRecipe={noop} />);
    expect(html).toContain('aria-label="Search recipes, or type a note"');
    expect(html).toContain('placeholder="Search recipes, or type a note"');
    expect(html.indexOf('data-testid="plan-meal-picker"')).toBeLessThan(html.indexOf("<input"));
    // Nothing typed, so no results list yet, and a word on what the box takes.
    expect(html).not.toContain('role="listbox"');
    expect(html).toContain("leftovers");
  });

  test("the box is a collapsed combobox while nothing is typed, and the status says nothing (queue 2 G2)", () => {
    const html = renderToString(<PlanAddForm date={MONDAY} onAddText={noop} onAddRecipe={noop} />);
    const input = html.slice(html.indexOf("<input"), html.indexOf(">", html.indexOf("<input")));
    expect(input).toContain('role="combobox"');
    expect(input).toContain('aria-autocomplete="list"');
    expect(input).toContain('aria-expanded="false"');
    expect(input).not.toContain("aria-controls");
    expect(input).not.toContain("aria-activedescendant");
    expect(elementHtml(html, "plan-add-status")).toContain('role="status"');
  });

  test("the status line counts what a search found, and says when it draws fewer", () => {
    expect(foundLine(0)).toBe("No recipes match");
    expect(foundLine(1)).toBe("1 recipe found");
    expect(foundLine(PLAN_RESULT_LIMIT)).toBe(`${PLAN_RESULT_LIMIT} recipes found`);
    expect(foundLine(7)).toBe(`7 recipes found, showing ${PLAN_RESULT_LIMIT}`);
  });

  test("the picker is three small chips, none of them pressed", () => {
    const html = renderToString(<PlanAddForm date={MONDAY} onAddText={noop} onAddRecipe={noop} />);
    const picker = elementHtml(html, "plan-meal-picker");
    expect(picker).toContain("Breakfast");
    expect(picker).toContain("Lunch");
    expect(picker).toContain("Dinner");
    expect(picker).toContain('aria-label="Meal for Monday 14 September"');
    // Naming a meal is optional, so nothing is chosen until something is pressed.
    expect(picker.match(/aria-pressed="false"/g)).toHaveLength(3);
    expect(picker).not.toContain('aria-pressed="true"');
  });

  test("nextMeal takes the chip just pressed, and none when the pressed one is pressed again", () => {
    expect(nextMeal(null, ["lunch"])).toBe("lunch");
    expect(nextMeal("lunch", [])).toBeNull();
    expect(nextMeal("lunch", ["lunch", "dinner"])).toBe("dinner");
    expect(nextMeal("lunch", ["lunch"])).toBeNull();
    expect(nextMeal(null, ["side"])).toBeNull();
  });

  test("a result is the recipe's picture and name, and not a link — it is picked, not opened", () => {
    const recipe = { id: tart.id, slug: tart.slug, name: tart.name, image: tart.image } as RecipeSummary;
    const html = renderToString(<PlanSearchResult recipe={recipe} />);
    expect(html).toContain("Lemon tart");
    expect(html).toContain('src="/api/images/tart.jpg"');
    expect(html).not.toContain("<a ");
  });
});

describe("/plan", () => {
  useTempDataDir();

  test("an empty database renders a whole empty week, and the next, inside the shell", async () => {
    const html = await renderRoute(`/plan?week=${MONDAY}`);
    expect(html.match(/data-testid="plan-day"/g)).toHaveLength(14);
    expect(html).toContain("14 – 20 Sep 2026");
    expect(html).toContain("Next week · <!-- -->21 – 27 Sep 2026");
    expect(html.match(/data-testid="plan-day-empty"/g)).toHaveLength(14);
    // The nav item sits between Home and Shopping, in both navs.
    expect(html.match(/>Plan<\/a>/g)).toHaveLength(2);
    expect(html.indexOf(">Home</a>")).toBeLessThan(html.indexOf(">Plan</a>"));
    expect(html.indexOf(">Plan</a>")).toBeLessThan(html.indexOf(">Shopping</a>"));
  });

  test("a mid-week ?week= still lands on the whole week", async () => {
    const html = await renderRoute("/plan?week=2026-09-17");
    expect(html).toContain("14 – 20 Sep 2026");
  });

  test("the loader reads the week's entries and the page draws them on their days", async () => {
    const recipe = await callServerFn(createRecipe, { name: "Lemon tart", parts: [{ name: "", ingredients: [], steps: [] }] });
    await callServerFn(addPlanEntry, { date: "2026-09-15", recipeId: recipe.id, text: recipe.name, servings: 6 });
    await callServerFn(addPlanEntry, { date: "2026-09-18", text: "Leftovers" });
    // Next week is drawn beneath; the week before and the one after that are not.
    await callServerFn(addPlanEntry, { date: "2026-09-21", text: "Next week's line" });
    await callServerFn(addPlanEntry, { date: "2026-09-13", text: "Before the week" });
    await callServerFn(addPlanEntry, { date: "2026-09-28", text: "Beyond next week" });

    const html = await renderRoute(`/plan?week=${MONDAY}`);
    expect(html).toContain("Lemon tart");
    expect(html).toContain("serves 6");
    expect(html).toContain("Leftovers");
    expect(elementHtml(html, "plan-next-week")).toContain("Next week&#x27;s line");
    expect(html).not.toContain("Before the week");
    expect(html).not.toContain("Beyond next week");
    expect(html.match(/data-testid="plan-entry"/g)).toHaveLength(3);
  });

  test("adding a recipe copies its name, so the entry survives the recipe", async () => {
    const recipe = await callServerFn(createRecipe, { name: "Lemon tart", parts: [{ name: "", ingredients: [], steps: [] }] });
    // What the page's onAddRecipe sends.
    await callServerFn(addPlanEntry, { date: MONDAY, recipeId: recipe.id, text: recipe.name });
    const [monday] = await callServerFn(listPlanWeek, { monday: MONDAY });
    expect(monday?.entries[0]?.text).toBe("Lemon tart");
    expect(monday?.entries[0]?.recipe?.slug).toBe(recipe.slug);
  });
});

describe("searchPlanRecipes", () => {
  useTempDataDir();

  test("finds a recipe by name, the way the recipes page search does", async () => {
    await callServerFn(createRecipe, { name: "Lemon tart", parts: [{ name: "", ingredients: [], steps: [] }] });
    await callServerFn(createRecipe, { name: "Roast chicken", parts: [{ name: "", ingredients: [], steps: [] }] });
    expect((await searchPlanRecipes("lemon")).map((found) => found.name)).toEqual(["Lemon tart"]);
  });
});
