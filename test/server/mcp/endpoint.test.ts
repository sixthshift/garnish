// /api/mcp end to end: the SDK's own client, a real token, the tools over a real migrated database.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { beforeEach, expect, test, vi } from "vitest";
import definitions from "../../../src/db/models/ingredientDefinition/repo";
import mcp from "../../../src/db/models/mcp/repo";
import plan from "../../../src/db/models/plan/repo";
import recipes from "../../../src/db/models/recipe/repo";
import shopping from "../../../src/db/models/shopping/repo";
import units from "../../../src/db/models/unit/repo";
import { planEntryInputSchema } from "../../../src/domain/plan/plan";
import { recipeInputSchema } from "../../../src/domain/recipes/recipe";
import { handleMcp } from "../../../src/server/api/mcp";
import { hashSecret } from "../../../src/server/mcp/oauth/tokens";
import * as safety from "../../../src/server/mcp/safety";
import { useTempDataDir } from "../../helpers/server";

const temp = useTempDataDir({ starterDefinitions: true });
const ORIGIN = "https://garnish.example";
const ENDPOINT = `${ORIGIN}/api/mcp`;

beforeEach(() => {
  safety.resetSafetyBackups();
});

/** A token under a grant of `scope`, as the token endpoint would have issued it. */
function grantToken(scope: string): string {
  const client = mcp.registerClient({ name: "Claude", redirectUris: ["https://claude.ai/api/mcp/auth_callback"], secretHash: null });
  const grant = mcp.createGrant(client.id, scope);
  const token = `gat_test_${scope.replaceAll(" ", "_")}`;
  mcp.storeToken({ hash: hashSecret(token), grantId: grant.id, kind: "access", resource: ENDPOINT, expiresAt: "2999-01-01T00:00:00.000Z" });
  return token;
}

async function connect(token: string): Promise<Client> {
  const client = new Client({ name: "test", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(new URL(ENDPOINT), {
    fetch: (url, init) => handleMcp(new Request(url, init)),
    requestInit: { headers: { authorization: `Bearer ${token}` } },
  });
  await client.connect(transport);
  return client;
}

/** A tool's JSON answer, or its refusal text. */
async function call(client: Client, name: string, args: Record<string, unknown> = {}) {
  const result = (await client.callTool({ name, arguments: args })) as { isError?: boolean; content: { type: string; text: string }[] };
  const text = result.content[0]!.text;
  return result.isError ? { error: text } : JSON.parse(text);
}

test("without a token, the 401 that starts the OAuth flow, naming the address the request reached", async () => {
  const response = await handleMcp(new Request(ENDPOINT, { method: "POST", body: "{}", headers: { "content-type": "application/json" } }));
  expect(response.status).toBe(401);
  expect(response.headers.get("www-authenticate")).toContain(`resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource/api/mcp"`);
});

test("a read-only connection sees only the read tools", async () => {
  const client = await connect(grantToken("read"));
  const names = (await client.listTools()).tools.map((tool) => tool.name);
  expect(names).toContain("search_recipes");
  expect(names).not.toContain("create_recipe");
  expect(names).not.toContain("delete_recipe");
  expect(client.getInstructions()).toContain("A recipe is an ordered list of parts");
  await client.close();
});

test("an assistant is told to write plain steps and leave the form to garnish, and is offered no statements to follow", async () => {
  const client = await connect(grantToken("read write delete"));
  const { tools } = await client.listTools();
  const instructions = client.getInstructions()!;
  expect(instructions).toContain("write the method as plain steps; garnish lays it out in the household's form after saving");
  // Every tool the instructions name is one it has.
  const names = tools.map((tool) => tool.name);
  expect(names).not.toContain("get_house_style");
  for (const [name] of instructions.matchAll(/\b(?:get|list|search|create|update|delete|import|match|style|add)_[a-z_]+\b/g)) expect(names).toContain(name);
  expect(JSON.stringify(tools) + instructions).not.toMatch(/get_house_style|statement/);
  await client.close();
});

test("get_recipe gives the gear and the keeping, and a write that says nothing of them leaves them", async () => {
  const { id } = recipes.create(
    recipeInputSchema.parse({
      name: "Sourdough",
      equipment: ["a Dutch oven with a lid"],
      keeping: ["Three days in a paper bag."],
      parts: [{ steps: [{ text: "Bake for 40 minutes." }] }],
    })
  );
  const lists = { equipment: ["a Dutch oven with a lid"], keeping: ["Three days in a paper bag."] };
  const client = await connect(grantToken("read write"));
  const read = await call(client, "get_recipe", { recipe: id });
  expect(read).toMatchObject(lists);
  expect((await client.listTools()).tools.find((tool) => tool.name === "get_recipe")?.description).toMatch(/\(equipment\).*\(keeping/);

  expect((await call(client, "update_recipe", { id, description: "Slow." })).recipe).toMatchObject({ description: "Slow.", ...lists });
  // Read only: sent, they are not a field a write takes.
  const parts = [{ id: read.parts[0].id, steps: ["Bake for 45 minutes."] }];
  expect((await call(client, "update_recipe", { id, parts, equipment: [], keeping: ["A week."] })).recipe).toMatchObject(lists);
  expect(recipes.getById(id)).toMatchObject(lists);
  expect((await call(client, "create_recipe", { name: "Toast", parts: [{}] })).recipe).toMatchObject({ equipment: [], keeping: [] });
  await client.close();
});

test("create, find, read, change, shop for and delete a recipe", async () => {
  const client = await connect(grantToken("read write delete"));
  const tools = (await client.listTools()).tools;
  expect(tools.find((tool) => tool.name === "delete_recipe")?.annotations?.destructiveHint).toBe(true);

  const created = await call(client, "create_recipe", {
    name: "Spring onion pancakes",
    servings: 2,
    tags: ["Weeknight"],
    parts: [
      {
        name: "",
        ingredients: ["250 g plain flour", "4 spring onions, thinly sliced", "1 tbsp doenjang"],
        steps: ["Mix the flour with water.", "Fold in the spring onions."],
      },
      { name: "Dipping sauce", ingredients: ["2 tbsp soy sauce"], steps: ["Stir together."] },
    ],
  });
  expect(created.error).toBeUndefined();
  expect(created.createdIngredients).toEqual(["doenjang"]);
  expect(created.recipe.parts[0].ingredients.map((row: { ingredient: string | null }) => row.ingredient)).toEqual(["plain flour", "spring onion", "doenjang"]);

  const found = await call(client, "search_recipes", { query: "pancake" });
  expect(found.recipes.map((row: { name: string }) => row.name)).toEqual(["Spring onion pancakes"]);

  const read = await call(client, "get_recipe", { recipe: found.recipes[0].slug });
  expect(read.parts).toHaveLength(2);
  expect(read.parts[0].steps[1].uses).toEqual([read.parts[0].ingredients[1].id]);

  const changed = await call(client, "update_recipe", { id: read.id, servings: 4, description: "Crisp and chewy." });
  expect(changed.recipe).toMatchObject({ servings: 4, description: "Crisp and chewy.", name: "Spring onion pancakes" });
  expect(changed.recipe.parts).toEqual(read.parts);

  expect(await call(client, "add_to_shopping_list", { recipe: read.id, lines: ["dishwasher tablets"] })).toMatchObject({ added: 5 });
  const list = await call(client, "get_shopping_list");
  expect(list.items.map((item: { text: string }) => item.text)).toContain("dishwasher tablets");

  expect(await call(client, "add_to_meal_plan", { date: "2026-10-27", recipe: read.id, meal: "dinner" })).toMatchObject({
    recipe: "Spring onion pancakes",
    meal: "dinner",
  });

  const deleted = await call(client, "delete_recipe", { id: read.id });
  expect(deleted.deleted).toBe("Spring onion pancakes");
  expect(existsSync(join(temp.dir, "backups", deleted.backup))).toBe(true);
  expect(await call(client, "get_recipe", { recipe: read.id })).toMatchObject({ error: expect.stringContaining("search_recipes") });
  await client.close();
});

test("delete_recipe reports a recipe removed while the backup was running", async () => {
  const recipe = recipes.create(recipeInputSchema.parse({ name: "Loaf", parts: [{ name: "" }] }));
  const client = await connect(grantToken("read delete"));
  const backup = vi.spyOn(safety, "backupBeforeDelete").mockImplementationOnce(async () => {
    recipes.remove(recipe.id);
    return null;
  });
  try {
    const result = await call(client, "delete_recipe", { id: recipe.id });
    expect(result.error).toContain("disappeared");
  } finally {
    backup.mockRestore();
    await client.close();
  }
});

test("a bad write is refused with the reason, and nothing is saved", async () => {
  const client = await connect(grantToken("read write"));
  const result = await call(client, "update_recipe", { id: "nope", name: "X" });
  expect(result.error).toContain('No recipe has the id or slug "nope"');
  expect(readdirSync(temp.dir)).not.toContain("backups");
  await client.close();
});

test("facets are written through the connector, filtered by in search_recipes, and carried in its summaries", async () => {
  const client = await connect(grantToken("read write"));
  await call(client, "create_recipe", { name: "Salsa verde", facets: { course: ["sauce"], cuisine: ["italian"] }, parts: [{}] });
  await call(client, "create_recipe", { name: "Green curry", facets: { course: ["main"], cuisine: ["thai"] }, parts: [{}] });
  await call(client, "create_recipe", { name: "Pad see ew", facets: { course: ["main"], cuisine: ["thai"], diet: ["vegetarian"] }, parts: [{}] });
  const names = async (args: Record<string, unknown>) => (await call(client, "search_recipes", args)).recipes.map((row: { name: string }) => row.name).sort();
  expect(await names({ course: ["main"] })).toEqual(["Green curry", "Pad see ew"]);
  expect(await names({ course: ["main", "sauce"], cuisine: ["italian"] })).toEqual(["Salsa verde"]);
  expect(await names({ cuisine: ["thai"], diet: ["vegetarian"] })).toEqual(["Pad see ew"]);
  const [summary] = (await call(client, "search_recipes", { query: "Salsa" })).recipes;
  expect(summary.facets).toMatchObject({ course: ["sauce"], cuisine: ["italian"], diet: [] });
  const refused = (await client.callTool({ name: "search_recipes", arguments: { course: ["chutney"] } })) as { isError?: boolean };
  expect(refused.isError).toBe(true);
  await client.close();
});

test("add_to_shopping_list makes the recipe with the options it is told to choose, by name", async () => {
  const gram = units.findOrCreate("gram");
  const mozzarella = definitions.findOrCreate("mozzarella");
  const ricotta = definitions.findOrCreate("ricotta");
  const lasagne = recipes.create(
    recipeInputSchema.parse({
      name: "Lasagne",
      recipeServings: 4,
      parts: [
        {
          name: "",
          ingredients: [
            {
              quantity: 250,
              unit: gram,
              definition: mozzarella,
              alternatives: [{ planPicks: true, items: [{ quantity: 300, unit: gram, definition: ricotta }] }],
            },
          ],
        },
      ],
    })
  );
  const client = await connect(grantToken("read write"));

  const read = await call(client, "get_recipe", { recipe: lasagne.slug });
  expect(read.parts[0].ingredients[0]).toMatchObject({ ingredient: "mozzarella", options: ["ricotta"] });

  expect(await call(client, "add_to_shopping_list", { recipe: lasagne.slug, servings: 8, choose: ["Ricotta"] })).toEqual({ added: 1 });
  expect((await call(client, "get_shopping_list")).items.map((item: { text: string }) => item.text)).toEqual(["600 g ricotta"]);

  expect((await call(client, "add_to_shopping_list", { recipe: lasagne.slug, choose: ["burrata"] })).error).toContain('"burrata" is not an option');
  await client.close();
});

test("add_to_shopping_list adds a recipe with no servings as written, and says so rather than claiming the servings", async () => {
  const gram = units.findOrCreate("gram");
  const loaf = recipes.create(
    recipeInputSchema.parse({
      name: "Loaf",
      recipeServings: 0,
      parts: [{ name: "", ingredients: [{ quantity: 500, unit: gram, definition: definitions.findOrCreate("bread flour") }] }],
    })
  );
  const client = await connect(grantToken("read write"));

  const answer = await call(client, "add_to_shopping_list", { recipe: loaf.slug, servings: 8 });
  expect(answer).toMatchObject({ added: 1, note: "Loaf has no servings recorded, so its ingredients were added as written, not scaled to 8." });
  const [line] = shopping.list();
  expect(line).toMatchObject({ quantity: 500 });
  expect(line!.sources[0]!.servings).toBeNull();
  await client.close();
});

test("add_plan_to_shopping_list puts a planned week on the list once, as the app's button does", async () => {
  const gram = units.findOrCreate("gram");
  const tart = recipes.create(
    recipeInputSchema.parse({
      name: "Tart",
      recipeServings: 4,
      parts: [{ name: "", ingredients: [{ quantity: 200, unit: gram, definition: definitions.findOrCreate("plain flour") }] }],
    })
  );
  plan.add(planEntryInputSchema.parse({ date: "2026-10-27", recipeId: tart.id, text: tart.name, servings: 8 }));
  plan.add(planEntryInputSchema.parse({ date: "2026-10-28", text: "Dinner at Mum's" }));
  const client = await connect(grantToken("read write"));

  expect(await call(client, "add_plan_to_shopping_list", { week: "2026-10-29" })).toEqual({ added: 1, meals: 1, skipped: 0 });
  expect((await call(client, "get_shopping_list")).items.map((item: { text: string }) => item.text)).toEqual(["400 g plain flour"]);

  const twice = await call(client, "add_plan_to_shopping_list", { week: "2026-10-29" });
  expect(twice).toMatchObject({ added: 0, meals: 0, skipped: 1, note: expect.stringContaining("again: true") });
  expect(await call(client, "add_plan_to_shopping_list", { week: "2026-10-29", again: true })).toEqual({ added: 1, meals: 1, skipped: 0 });
  expect((await call(client, "get_shopping_list")).items.map((item: { text: string }) => item.text)).toEqual(["800 g plain flour"]);
  await client.close();
});

test("an assistant's change is built on the recipe as stored: fields it leaves out keep an app edit made since it read; parts it sends replace every part", async () => {
  const client = await connect(grantToken("read write"));
  const created = await call(client, "create_recipe", {
    name: "Pumpkin soup",
    parts: [{ name: "", ingredients: ["1 kg pumpkin"], steps: ["Roast the pumpkin.", "Blend until smooth."] }],
  });
  const read = await call(client, "get_recipe", { recipe: created.recipe.id });

  // The household edits the recipe in the app after the assistant read it.
  const stored = recipes.getById(read.id)!;
  const edited = structuredClone(stored);
  edited.description = "Edited in the app.";
  edited.parts[0]!.steps[0]!.text = "Roast the pumpkin at 200°C for 40 minutes.";
  recipes.ref(read.id).replace(recipeInputSchema.parse(edited));

  // A change that sends only a name keeps the app's edit: nothing is refused for being stale.
  const renamed = await call(client, "update_recipe", { id: read.id, name: "Roast pumpkin soup" });
  expect(renamed.error).toBeUndefined();
  expect(renamed.recipe).toMatchObject({ name: "Roast pumpkin soup", description: "Edited in the app." });
  expect(renamed.recipe.parts[0].steps[0].text).toBe("Roast the pumpkin at 200°C for 40 minutes.");

  // Parts sent from the stale read replace every part: the app's step edit goes back to what the assistant saw.
  const parts = read.parts.map(
    (part: { id: string; name: string; ingredients: { id: string; text: string }[]; steps: { id: string; title: string; text: string }[] }) => ({
      id: part.id,
      name: part.name,
      ingredients: part.ingredients.map((row) => ({ id: row.id, text: row.text })),
      steps: part.steps.map((step) => ({ id: step.id, title: step.title, text: step.text })),
    })
  );
  const replaced = await call(client, "update_recipe", { id: read.id, parts });
  expect(replaced.error).toBeUndefined();
  expect(replaced.recipe.parts[0].steps[0].text).toBe("Roast the pumpkin.");
  expect(replaced.recipe).toMatchObject({ name: "Roast pumpkin soup", description: "Edited in the app." });
  await client.close();
});
