// A page read and saved with nobody to review it (decisions.md row 235): the MCP connector's
// import_recipe, over the domain's Importer with a fake page fetch and a fake model, and a real database.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { expect, test } from "vitest";
import foods from "../../../src/db/models/food/repo";
import recipes from "../../../src/db/models/recipe/repo";
import units from "../../../src/db/models/unit/repo";
import { ImportError, Importer, type PageResponse } from "../../../src/domain/recipes/import";
import { importFromUrl } from "../../../src/server/import/fromUrl";
import { buildMcpServer } from "../../../src/server/mcp/tools";
import { useTempDataDir } from "../../helpers/server";

useTempDataDir();

const URL_ = "https://example.test/char-siu";

/** A page carrying a schema.org Recipe. */
const SCHEMA_PAGE = `<html><head><script type="application/ld+json">${JSON.stringify({
  "@type": "Recipe",
  name: "Char siu",
  recipeYield: "4",
  recipeIngredient: ["1 kg pork shoulder, cut into strips", "3 tbsp maltose", "2 tbsp hoisin sauce"],
  recipeInstructions: [
    { "@type": "HowToStep", text: "Marinate the pork shoulder overnight." },
    { "@type": "HowToStep", text: "Roast at 200°C, basting with the maltose." },
  ],
})}</script></head><body></body></html>`;

/** A page with no recipe data: a title and nothing else. */
const STUB_PAGE =
  '<html><head><meta property="og:title" content="Red date and apple tea"></head><body><p>Simmer red dates and apple in water for an hour.</p></body></html>';

const page =
  (html: string, status = 200) =>
  async (url: URL): Promise<PageResponse> => ({ status, url: url.href, bytes: new TextEncoder().encode(html) });
const noModel = () => Promise.reject(new ImportError("unavailable", "No model is configured."));

test("a page's recipe is saved, its foods made and its address kept", async () => {
  const importer = new Importer({ fetchPage: page(SCHEMA_PAGE), model: noModel });
  const result = await importFromUrl(URL_, { importer, modelAvailable: false });

  expect(result.status).toBe("imported");
  if (result.status !== "imported") return;
  expect(result.readBy).toBe("schema");
  expect(result.recipe.name).toBe("Char siu");
  expect(result.recipe.sourceUrl).toBe(URL_);
  const stored = recipes.getById(result.recipe.id)!;
  expect(stored.parts.flatMap((part) => part.steps)).toHaveLength(2);
  const rows = stored.parts.flatMap((part) => part.ingredients);
  expect(rows.find((row) => row.food?.name.toLowerCase().includes("pork"))).toBeDefined();
  // Every food it made is reported, and is in the household's foods now.
  expect(result.foodsCreated.length).toBeGreaterThan(0);
  const names = foods.list().map((food) => food.name);
  for (const name of result.foodsCreated) expect(names).toContain(name);
});

test("with nobody to review it, no unit is made and a line not read plainly stays as its text", async () => {
  foods.create({ name: "egg", pluralName: "eggs" });
  foods.create({ name: "capsicum", pluralName: "capsicums" });
  const unitsBefore = units.list().length;
  const html = `<html><head><script type="application/ld+json">${JSON.stringify({
    "@type": "Recipe",
    name: "Pepper steak",
    recipeIngredient: ["2 large eggs", "1 green capsicum, sliced", "1 tbsp green peppercorns", "2 tbsp brandy or cognac, warmed"],
    recipeInstructions: [{ "@type": "HowToStep", text: "Fry the steak and make the sauce." }],
  })}</script></head><body></body></html>`;
  const importer = new Importer({ fetchPage: page(html), model: noModel });
  const result = await importFromUrl(URL_, { importer, modelAvailable: false });

  expect(result.status).toBe("imported");
  if (result.status !== "imported") return;
  expect(result.unitsCreated).toEqual([]);
  expect(units.list()).toHaveLength(unitsBefore);
  // A confident line makes its food, singular, with the line's plural beside it; a phrase does not.
  expect(result.foodsCreated).toEqual(["green peppercorn"]);
  expect(foods.getByName("green peppercorn")?.pluralName).toBe("green peppercorns");
  const rows = recipes.getById(result.recipe.id)!.parts.flatMap((part) => part.ingredients);
  expect(rows.find((row) => row.food?.name === "egg")?.note).toBe("large");
  const brandy = rows.find((row) => row.originalText.startsWith("2 tbsp brandy"));
  expect(brandy?.food).toBeNull();
});

test("the same address twice is saved once, and the second answer names the first", async () => {
  const importer = new Importer({ fetchPage: page(SCHEMA_PAGE), model: noModel });
  const first = await importFromUrl(URL_, { importer, modelAvailable: false });
  const second = await importFromUrl(URL_, { importer, modelAvailable: false });

  expect(second.status).toBe("duplicate");
  if (first.status !== "imported" || second.status !== "duplicate") return;
  expect(second.existing.id).toBe(first.recipe.id);
  expect(recipes.query({ by: "url", url: URL_ })).toHaveLength(1);
});

test("a page with no recipe data is not saved without a model", async () => {
  const importer = new Importer({ fetchPage: page(STUB_PAGE), model: noModel });
  const result = await importFromUrl(URL_, { importer, modelAvailable: false });

  expect(result).toEqual({ status: "no-recipe", name: expect.any(String) });
  expect(recipes.query({ by: "url", url: URL_ })).toHaveLength(0);
});

test("with a model, a page with no recipe data is read by it and saved", async () => {
  const answer = JSON.stringify({
    name: "Red date and apple tea",
    parts: [{ name: "", ingredients: ["10 red dates", "1 apple, sliced", "1.5 l water"], steps: ["Simmer the red dates and apple in the water for an hour."] }],
  });
  const importer = new Importer({ fetchPage: page(STUB_PAGE), model: async () => answer });
  const result = await importFromUrl(URL_, { importer, modelAvailable: true });

  expect(result.status).toBe("imported");
  if (result.status !== "imported") return;
  expect(result.readBy).toBe("ai");
  expect(recipes.getById(result.recipe.id)!.parts.flatMap((part) => part.ingredients)).toHaveLength(3);
});

test("a page that cannot be got throws the importer's error, and nothing is saved", async () => {
  const importer = new Importer({ fetchPage: page("", 404), model: noModel });
  await expect(importFromUrl(URL_, { importer, modelAvailable: false })).rejects.toBeInstanceOf(ImportError);
  expect(recipes.query({ by: "url", url: URL_ })).toHaveLength(0);
});

/** The connector over an in-memory transport, its importer the fake one, every scope granted. */
async function connector(importer: Importer): Promise<Client> {
  const server = buildMcpServer({ scopes: ["read", "write", "delete"] }, { importer, modelAvailable: () => false });
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await server.connect(serverSide);
  const client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(clientSide);
  return client;
}

type ToolAnswer = { isError?: boolean; content: { type: string; text: string }[] };

test("import_recipe answers the stored recipe and the foods it made", async () => {
  const client = await connector(new Importer({ fetchPage: page(SCHEMA_PAGE), model: noModel }));
  const answer = (await client.callTool({ name: "import_recipe", arguments: { url: URL_ } })) as ToolAnswer;

  expect(answer.isError).toBeFalsy();
  const body = JSON.parse(answer.content[0]!.text) as { recipe: { id: string; name: string }; createdFoods: string[]; readBy: string };
  expect(body.recipe.name).toBe("Char siu");
  expect(body.createdFoods.length).toBeGreaterThan(0);
  expect(body.readBy).toBe("the page's own recipe data");

  const again = JSON.parse(((await client.callTool({ name: "import_recipe", arguments: { url: URL_ } })) as ToolAnswer).content[0]!.text) as {
    alreadyHere: { id: string };
  };
  expect(again.alreadyHere.id).toBe(body.recipe.id);
});

test("import_recipe refuses a page it cannot read with a way on: create_recipe", async () => {
  const client = await connector(new Importer({ fetchPage: page(STUB_PAGE), model: noModel }));
  const answer = (await client.callTool({ name: "import_recipe", arguments: { url: URL_ } })) as ToolAnswer;

  expect(answer.isError).toBe(true);
  expect(answer.content[0]!.text).toContain("create_recipe");
});
