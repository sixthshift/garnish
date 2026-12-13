// Plan the week (decisions.md rows 192 and 264), the route end to end: its loader
// against a temp DATA_DIR, the clock pinned so "today" is a known day, the
// household's rules planning the week on the server.
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { addPlanEntry } from "../../../../src/api/rpc/plan";
import { createRecipe } from "../../../../src/api/rpc/recipes";
import { noFacets } from "../../../../src/domain/recipes/recipe";
import { renderRoute } from "../../../helpers/routes";
import { callServerFn, useTempDataDir } from "../../../helpers/server";

const local = vi.hoisted(() => async (importOriginal: () => Promise<Record<string, unknown>>) => {
  const { runLocally } = await import("../../../helpers/server");
  return runLocally(await importOriginal());
});
vi.mock("../../../../src/api/rpc/plan", local);
vi.mock("../../../../src/api/rpc/recipes", local);
vi.mock("../../../../src/api/rpc/planner", local);

const NEXT_MONDAY = "2026-09-21";

describe("/plan/fill", () => {
  useTempDataDir();
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-09-19T10:00:00")); // a Saturday
  });
  afterEach(() => vi.useRealTimers());

  test("next week planned by the rules, weeknights and weekend, each night with why", async () => {
    const weeknight = (name: string, lastMade: string) =>
      callServerFn(createRecipe, { name, parts: [{ name: "" }], facets: { ...noFacets(), course: ["main"], week: ["weeknight"] }, performTime: 30, lastMade });
    for (const [i, name] of ["Laksa", "Dal", "Tacos", "Stir fry", "Soup"].entries()) await weeknight(name, `2026-0${8 - (i % 2)}-0${i + 1}T08:00:00.000Z`);
    await callServerFn(createRecipe, {
      name: "Lamb shoulder",
      parts: [{ name: "" }],
      facets: { ...noFacets(), week: ["weekend"] },
      lastMade: "2026-06-01T08:00:00.000Z",
    });
    await callServerFn(createRecipe, {
      name: "Roast chicken",
      parts: [{ name: "" }],
      facets: { ...noFacets(), week: ["weekend"] },
      lastMade: "2026-07-01T08:00:00.000Z",
    });
    await callServerFn(createRecipe, { name: "Salsa verde", parts: [{ name: "" }], facets: { ...noFacets(), course: ["sauce"] } });
    const html = await renderRoute("/plan/fill");
    expect(html).toContain(">Plan the week</h1>");
    expect(html).toContain("21 – 27 Sep 2026");
    expect(html).toContain("Planned by");
    expect(html).toContain(">your rules</a>");
    for (const name of ["Laksa", "Dal", "Tacos", "Stir fry", "Soup", "Lamb shoulder", "Roast chicken"]) expect(html).toContain(`>${name}</a>`);
    // A sauce is never a dinner on its own.
    expect(html).not.toContain("Salsa verde");
    // The weekend recipes are the weekend's: Saturday's row holds one of them.
    const saturday = html.slice(html.indexOf(">Sat<"), html.indexOf('aria-label="Swap Sat"'));
    expect(saturday).toMatch(/Lamb shoulder|Roast chicken/);
    expect(html).toMatch(/Last had \d+ weeks ago, wanted every week/);
    expect(html).toContain('aria-label="Swap Sat"');
    expect(html).toContain("Next best week");
  });

  test("a day that already holds something is left out, and an empty library says how to start", async () => {
    await callServerFn(addPlanEntry, { date: NEXT_MONDAY, text: "Leftovers" });
    const html = await renderRoute(`/plan/fill?week=${NEXT_MONDAY}`);
    expect(html).not.toContain('aria-label="Swap Mon"');
    expect(html).toContain("No recipe can be a dinner yet");
  });
});
