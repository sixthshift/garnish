// A page read and saved with nobody to review it: the MCP connector's
// import_recipe, over the domain's Importer with a fake page fetch and a fake model, and a real database.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { expect, test } from "vitest";
import foods from "../../../src/db/models/food/repo";
import recipes from "../../../src/db/models/recipe/repo";
import tags from "../../../src/db/models/tag/repo";
import units from "../../../src/db/models/unit/repo";
import { DESCRIBE_NOTE, ImportError, Importer, type PageResponse, type Ports, SETTLE_NOTE } from "../../../src/domain/recipes/import";
import { noFacets, recipeInputSchema } from "../../../src/domain/recipes/recipe";
import { type AiClient, AiError } from "../../../src/server/ai/client";
import { styling } from "../../../src/server/ai/houseStyle";
import { importFromUrl } from "../../../src/server/import/fromUrl";
import { buildMcpServer } from "../../../src/server/mcp/tools";
import { fakeAi, useChosenModels } from "../../helpers/ai";
import { finding, formAi } from "../../helpers/restyle";
import { useTempDataDir } from "../../helpers/server";
import { correctedLine } from "../../helpers/settle";

useTempDataDir();
useChosenModels({ restyle: "fake-model" });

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

// With a model, what the recipe is comes from it; with none, nothing is guessed from the page.
test("with a model, its reading of what the recipe is is saved: its layers, and the household's tags its words say", async () => {
  tags.findOrCreate("Barbecue");
  tags.findOrCreate("Kids");
  const asked: string[] = [];
  const model: Ports["model"] = async (request) => {
    asked.push(request.schemaName);
    if (request.schemaName !== "description") throw new ImportError("failed", "only the description is answered here");
    return JSON.stringify({
      course: ["main"],
      meal: ["dinner"],
      cuisine: ["chinese", "western"],
      diet: [],
      mainIngredient: ["pork"],
      method: ["oven"],
      season: [],
      tags: [
        { tag: "Kids", quote: "kids love it" },
        { tag: "barbecue", quote: "Char siu" },
      ],
    });
  };
  const importer = new Importer({ fetchPage: page(SCHEMA_PAGE), model });
  const result = await importFromUrl(URL_, { importer, modelAvailable: true });

  expect(result.status).toBe("imported");
  if (result.status !== "imported") return;
  expect(asked).toContain("description");
  const stored = recipes.getById(result.recipe.id)!;
  expect(stored.facets).toEqual({ ...noFacets(), course: ["main"], meal: ["dinner"], cuisine: ["chinese"], mainIngredient: ["pork"], method: ["oven"] });
  // "Kids" is the household's, but nothing in the recipe says it.
  expect(stored.tags.map((tag) => tag.name)).toEqual(["Barbecue"]);
});

test("a model that cannot say what it is leaves every layer and tag empty, and says so", async () => {
  const importer = new Importer({ fetchPage: page(SCHEMA_PAGE), model: async () => "not json" });
  const result = await importFromUrl(URL_, { importer, modelAvailable: true });
  expect(result.status).toBe("imported");
  if (result.status !== "imported") return;
  expect(result.note).toContain(DESCRIBE_NOTE);
  expect(recipes.getById(result.recipe.id)!.facets).toEqual(noFacets());
});

// The lines go to the model before the save's own rule decides them.
const BELLY_PAGE = `<html><head><script type="application/ld+json">${JSON.stringify({
  "@type": "Recipe",
  name: "Braised pork belly",
  recipeIngredient: ["680 g lean, skin-on pork belly", "2 tbsp rock sugar (or granulated sugar)", "2 tbsp Extra Honey", "2 tbsp soy sauce"],
  recipeInstructions: [{ "@type": "HowToStep", text: "Braise the pork belly with the rock sugar, honey and soy sauce." }],
})}</script></head><body></body></html>`;

test("with a model, each line takes the food the model names: one of the household's, or a new one in the line's words", async () => {
  foods.create({ name: "pork belly" });
  foods.create({ name: "honey" });
  foods.create({ name: "soy sauce" });
  const asked: string[] = [];
  const model: Ports["model"] = async (request) => {
    if (request.schemaName !== "foods") throw new ImportError("failed", "only the foods are answered here");
    asked.push(request.prompt);
    return JSON.stringify({
      lines: [
        correctedLine(1, "680 g lean, skin-on pork belly", { amount: 680, unit: "gram", food: "pork belly" }),
        correctedLine(2, "2 tbsp rock sugar (or granulated sugar)", { amount: 2, unit: "tablespoon", newFood: "rock sugar" }),
        correctedLine(3, "2 tbsp Extra Honey", { amount: 2, unit: "tablespoon", food: "honey" }),
      ],
    });
  };
  const result = await importFromUrl(URL_, { importer: new Importer({ fetchPage: page(BELLY_PAGE), model }), modelAvailable: true });

  expect(result.status).toBe("imported");
  if (result.status !== "imported") return;
  expect(asked).toHaveLength(1);
  expect(asked[0]).toContain("1. 680 g lean, skin-on pork belly");
  expect(asked[0]).toContain("4. 2 tbsp soy sauce");
  expect(result.foodsCreated).toEqual(["rock sugar"]);
  expect(foods.getByName("lean")).toBeNull();
  const rows = recipes.getById(result.recipe.id)!.parts.flatMap((part) => part.ingredients);
  expect(rows.map((row) => [row.quantity, row.unit?.name, row.food?.name, row.note])).toEqual([
    [680, "gram", "pork belly", "lean, skin-on"],
    [2, "tablespoon", "rock sugar", "or granulated sugar"],
    [2, "tablespoon", "honey", "Extra"],
    [2, "tablespoon", "soy sauce", ""],
  ]);
  expect(rows[0]!.originalText).toBe("680 g lean, skin-on pork belly");
});

test("a model that cannot settle the lines leaves them to the save's own rule, and says so", async () => {
  foods.create({ name: "soy sauce" });
  const model: Ports["model"] = async (request) => {
    if (request.schemaName === "foods") return "I would say pork.";
    throw new ImportError("failed", "nothing else is answered here");
  };
  const result = await importFromUrl(URL_, { importer: new Importer({ fetchPage: page(BELLY_PAGE), model }), modelAvailable: true });

  expect(result.status).toBe("imported");
  if (result.status !== "imported") return;
  expect(result.note).toContain(SETTLE_NOTE);
  const rows = recipes.getById(result.recipe.id)!.parts.flatMap((part) => part.ingredients);
  // As with no model: a line read plainly makes its food, and "Extra Honey" stays as its text.
  expect(rows[1]!.food?.name).toBe("rock sugar");
  expect(rows[2]!.food).toBeNull();
});

test("with no model, a page's category, cuisine and keywords set no layer and no tag", async () => {
  tags.findOrCreate("Chinese");
  const html = SCHEMA_PAGE.replace(
    '"@type":"Recipe",',
    '"@type":"Recipe","recipeCategory":"Main Course","recipeCuisine":"Chinese","keywords":"easy, char siu recipe",'
  );
  expect(html).not.toBe(SCHEMA_PAGE);
  const importer = new Importer({ fetchPage: page(html), model: noModel });
  const result = await importFromUrl(URL_, { importer, modelAvailable: false });
  expect(result.status).toBe("imported");
  if (result.status !== "imported") return;
  const stored = recipes.getById(result.recipe.id)!;
  expect(stored.facets).toEqual(noFacets());
  expect(stored.tags).toEqual([]);
  expect(result.note).toBeNull();
});

test("a page that cannot be got throws the importer's error, and nothing is saved", async () => {
  const importer = new Importer({ fetchPage: page("", 404), model: noModel });
  await expect(importFromUrl(URL_, { importer, modelAvailable: false })).rejects.toBeInstanceOf(ImportError);
  expect(recipes.query({ by: "url", url: URL_ })).toHaveLength(0);
});

/** A model that is not set up: what a server with no AI answers. */
const noAi: AiClient = { ...fakeAi("never asked"), configured: () => false };

/** The connector over an in-memory transport, its importer the fake one, every scope granted; `ai` styles. */
async function connector(importer: Importer, ai: AiClient = noAi): Promise<Client> {
  const server = buildMcpServer({ scopes: ["read", "write", "delete"] }, { importer, modelAvailable: () => false, ai });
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

type Imported = {
  recipe: { id: string; parts: { name: string; ingredients: { id: string; text: string; food: string | null }[]; steps: { title: string; text: string }[] }[] };
  unmatched?: { id: string; text: string }[];
  style: string;
};

/** The char siu as a form, as a model answers it: every line in place, every fact kept. */
const CHAR_SIU_STYLED = JSON.stringify({
  parts: [
    {
      name: "",
      ingredients: [
        { line: 1, note: "cut into strips" },
        { line: 2, note: "" },
        { line: 3, note: "" },
      ],
      steps: [
        {
          title: "Marinate the pork",
          actions: [{ say: "Marinate the pork shoulder with the hoisin sauce", time: "overnight", wait: "hands-off", uses: [{ line: 1 }, { line: 2 }] }],
        },
        { title: "Roast the pork", actions: [{ say: "Roast the pork", heat: "200°C", during: "basting with the maltose", uses: [{ line: 3 }] }] },
      ],
    },
  ],
  equipment: ["a roasting rack"],
  keeping: ["The pork keeps in the fridge."],
  // The same answer read as the second question's: nothing found.
  findings: [],
});

test("import_recipe answers at once and garnish puts a fully matched recipe in the house style in the background", async () => {
  const ai = fakeAi(CHAR_SIU_STYLED);
  const client = await connector(new Importer({ fetchPage: page(SCHEMA_PAGE), model: noModel }), ai);
  const answer = (await client.callTool({ name: "import_recipe", arguments: { url: URL_, facets: { course: ["main"], cuisine: ["chinese"] } } })) as ToolAnswer;

  expect(answer.isError).toBeFalsy();
  const body = JSON.parse(answer.content[0]!.text) as Imported;
  expect(body.unmatched).toBeUndefined();
  expect(body.style).toContain("in the background");
  expect((await styling(body.recipe.id))?.styled).toBe(true);

  expect(ai.calls.map((call) => call.schemaName)).toEqual(["restyle", "form-check"]);
  const stored = recipes.getById(body.recipe.id)!;
  const [pork, hoisin, maltose] = stored.parts[0]!.ingredients.map((row) => row.id);
  expect(stored.parts[0]!.steps.map((step) => [step.title, step.text, step.ingredientIds])).toEqual([
    ["Marinate the pork", "- Marinate the pork shoulder with the hoisin sauce, overnight.", [pork, hoisin]],
    ["Roast the pork", "- Roast the pork at 200°C, basting with the maltose.", [maltose]],
  ]);
  expect(stored.parts[0]!.steps.every((step) => step.actions !== null)).toBe(true);
  expect(stored).toMatchObject({ equipment: ["a roasting rack"], keeping: ["The pork keeps in the fridge."] });
  expect(stored.facets.course).toEqual(["main"]);
  expect(stored.facets.cuisine).toEqual(["chinese"]);
  expect(recipes.ref(stored.id).authorParts()).not.toBeNull();
});

test("a rewrite that loses a fact is not saved", async () => {
  const lost = CHAR_SIU_STYLED.replace(`"heat":"200°C"`, `"heat":""`);
  const ai = formAi(lost, [[finding("The roasting temperature, 200°C, is gone.")], [finding("The roasting temperature, 200°C, is gone.")]]);
  const client = await connector(new Importer({ fetchPage: page(SCHEMA_PAGE), model: noModel }), ai);
  const body = JSON.parse(((await client.callTool({ name: "import_recipe", arguments: { url: URL_ } })) as ToolAnswer).content[0]!.text) as Imported;

  const result = await styling(body.recipe.id);
  expect(result?.styled).toBe(false);
  expect(result?.styled === false && result.reason).toContain("200");
  const stored = recipes.getById(body.recipe.id)!;
  expect(stored.parts[0]!.steps[1]!.text).toContain("200°C");
  expect(recipes.ref(stored.id).authorParts()).toBeNull();
});

test("a rewrite nobody could read against the original is not saved either, and says so", async () => {
  const ai = fakeAi(async ({ schemaName }) => {
    if (schemaName === "form-check") throw new AiError("timeout", "The model took too long to answer.");
    return CHAR_SIU_STYLED;
  });
  const client = await connector(new Importer({ fetchPage: page(SCHEMA_PAGE), model: noModel }), ai);
  const body = JSON.parse(((await client.callTool({ name: "import_recipe", arguments: { url: URL_ } })) as ToolAnswer).content[0]!.text) as Imported;
  const result = await styling(body.recipe.id);
  expect(result).toMatchObject({ styled: false, reason: expect.stringMatching(/could not be checked.*too long/) });
  expect(recipes.ref(body.recipe.id).authorParts()).toBeNull();
});

test("a recipe whose method is changed while it is being styled keeps the change, and the rewrite is dropped for one over it", async () => {
  const answers: ((text: string) => void)[] = [];
  const ai = fakeAi(({ schemaName }) =>
    schemaName === "form-check" ? Promise.resolve('{"findings":[]}') : new Promise<string>((resolve) => answers.push(resolve))
  );
  const client = await connector(new Importer({ fetchPage: page(SCHEMA_PAGE), model: noModel }), ai);
  const body = JSON.parse(((await client.callTool({ name: "import_recipe", arguments: { url: URL_ } })) as ToolAnswer).content[0]!.text) as Imported;

  await new Promise((resolve) => setTimeout(resolve, 20));
  const before = recipes.getById(body.recipe.id)!;
  const steps = before.parts[0]!.steps.map((step, i) => (i === 1 ? { ...step, text: "Roast at 220°C, basting with the maltose." } : step));
  recipes.ref(before.id).replace(recipeInputSchema.parse({ ...before, parts: [{ ...before.parts[0]!, steps }] }));
  answers[0]!(CHAR_SIU_STYLED);
  // The rewrite says 200°C, which the recipe no longer does: it is asked for again over the recipe as changed.
  await expect.poll(() => answers.length).toBe(2);
  expect(recipes.getById(before.id)!.parts[0]!.steps[1]!.text).toContain("220°C");
  expect(ai.calls.filter((call) => call.schemaName === "restyle")[1]!.prompt).toContain("220°C");
  answers[1]!(CHAR_SIU_STYLED.replace("200°C", "220°C"));

  expect((await styling(before.id))?.styled).toBe(true);
  expect(recipes.getById(before.id)!.parts[0]!.steps[1]!.text).toContain("220°C");
  expect(ai.calls.map((call) => call.schemaName)).toEqual(["restyle", "form-check", "restyle", "form-check"]);
});

test("with no model set up, the import is saved as its author wrote it and says so", async () => {
  const client = await connector(new Importer({ fetchPage: page(SCHEMA_PAGE), model: noModel }));
  const body = JSON.parse(((await client.callTool({ name: "import_recipe", arguments: { url: URL_ } })) as ToolAnswer).content[0]!.text) as Imported;

  expect(body.style).toContain("no model set up");
  expect(styling(body.recipe.id)).toBeUndefined();
  expect(recipes.getById(body.recipe.id)!.parts[0]!.steps[0]!.text).toBe("Marinate the pork shoulder overnight.");
});

/** A page whose second line names no food garnish would make with nobody to review it. */
const UNCLEAR_PAGE = SCHEMA_PAGE.replace("3 tbsp maltose", "3 tbsp of the sticky malt syrup from the Chinese grocer");

test("unmatched lines are handed back, and settling the last one starts the restyle", async () => {
  const ai = fakeAi(CHAR_SIU_STYLED);
  const client = await connector(new Importer({ fetchPage: page(UNCLEAR_PAGE), model: noModel }), ai);
  const imported = JSON.parse(((await client.callTool({ name: "import_recipe", arguments: { url: URL_ } })) as ToolAnswer).content[0]!.text) as Imported;

  expect(imported.unmatched?.map((line) => line.text)).toEqual([expect.stringContaining("malt syrup")]);
  expect(imported.style).toContain("match_ingredients");
  expect(styling(imported.recipe.id)).toBeUndefined();

  const refused = (await client.callTool({
    name: "match_ingredients",
    arguments: { recipe: imported.recipe.id, lines: [{ id: imported.unmatched![0]!.id, food: "maltose" }] },
  })) as ToolAnswer;
  expect(refused.isError).toBe(true);
  expect(refused.content[0]!.text).toContain("newFood");

  const matched = JSON.parse(
    (
      (await client.callTool({
        name: "match_ingredients",
        arguments: { recipe: imported.recipe.id, lines: [{ id: imported.unmatched![0]!.id, food: "maltose", newFood: true }] },
      })) as ToolAnswer
    ).content[0]!.text
  ) as { recipe: Imported["recipe"]; createdFoods: string[]; unmatched: unknown[]; style: string };
  expect(matched.createdFoods).toEqual(["maltose"]);
  expect(matched.unmatched).toEqual([]);
  expect(matched.style).toContain("in the background");
  const line = matched.recipe.parts[0]!.ingredients.find((row) => row.id === imported.unmatched![0]!.id)!;
  expect(line.food).toBe("maltose");
  expect(line.text).toContain("malt syrup");

  expect((await styling(imported.recipe.id))?.styled).toBe(true);
  expect(recipes.getById(imported.recipe.id)!.parts[0]!.steps[0]!.title).toBe("Marinate the pork");
});

test("style_recipe styles a recipe left with a line that names no food", async () => {
  const client = await connector(new Importer({ fetchPage: page(UNCLEAR_PAGE), model: noModel }), fakeAi(CHAR_SIU_STYLED));
  const imported = JSON.parse(((await client.callTool({ name: "import_recipe", arguments: { url: URL_ } })) as ToolAnswer).content[0]!.text) as Imported;

  const started = (await client.callTool({ name: "style_recipe", arguments: { recipe: imported.recipe.id } })) as ToolAnswer;
  expect(started.isError).toBeFalsy();
  expect(started.content[0]!.text).toContain("in the background");
  expect((await styling(imported.recipe.id))?.styled).toBe(true);
});
