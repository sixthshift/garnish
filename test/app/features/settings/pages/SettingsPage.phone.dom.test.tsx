// A phone's Settings: one grouped list, each place a
// row that opens it as its own screen at `?section=`, so it has an address and
// "‹ Settings" (or Back) comes back to the list; Home is the way out.
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import type { SettingsData } from "../../../../../src/app/features/settings/routes/settings";
import { SettingsSearch } from "../../../../../src/app/features/settings/routes/settings";
import { DEFAULT_AUTO_PLAN, DEFAULT_PLAN_RULES } from "../../../../../src/domain/plan/planner";

vi.mock("../../../../../src/api/rpc/ingredientDefinitions", () => ({
  updateDefinition: vi.fn(),
  usingDefinition: vi.fn(async () => []),
  deleteDefinition: vi.fn(),
  mergeDefinition: vi.fn(),
  createDefinition: vi.fn(),
  setDefinitionPacks: vi.fn(),
}));
vi.mock("../../../../../src/api/rpc/aisles", () => ({ findOrCreateAisle: vi.fn() }));

const definition = (id: string, name: string) => ({
  id,
  name,
  pluralName: null,
  aliases: [],
  aisleId: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
});

const data: SettingsData = {
  aisles: [{ id: "aisle-1", name: "Pantry", position: 0 }],
  units: [],
  definitions: [definition("f1", "apple"), definition("f2", "basil"), definition("f3", "zucchini")],
  definitionUsage: {},
  definitionPacks: [],
  definitionLinks: [],
  tags: [],
  recipes: [],
  planRules: [...DEFAULT_PLAN_RULES],
  autoPlan: DEFAULT_AUTO_PLAN,
  ai: { configured: false, baseUrl: "", keyEnding: null, isDefaultProvider: false, models: [] },
  mcp: { url: "http://garnish.local/mcp", problem: null, pairingCode: "ABCD-1234", connections: [] },
  diagnostics: [],
};

/** The settings route alone, at its real id, over the data above, with Home beside it. */
async function settings(path = "/settings") {
  const { SettingsPage } = await import("../../../../../src/app/features/settings/pages/SettingsPage");
  const root = createRootRoute();
  const home = createRoute({ getParentRoute: () => root, path: "/", component: () => <h1>Tonight</h1> });
  const page = createRoute({ getParentRoute: () => root, path: "settings", validateSearch: SettingsSearch, loader: () => data, component: SettingsPage });
  const router = createRouter({ routeTree: root.addChildren([home, page]), history: createMemoryHistory({ initialEntries: [path] }) });
  await router.load();
  render(<RouterProvider router={router as never} />);
  await screen.findByRole("heading", { level: 1 });
  return router;
}

test("the list groups the places, each with its tile and count, and opens one at ?section=", async () => {
  const user = userEvent.setup();
  const router = await settings();
  expect(screen.getByRole("heading", { level: 1, name: "Settings" })).toBeTruthy();
  expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)).toEqual(["Library", "Cooking", "Connections", "App"]);
  const library = screen.getByRole("region", { name: "Library" });
  const links = within(library).getAllByRole("link");
  expect(links.map((link) => link.textContent)).toEqual(["Ingredients3", "Units0", "Aisles1", "Tags0"]);
  // The house style is code: there is no Style to open.
  expect(
    within(screen.getByRole("region", { name: "Cooking" }))
      .getAllByRole("link")
      .map((link) => link.textContent)
  ).toEqual(["Planner"]);
  // Each tile is a line icon, hidden from a screen reader as decoration.
  for (const link of links) expect(link.querySelector('[aria-hidden="true"] > svg')).not.toBeNull();

  await user.click(screen.getByRole("link", { name: /Units/ }));
  await waitFor(() => expect(router.state.location.search).toEqual({ section: "units" }));
  expect(screen.getByRole("heading", { level: 1, name: "Units" })).toBeTruthy();
  expect(screen.queryByRole("heading", { level: 1, name: "Settings" })).toBeNull();

  // ‹ Settings goes back to the list, and so does the browser's Back.
  await user.click(screen.getByRole("link", { name: "Settings" }));
  await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "Settings" })).toBeTruthy());
  expect(router.state.location.search).toEqual({});

  await user.click(screen.getByRole("link", { name: /Appearance/ }));
  await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "Appearance" })).toBeTruthy());
  router.history.back();
  await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "Settings" })).toBeTruthy());
});

test("a section's address opens it directly, and Home is the list's way out", async () => {
  const user = userEvent.setup();
  await settings("/settings?section=ingredients");
  expect(screen.getByRole("heading", { level: 1, name: "Ingredients" })).toBeTruthy();
  expect(screen.getByRole("textbox", { name: "Search ingredients" })).toBeTruthy();

  await user.click(screen.getByRole("link", { name: "Settings" }));
  await user.click(await screen.findByRole("link", { name: "Home" }));
  await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "Tonight" })).toBeTruthy());
});
