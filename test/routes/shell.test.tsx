// Render every page route through the real route tree with a memory history.
// A stub that throws, a missing route, or a bad import shows up here before
// it does in the browser. Loaders run against a temp DATA_DIR; the server
// functions they call are swapped for in-process wrappers (see helpers/server).
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { createRecipe } from "../../src/api/rpc/recipes";
import { APP_BAR_HEIGHT } from "../../src/app/mobile/components/TabBar";
import { RoutePending } from "../../src/app/pages/RouteStates";
import { renderRoute as render } from "../helpers/routes";
import { callServerFn, useTempDataDir } from "../helpers/server";

// vi.mock is hoisted above imports and needs literal specifiers, so the shared
// factory is hoisted with it and there is one call per module.
const local = vi.hoisted(() => async (importOriginal: () => Promise<Record<string, unknown>>) => {
  const { runLocally } = await import("../helpers/server");
  return runLocally(await importOriginal());
});
vi.mock("../../src/api/rpc/recipes", local);
vi.mock("../../src/api/rpc/timeline", local);
vi.mock("../../src/api/rpc/units", local);
vi.mock("../../src/api/rpc/tags", local);
vi.mock("../../src/api/rpc/aisles", local);
vi.mock("../../src/api/rpc/shopping", local);
vi.mock("../../src/api/rpc/plan", local);

useTempDataDir();
beforeEach(async () => {
  await callServerFn(createRecipe, { name: "Lemon tart", parts: [{ name: "" }] });
});

const pages: Array<[string, string]> = [
  ["/", "Tonight"],
  ["/recipes", "Recipes"],
  ["/recipes/new", "New recipe"],
  ["/recipes/lemon-tart", "Lemon tart"],
  ["/shopping", "Shopping"],
  ["/settings", "Settings"],
];

/** The shell with nothing of the address in it: both navs, no place marked, the tab bar kept at its real height. */
function expectNeutral(html: string) {
  const navs = html.match(/<nav aria-label="Main"[\s\S]*?<\/nav>/g) ?? [];
  expect(navs).toHaveLength(2);
  for (const nav of navs) {
    expect(nav).not.toContain('data-status="active"');
    expect(nav).not.toContain('aria-current="page"');
  }
  // 53px of bar plus the home indicator, not a round guess.
  expect(html).toContain(APP_BAR_HEIGHT);
}

describe("app shell", () => {
  test.each(pages)("%s renders inside the shell", async (path, text) => {
    const html = await render(path);
    expect(html).toContain(text);
    // Both layouts' navs are in the shell; until hydration the variants decide which shows.
    expect(html.match(/aria-label="Main"/g)).toHaveLength(2);
    expectNeutral(html);
    // A desktop's top bar names the six places and Settings; a phone's tab bar the six, each under its icon, three either side of the sprig.
    for (const label of ["Home", "Plan", "Shopping", "Recipes", "Library", "Notebook", "Settings"]) expect(html).toContain(`>${label}</a>`);
    const tabBar = html.match(/<nav aria-label="Main" class="fixed[\s\S]*?<\/nav>/)?.[0] ?? "";
    expect(tabBar.match(/<a /g)).toHaveLength(6);
    expect(tabBar).not.toContain("Settings");
    expect(tabBar).toContain('aria-label="Plan, add or find"');
    // New is an action on the recipes page, not a nav destination.
    expect(html).not.toContain(`>New</a>`);
  });

  // The shell is drawn before the page is the
  // browser's, and the server sends one shell for every address, so it must
  // read the same everywhere — both navs, no place marked, the tab bar kept.
  // What the address decides is drawn once hydrated: test/routes/shell.dom.test.tsx.
  test.each(["/recipes/lemon-tart?cooking=true", "/recipes/lemon-tart/edit", "/recipes/new?source=manual"])(
    "%s draws the same neutral shell before hydration",
    async (path) => {
      const html = await render(path);
      expectNeutral(html);
    }
  );

  test("unknown path renders the not-found view", async () => {
    const html = await render("/nowhere");
    expect(html).toContain("Not found");
    expect(html).toContain('href="/"');
  });
});

describe("route states", () => {
  test("pending shows a spinner with sr text", () => {
    const html = renderToString(<RoutePending />);
    expect(html).toContain("<svg");
    expect(html).toContain("Loading");
  });
});
