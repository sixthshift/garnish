// The library's route: an address it cannot read in part is read for the rest
// (never an error page), a tag or definition deleted since the link was made is
// dropped from it, and a change of filters asks again for the recipes only.
//
// `listTagUsage` is wrapped with a counter, so "the filter-independent reads
// are not asked again" is a call count that does not move across a change.
import { afterEach, describe, expect, test, vi } from "vitest";
import { createDefinition } from "../../../../src/api/rpc/ingredientDefinitions";
import { createRecipe } from "../../../../src/api/rpc/recipes";
import { noFacets } from "../../../../src/domain/recipes/recipe";
import { type RecipeListData, recipesIndex } from "../../../../src/domain/recipes/routes/recipesIndex";
import { renderRoute, testRouter } from "../../../helpers/routes";
import { callServerFn, useTempDataDir } from "../../../helpers/server";

const calls = vi.hoisted(() => ({ listTagUsage: 0 }));

const local = vi.hoisted(() => async (importOriginal: () => Promise<Record<string, unknown>>) => {
  const { runLocally } = await import("../../../helpers/server");
  return runLocally(await importOriginal());
});
vi.mock("../../../../src/api/rpc/recipes", local);
vi.mock("../../../../src/api/rpc/ingredientDefinitions", local);
vi.mock("../../../../src/api/rpc/tags", async (importOriginal: () => Promise<Record<string, unknown>>) => {
  const { runLocally } = await import("../../../helpers/server");
  const mod = runLocally(await importOriginal());
  const original = mod.listTagUsage as (opts?: unknown) => unknown;
  const counted = (opts?: unknown) => {
    calls.listTagUsage += 1;
    return original(opts);
  };
  return { ...mod, listTagUsage: Object.assign(counted, original) };
});

useTempDataDir();
afterEach(() => {
  calls.listTagUsage = 0;
});

const param = (value: unknown) => encodeURIComponent(JSON.stringify(value));
const weeknight = { id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd", name: "Weeknight", slug: "weeknight" };

/** Where the router was sent, when a loader redirected; null when it drew the page. */
async function redirectedTo(path: string): Promise<string | null> {
  const router = testRouter(path);
  await router.load();
  const result = router._serverResult;
  return result?.type === "redirect" ? result.redirect.headers.get("Location") : null;
}

describe("a param the page cannot read", () => {
  test("is dropped, and the page draws from the rest", async () => {
    await callServerFn(createRecipe, { name: "Flatbread", parts: [{ name: "" }] });
    for (const bad of ["ingredients=abc", "sort=sideways", "match=some", "favourite=perhaps", `tags=${param(7)}`, `week=${param("x")}`]) {
      // The router may first send the address on without it (a server's answer is a redirect); either way the page draws.
      const to = await redirectedTo(`/recipes?${bad}&q=flat`);
      expect([null, "/recipes?q=flat"], bad).toContain(to);
      const html = await renderRoute(to ?? `/recipes?${bad}&q=flat`, "desktop");
      expect(html, bad).toContain("Flatbread");
      expect(html, bad).toContain("1 recipe<");
    }
  });

  test("an ingredient id that is not an id at all leaves the address rather than failing the page", async () => {
    expect(await redirectedTo(`/recipes?ingredients=${param(["not-an-id"])}&q=flat`)).toBe("/recipes?q=flat");
  });
});

describe("a tag or ingredient deleted since the link was made", () => {
  test("is dropped from the address, and what still resolves is kept", async () => {
    await callServerFn(createRecipe, { name: "Flatbread", tags: [weeknight], parts: [{ name: "" }] });
    const definition = await callServerFn(createDefinition, { name: "flour" });
    const gone = crypto.randomUUID();
    expect(await redirectedTo(`/recipes?tags=${param(["weeknight", "gone"])}&ingredients=${param([definition.id, gone])}`)).toBe(
      `/recipes?tags=${param(["weeknight"])}&ingredients=${param([definition.id])}`
    );
    expect(await redirectedTo("/recipes?tag=gone")).toBe("/recipes");
    expect(await redirectedTo(`/recipes?tags=${param(["weeknight"])}`)).toBeNull();
  });
});

describe("a change of filters", () => {
  test("asks again for the recipes only; the same filters again (an invalidate) reads everything afresh", async () => {
    await callServerFn(createRecipe, { name: "Flatbread", parts: [{ name: "" }] });
    // The loader as the router calls it: arriving, then a new filter on the open page, then the same filter again.
    const load = (cause: "enter" | "stay", q?: string) =>
      (recipesIndex.options.loader as unknown as (ctx: object) => Promise<RecipeListData>)({
        deps: { q, facets: noFacets() },
        cause,
        location: { search: { q } },
      });
    expect((await load("enter")).recipes).toHaveLength(1);
    expect(calls.listTagUsage).toBe(1);

    expect((await load("stay", "pancake")).recipes).toHaveLength(0);
    expect(calls.listTagUsage).toBe(1);

    await load("stay", "pancake");
    expect(calls.listTagUsage).toBe(2);
  });
});
