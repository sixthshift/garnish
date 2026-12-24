// The Foods and Units tabs' pure helpers: aggregating usage across a
// multi-row delete, and the label shown for one row or several. The route's
// end-to-end rendering of the default Foods tab (tabs, the table, its
// dialogs staying closed) lives in test/routes/loaders.test.tsx alongside the
// other routes.
//
// Aisles and Tags are not the default tab, so their tabs are rendered
// directly here instead: AislesTab's drag list and rename/delete triggers,
// TagsTab's table (counts, tag-chip links, row actions, closed-by-default
// dialogs) and its rename clash check.
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { beforeAll, describe, expect, test } from "vitest";
import { modelOptions, modelsLead, sharedModel } from "../../../../../src/app/features/settings/components/ai/ModelsPanel";
import { providerKind } from "../../../../../src/app/features/settings/components/ai/ProviderForm";
import { dedupeSummaries, foodsLabel, unitsLabel } from "../../../../../src/app/features/settings/components/settingsLabels";
import { AislesTab } from "../../../../../src/app/features/settings/components/tabs/AislesTab";
import { AiTab, connectionState } from "../../../../../src/app/features/settings/components/tabs/AiTab";
import { BackupTab } from "../../../../../src/app/features/settings/components/tabs/BackupTab";
import { connectionDescription, McpTab, maskedCode } from "../../../../../src/app/features/settings/components/tabs/McpTab";
import { PlannerTab } from "../../../../../src/app/features/settings/components/tabs/PlannerTab";
import { renameClash, TagsTab } from "../../../../../src/app/features/settings/components/tabs/TagsTab";
import { Version } from "../../../../../src/app/features/settings/components/Version";
import { DEFAULT_PLAN_RULES } from "../../../../../src/domain/plan/planner";
import type { RecipeSummary } from "../../../../../src/domain/recipes/recipe";
import { noFacets } from "../../../../../src/domain/recipes/recipe";
import type { Aisle, FoodRow, TagUsage, Unit } from "../../../../../src/domain/recipes/reference";
import { buildLabel } from "../../../../../src/lib/version";

function summary(id: string, name: string): RecipeSummary {
  return {
    id,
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

function food(id: string, name: string): FoodRow {
  return { id, name, pluralName: null, aliases: [], aisleId: null, recipeId: null, checkIn: null, lastGotAt: null, image: null, conversions: [] };
}

function unit(id: string, name: string): Unit {
  return { id, name, pluralName: null, abbreviation: "", useAbbreviation: false, fraction: true, portion: false, standardQuantity: null, standardUnitId: null };
}

function aisle(id: string, name: string, position: number): Aisle {
  return { id, name, position };
}

function tag(id: string, name: string, recipes = 1): TagUsage {
  return { id, name, slug: name.toLowerCase(), recipes };
}

/** Render a component inside a throwaway router, so a `Link` it renders resolves. */
async function renderWithRouter(component: () => ReactNode): Promise<string> {
  const rootRoute = createRootRoute({ component });
  const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: () => null });
  const router = createRouter({ routeTree: rootRoute.addChildren([indexRoute]), history: createMemoryHistory({ initialEntries: ["/"] }) });
  await router.load();
  return renderToString(<RouterProvider router={router} />);
}

describe("dedupeSummaries", () => {
  test("keeps the first occurrence across several lists, dropping later duplicates", () => {
    const shortbread = summary("r1", "Shortbread");
    const toast = summary("r2", "Toast");
    expect(dedupeSummaries([[shortbread, toast], [toast], []])).toEqual([shortbread, toast]);
  });

  test("empty lists give an empty result", () => {
    expect(dedupeSummaries([[], []])).toEqual([]);
    expect(dedupeSummaries([])).toEqual([]);
  });
});

describe("foodsLabel", () => {
  test("names the single row, or counts several", () => {
    expect(foodsLabel([food("f1", "Butter")])).toBe("Butter");
    expect(foodsLabel([food("f1", "Butter"), food("f2", "Salt")])).toBe("2 foods");
  });
});

describe("unitsLabel", () => {
  test("names the single row, or counts several", () => {
    expect(unitsLabel([unit("u1", "gram")])).toBe("gram");
    expect(unitsLabel([unit("u1", "gram"), unit("u2", "cup")])).toBe("2 units");
  });
});

describe("renameClash", () => {
  const weeknight = tag("t1", "Weeknight");
  const dinner = tag("t2", "Weeknight dinners");
  test("a rename onto another tag's name, in any case, is that tag", () => {
    expect(renameClash([weeknight, dinner], dinner, "weeknight")).toBe(weeknight);
    expect(renameClash([weeknight, dinner], dinner, "  #WEEKNIGHT ")).toBe(weeknight);
  });

  test("a new name, or the tag's own in another case, is no clash", () => {
    expect(renameClash([weeknight, dinner], dinner, "School nights")).toBeNull();
    expect(renameClash([weeknight, dinner], weeknight, "weeknight")).toBeNull();
  });
});

describe("AislesTab render", () => {
  test("lists aisles in order with a drag handle and an actions menu (rename, delete), no dialog open", () => {
    const html = renderToString(<AislesTab aisles={[aisle("a1", "Frozen", 0), aisle("a2", "Dairy", 1)]} />);
    expect(html).toContain("Frozen");
    expect(html).toContain("Dairy");
    expect(html).toContain('aria-label="Drag aisle 1"');
    expect(html).toContain('aria-label="Drag aisle 2"');
    expect(html).toContain('aria-label="Actions for Frozen"');
    expect(html).toContain('aria-label="Actions for Dairy"');
    expect(html).not.toContain("will be deleted");
    expect(html).not.toContain('aria-label="Delete Frozen"');
  });

  test("no aisles says so instead of an empty list", () => {
    expect(renderToString(<AislesTab aisles={[]} />)).toContain("No aisles yet.");
  });
});

describe("TagsTab render", () => {
  test("a table of tags with how many recipes carry each, each name linking to its recipes, with row actions", async () => {
    const html = await renderWithRouter(() => <TagsTab tags={[tag("t1", "Weeknight", 6), tag("t2", "Baking", 0)]} />);
    expect(html).toContain("Recipes");
    expect(html).toMatch(/Weeknight[\s\S]*>6</);
    expect(html).toContain('href="/recipes?tag=baking"');
    expect(html).toContain('href="/recipes?tag=weeknight"');
    expect(html).toContain('aria-label="Actions for Weeknight"');
    expect(html).toContain('aria-label="Select Baking"');
    // No dialog is open by default.
    expect(html).not.toContain("will be deleted");
    expect(html).not.toContain("Merge into");
  });

  test("no tags says so instead of an empty table", async () => {
    expect(await renderWithRouter(() => <TagsTab tags={[]} />)).toContain("No tags yet.");
  });
});

describe("BackupTab render", () => {
  test("offers the backup as a download and a restore, and says export is per recipe", async () => {
    const html = await renderWithRouter(() => <BackupTab />);
    expect(html).toContain('href="/api/backup.zip"');
    expect(html).toContain("download");
    expect(html).toContain('data-testid="backup-download"');
    expect(html).toContain(">Back up<");
    expect(html).toContain("Download backup");
    expect(html).toContain(">Restore<");
    expect(html).toContain("Choose backup…");
    expect(html).toContain('accept=".zip,application/zip"');
    expect(html).toMatch(/Export is per recipe/);
    expect(html).not.toContain("/api/export.json");
    // No confirm until a file has passed the check.
    expect(html).not.toContain("I understand this replaces everything");
  });
});

describe("McpTab render", () => {
  const connection = {
    id: "00000000-0000-4000-8000-000000000001",
    clientId: "https://claude.ai/oauth/mcp-oauth-client-metadata",
    clientName: "Claude",
    scope: "read write delete",
    createdAt: "2026-10-03T01:00:00.000Z",
    lastUsedAt: null,
  };

  test("an open door shows the address to paste, how to connect, and each connection with Disconnect", async () => {
    const status = { url: "https://garnish.example/api/mcp", problem: null, pairingCode: "K7QF-M2XP-9RTD", connections: [connection] };
    const html = await renderWithRouter(() => <McpTab status={status} />);
    expect(html).toContain("https://garnish.example/api/mcp");
    expect(html).toContain("claude mcp add --transport http garnish");
    expect(html).toContain("Any MCP client");
    expect(html).toContain("Claude");
    expect(html).toContain("Disconnect");
    expect(html).not.toContain("GARNISH_PUBLIC_URL is not used");
    expect(html).toContain("Give this to the assistant as a remote MCP server.");
    // The pairing code starts hidden, with its controls beside it.
    expect(html).not.toContain("K7QF-M2XP-9RTD");
    expect(html).toContain("••••-••••-••••");
    for (const label of ["Show", "Regenerate"]) expect(html).toContain(`>${label}</button>`);
  });

  test("a LAN address says it is for clients on the network; a wrong GARNISH_PUBLIC_URL says why it is not used", async () => {
    const status = {
      url: "http://192.168.1.5:9988/api/mcp",
      problem: "GARNISH_PUBLIC_URL is not an address: x",
      pairingCode: "K7QF-M2XP-9RTD",
      connections: [],
    };
    const html = await renderWithRouter(() => <McpTab status={status} />);
    expect(html).toContain("http://192.168.1.5:9988/api/mcp");
    expect(html).toContain("right for clients on this network");
    expect(html).toContain("GARNISH_PUBLIC_URL is not an address: x");
    expect(html).toContain("Pairing code");
    expect(html).toContain("Nothing connected");
  });

  test("maskedCode hides every character and keeps the dashes", () => {
    expect(maskedCode("K7QF-M2XP-9RTD")).toBe("••••-••••-••••");
  });

  test("connectionDescription says when, how recently and what it may do", () => {
    expect(connectionDescription(connection)).toBe("Connected 3 Oct 2026, not used yet. May read, write, delete.");
    expect(connectionDescription({ ...connection, lastUsedAt: "2026-10-25T01:00:00.000Z" })).toBe(
      "Connected 3 Oct 2026, last used 25 Oct 2026. May read, write, delete."
    );
  });
});

describe("AiTab render", () => {
  const status = {
    configured: true,
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    keyEnding: "4f2a",
    isDefaultProvider: true,
    models: [
      { use: "import" as const, model: null },
      { use: "restyle" as const, model: "gemini-flash-latest" },
      { use: "cook" as const, model: null },
    ],
  };

  const off = { configured: false, baseUrl: "", keyEnding: null, isDefaultProvider: false, models: status.models };

  test("the provider, the models and turning it off, in that order, with every feature named", () => {
    const html = renderToString(<AiTab status={status} />);
    const at = (text: string) => html.indexOf(text);
    expect(at(">Provider<")).toBeGreaterThan(-1);
    expect(at(">Provider<")).toBeLessThan(at(">Connection<"));
    expect(at(">Connection<")).toBeLessThan(at(">Models<"));
    expect(at(">Models<")).toBeLessThan(at(">Turn off AI<"));
    for (const label of ["Recipe import", "Restyle", "Cooking assistant"]) expect(html).toContain(label);
    // The planner plans by the household's rules, with no model.
    expect(html).not.toContain("Planner model");
    expect(html).not.toMatch(/AI_(IMPORT|RESTYLE|PLANNER|COOK)_MODEL/);
  });

  test("one choice serves every feature, and features that differ open a dropdown each", () => {
    // Restyle alone has a model, so the features differ and each shows its own.
    const differing = renderToString(<AiTab status={status} />);
    expect(differing).toContain('aria-label="Model for every feature"');
    expect(differing).toContain("Different for each feature");
    for (const label of ["Recipe import", "Restyle", "Cooking assistant"]) expect(differing).toContain(`aria-label="${label} model"`);

    // Sharing one, each feature says only whether it is on.
    const same = renderToString(<AiTab status={{ ...status, models: status.models.map((row) => ({ ...row, model: "gemini-flash-latest" })) }} />);
    expect(same).toContain('aria-label="Model for every feature"');
    expect(same).not.toContain('aria-label="Restyle model"');
    expect(same).toContain(">On<");
  });

  test("the model every feature shares: its name, null for none, undefined when they differ", () => {
    expect(sharedModel(status.models)).toBeUndefined();
    expect(sharedModel(status.models.map((row) => ({ ...row, model: null })))).toBeNull();
    expect(sharedModel(status.models.map((row) => ({ ...row, model: "m" })))).toBe("m");
  });

  test("a dropdown offers Not selected, then the provider's models, and no default; a selected model it does not list stays", () => {
    const offered = [{ name: "gemini-flash-latest" }, { name: "gpt-5-mini" }];
    expect(modelOptions("gemini-flash-latest", offered)).toEqual([
      { value: "__none__", label: "Not selected" },
      { value: "gemini-flash-latest", label: "gemini-flash-latest" },
      { value: "gpt-5-mini", label: "gpt-5-mini" },
    ]);
    expect(modelOptions("retired-model", offered).map((option) => option.value)).toEqual(["__none__", "retired-model", "gemini-flash-latest", "gpt-5-mini"]);
    // Before the list arrives, the model selected is still an option, so the dropdown shows it.
    expect(modelOptions("gemini-flash-latest", null).map((option) => option.value)).toEqual(["__none__", "gemini-flash-latest"]);
    expect(modelOptions(null, null).map((option) => option.value)).toEqual(["__none__"]);
  });

  test("the models' lead says what to do next: choose one, or why none can be chosen", () => {
    const none = status.models.map((row) => ({ ...row, model: null }));
    expect(modelsLead(none, null)).toMatch(/^Choose a model to turn the features on/);
    expect(modelsLead(status.models, null)).toMatch(/^A feature with no model is off/);
    expect(modelsLead(status.models, { ok: false, baseUrl: "x", message: "no" })).toMatch(/once it connects/);
  });

  test("shows the endpoint and the end of the key, with Change, Check again and Turn off, and names no environment variable", () => {
    const html = renderToString(<AiTab status={status} />);
    expect(html).toContain("https://generativelanguage.googleapis.com/v1beta/openai");
    expect(html).toMatch(/data-testid="ai-key-status"[^>]*>.*●●●●.*4f2a.*Set, ending in.*4f2a/);
    for (const label of [">Change<", ">Turn off<", "Check again"]) expect(html).toContain(label);
    expect(html).not.toMatch(/AI_(PROVIDER|API_KEY|BASE_URL)/);
    expect(html).toMatch(/may train on what is sent/);
    // The provider is shown in the page, not typed there, until Change.
    expect(html).not.toContain('type="password"');
  });

  test("a key too short to show any of reads Set alone, and another provider drops the free-tier caveat", () => {
    const html = renderToString(<AiTab status={{ ...status, keyEnding: null, isDefaultProvider: false, baseUrl: "http://llm.lan/v1" }} />);
    expect(html).toMatch(/data-testid="ai-key-status"[^>]*>.*●●●●.*>Set</);
    expect(html).not.toContain("ending in");
    expect(html).not.toMatch(/may train on what is sent/);
  });

  test("the connection row says what the last check found, in the provider's words when it failed", () => {
    const models = [{ use: "import" as const, model: "haiku", listed: true }];
    expect(connectionState(null, true)).toMatchObject({ badge: "Checking…", intent: "neutral" });
    expect(connectionState({ ok: true, baseUrl: "x", models, offered: [{ name: "haiku" }] }, false)).toEqual({
      badge: "Connected",
      intent: "success",
      line: "The provider answered and offers 1 model. The check uses no tokens.",
    });
    expect(connectionState({ ok: false, baseUrl: "x", message: "The model provider rejected the API key." }, false)).toEqual({
      badge: "Not connected",
      intent: "danger",
      line: "The model provider rejected the API key.",
    });
  });

  test("with no provider the form is the page: the kinds, the endpoint filled in for Gemini and the key, and nothing else", () => {
    const html = renderToString(<AiTab status={off} />);
    for (const present of ["Google Gemini", "Another service", "On my network", ">Connect<", 'type="password"']) expect(html).toContain(present);
    expect(html).toContain("https://generativelanguage.googleapis.com/v1beta/openai");
    expect(html).toContain("Everything else works without one");
    expect(html).not.toContain("ai-key-status");
    // Nothing saved to go back to, so no Cancel; and no models or turning off before there is a provider.
    for (const absent of [">Cancel<", ">Models<", "Check again", ">Change<", ">Turn off<"]) expect(html).not.toContain(absent);
  });

  test("a saved endpoint opens the form on its kind: Gemini's own, a plain-http address on the network, or another service", () => {
    expect(providerKind("")).toBe("gemini");
    expect(providerKind("https://generativelanguage.googleapis.com/v1beta/openai")).toBe("gemini");
    expect(providerKind("http://ollama.lan:11434/v1")).toBe("network");
    expect(providerKind("https://api.groq.com/openai/v1")).toBe("service");
  });
});

describe("PlannerTab render", () => {
  const recipes: RecipeSummary[] = [
    {
      ...summary("11111111-1111-4111-8111-111111111111", "Ragu"),
      facets: { ...noFacets(), course: ["main"], week: ["weeknight"], mainIngredient: ["beef"] },
      totalTime: 40,
    },
    { ...summary("22222222-2222-4222-8222-222222222222", "Lamb"), facets: { ...noFacets(), week: ["weekend"] } },
    { ...summary("33333333-3333-4333-8333-333333333333", "Salsa verde"), facets: { ...noFacets(), course: ["sauce"] } },
  ];
  let html = "";
  beforeAll(async () => {
    html = await renderWithRouter(() => <PlannerTab rules={DEFAULT_PLAN_RULES} recipes={recipes} />);
  });

  test("the sections: the week, the rules with their points, how due is worked out, what the planner can see", () => {
    const at = (title: string) => html.indexOf(`>${title}</h2>`);
    expect(at("Your week")).toBeGreaterThan(-1);
    expect(at("Your week")).toBeLessThan(at("Rules"));
    expect(at("Rules")).toBeLessThan(at("How what is due is worked out"));
    expect(at("How what is due is worked out")).toBeLessThan(at("What the planner can see"));
  });

  test("the week a tile a day, each saying what kind of night and what it asks", () => {
    expect(html).toContain('aria-label="Edit Monday: Weeknight, Under 45 min"');
    expect(html).toContain('aria-label="Edit Friday: Weeknight"');
    expect(html).toContain('aria-label="Edit Sunday: Weekend"');
  });

  test("the rules one list, each with its points: what breaking one costs, what an extra adds", () => {
    expect(html).toContain('aria-label="Your week: points when broken"');
    expect(html).toMatch(/aria-label="Not two weeks running: points when broken"[^>]*value="-800"/);
    expect(html).toMatch(/aria-label="Not two nights running: points when broken"[^>]*value="-500"/);
    expect(html).toContain('aria-label="Edit Not two nights running"');
    // Each limit a row of its own, with a row to add another.
    expect(html).toMatch(/aria-label="Each cuisine at most twice a week: points when broken"[^>]*value="-500"/);
    expect(html).toContain('aria-label="Edit Each cuisine at most twice a week"');
    expect(html).toContain("Add a limit");
    expect(html).toMatch(/aria-label="Rated two or less: points"[^>]*value="-100"/);
    expect(html).toMatch(/aria-label="Cook extra before leftovers"[^>]*value="100"/);
    expect(html).toContain("No night is a leftovers night yet: switch one on in its day.");
    expect(html).toContain(">0 to 500<");
    expect(html).not.toContain('aria-label="Move ');
    // Every rule can be switched off, the week and what is due among them.
    for (const name of [
      "Your week",
      "Not two weeks running",
      "Vegetarian nights",
      "Bring back what is due",
      "A favourite",
      "Rated four or more",
      "In season",
      "Shared fresh food",
      "Each cuisine at most twice a week",
      "Rated two or less",
      "Cook extra before leftovers",
    ]) {
      expect(html).toMatch(new RegExp(`role="switch"[^>]*aria-label="${name}"`));
    }
    expect(html.indexOf("Not two weeks running</span>")).toBeLessThan(html.indexOf("Shared fresh food</span>"));
  });

  test("the points: how often, with the auto rhythm said in weeks, a rhythm added in a sheet, and the extras", () => {
    expect(html).toContain("As the library allows: about every");
    expect(html).toContain("Add a rhythm");
    expect(html).not.toContain('aria-label="Which"');
    expect(html).toContain('aria-label="Shared fresh food"');
    expect(html).toContain('aria-label="A favourite"');
    expect(html).toContain("Put the rules back as they were");
  });

  test("what the planner can see: the dinners counted, the sauce left out, the weeknight ones a link to them", () => {
    expect(html).toMatch(/Dinners<\/span>[\s\S]*?>2</);
    expect(html).toContain('aria-label="Show the recipes marked weeknight (1)"');
    expect(html).toContain('href="/recipes?week=%5B%22weeknight%22%5D"');
  });
});

test("the Settings footer names the version this build was stamped with", () => {
  const html = renderToString(<Version />);
  expect(html).toContain(`Garnish ${buildLabel()}`);
});
