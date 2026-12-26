// A page read and saved with nobody to review it: the MCP connector's
// import_recipe, over the domain's Importer with a fake page fetch and a fake model, and a real database.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { expect, test } from "vitest";
import diagnostics from "../../../src/db/models/diagnostic/repo";
import definitions from "../../../src/db/models/ingredientDefinition/repo";
import recipes from "../../../src/db/models/recipe/repo";
import tags from "../../../src/db/models/tag/repo";
import units from "../../../src/db/models/unit/repo";
import { ImportError, Importer, type PageResponse } from "../../../src/domain/recipes/import";
import { noFacets, recipeInputSchema } from "../../../src/domain/recipes/recipe";
import { type AiClient, AiError } from "../../../src/server/ai/client";
import { styling } from "../../../src/server/ai/houseStyle";
import { importFromUrl } from "../../../src/server/import/fromUrl";
import { buildMcpServer } from "../../../src/server/mcp/tools";
import { fakeAi, useChosenModels } from "../../helpers/ai";
import { answeredAction, answeredPart, finding, interpretedPart } from "../../helpers/restyle";
import { useTempDataDir } from "../../helpers/server";
import { correctedLine } from "../../helpers/settle";

useTempDataDir();
useChosenModels({ import: "fake-model", restyle: "fake-model" });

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

test("a page's recipe is saved, its ingredients made and its address kept", async () => {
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
  expect(rows.find((row) => row.definition?.name.toLowerCase().includes("pork"))).toBeDefined();
  // Every definition it made is reported, and is in the household's definitions now.
  expect(result.definitionsCreated.length).toBeGreaterThan(0);
  const names = definitions.list().map((definition) => definition.name);
  for (const name of result.definitionsCreated) expect(names).toContain(name);
});

test("with nobody to review it, no unit is made and a line not read plainly stays as its text", async () => {
  definitions.create({ name: "egg", pluralName: "eggs" });
  definitions.create({ name: "capsicum", pluralName: "capsicums" });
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
  // A confident line makes its definition, singular, with the line's plural beside it; a phrase does not.
  expect(result.definitionsCreated).toEqual(["green peppercorn"]);
  expect(definitions.getByName("green peppercorn")?.pluralName).toBe("green peppercorns");
  const rows = recipes.getById(result.recipe.id)!.parts.flatMap((part) => part.ingredients);
  expect(rows.find((row) => row.definition?.name === "egg")?.note).toBe("large");
  const brandy = rows.find((row) => row.originalText.startsWith("2 tbsp brandy"));
  expect(brandy?.definition).toBeNull();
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

test("with a model still to read it, the page is saved in its own words: no ingredient made, no layer set", async () => {
  definitions.create({ name: "maltose" });
  const importer = new Importer({ fetchPage: page(SCHEMA_PAGE.replace("1 kg", "2 lb")), model: noModel });
  const result = await importFromUrl(URL_, { importer, modelAvailable: true });

  expect(result.status).toBe("imported");
  if (result.status !== "imported") return;
  expect(result).toMatchObject({ definitionsCreated: [], toRead: { from: "schema" } });
  expect(definitions.getByName("pork shoulder")).toBeNull();
  const stored = recipes.getById(result.recipe.id)!;
  expect(stored.facets).toEqual(noFacets());
  expect(stored.parts[0]!.ingredients.map((row) => [row.originalText, row.definition?.name ?? null])).toEqual([
    ["2 lb pork shoulder, cut into strips", null],
    ["3 tbsp maltose", "maltose"],
    ["2 tbsp hoisin sauce", null],
  ]);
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
  expect(result.toRead).toBeNull();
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
  const server = buildMcpServer({ scopes: ["read", "write", "delete"] }, { importer, ai });
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await server.connect(serverSide);
  const client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(clientSide);
  return client;
}

type ToolAnswer = { isError?: boolean; content: { type: string; text: string }[] };

test("import_recipe answers the stored recipe and the ingredients it made", async () => {
  const client = await connector(new Importer({ fetchPage: page(SCHEMA_PAGE), model: noModel }));
  const answer = (await client.callTool({ name: "import_recipe", arguments: { url: URL_ } })) as ToolAnswer;

  expect(answer.isError).toBeFalsy();
  const body = JSON.parse(answer.content[0]!.text) as { recipe: { id: string; name: string }; createdIngredients: string[]; readBy: string };
  expect(body.recipe.name).toBe("Char siu");
  expect(body.createdIngredients.length).toBeGreaterThan(0);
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
  recipe: {
    id: string;
    parts: { name: string; ingredients: { id: string; text: string; ingredient: string | null }[]; steps: { title: string; text: string }[] }[];
  };
  unmatched?: { id: string; text: string }[];
  reading?: string;
  style?: string;
};
const call = async (client: Client, name: string, args: Record<string, unknown>) => (await client.callTool({ name, arguments: args })) as ToolAnswer;
const body = (answer: ToolAnswer) => JSON.parse(answer.content[0]!.text) as Imported;

/** The page as an American would write it: a pound, a °F, and a line of two definitions. */
const AMERICAN_PAGE = SCHEMA_PAGE.replace("1 kg pork", "2 lb pork")
  .replace("2 tbsp hoisin sauce", "2 tbsp each hoisin sauce and honey")
  .replace("200°C", "400°F");

const said = (id: number, line: number, text: string, amount: number, unit: string, ingredient: string, note = "") => ({
  id,
  ...correctedLine(line, text, { amount, unit, ingredient, isNew: true, note }),
});
const HOISIN = "2 tbsp each hoisin sauce and honey";
/** The whole recipe as a model answers it. */
const READ = {
  parts: [
    interpretedPart(
      "Marinade",
      [said(3, 3, HOISIN, 2, "tablespoon", "hoisin sauce"), said(4, 3, HOISIN, 2, "tablespoon", "honey")],
      ["Mix the marinade", answeredAction("Mix the hoisin sauce with the honey", { uses: [{ line: 3 }, { line: 4 }] })]
    ),
    interpretedPart(
      "Pork",
      [
        said(1, 1, "2 lb pork shoulder, cut into strips", 2, "pound", "pork shoulder", "cut into strips"),
        {
          ...said(2, 2, "3 tbsp maltose", 3, "tablespoon", "maltose"),
          alternatives: [{ items: [{ amount: 0, unit: "", ingredient: "golden syrup", isNew: true }], note: "" }],
        },
      ],
      [
        "Roast the pork",
        answeredAction("Roast the pork shoulder", { heat: "{400 fahrenheit}", during: "basting with the maltose", uses: [{ line: 1 }, { line: 2 }] }),
      ]
    ),
  ],
  equipment: ["a roasting rack"],
  keeping: [],
  dish: {
    course: ["main"],
    meal: ["dinner"],
    cuisine: ["chinese"],
    diet: [],
    mainIngredient: ["pork"],
    method: ["oven"],
    season: [],
    tags: ["roast"],
  },
};
/** A model that answers the whole recipe, once `wait` has passed, and finds `found` in it each time it reads it back. */
const reader = (found: object[] = [], wait: Promise<unknown> = Promise.resolve(), answer: object = READ) =>
  fakeAi(async ({ schemaName }) => {
    if (schemaName === "form-check") return JSON.stringify({ findings: found });
    await wait;
    return JSON.stringify(answer);
  });
const american = (ai: AiClient) => connector(new Importer({ fetchPage: page(AMERICAN_PAGE), model: noModel }), ai);

test("import_recipe answers at once with the page's own words, and garnish then reads the whole recipe over them", async () => {
  tags.findOrCreate("Roast");
  let finish: (value?: unknown) => void = () => {};
  const ai = reader([], new Promise((resolve) => (finish = resolve)));
  const client = await american(ai);
  const answer = body(await call(client, "import_recipe", { url: URL_, facets: { course: ["side"] } }));
  expect(answer.reading).toContain("in the background");
  expect(answer).not.toHaveProperty("unmatched");
  expect(answer.recipe.parts[0]!.steps.at(-1)!.text).toContain("400°F");
  const { id } = answer.recipe;

  // For as long as it reads, get_recipe says so, and nobody settles a line that is about to be read.
  expect(body(await call(client, "get_recipe", { recipe: id })) as object).toHaveProperty("reading");
  const lines = [{ id: answer.recipe.parts[0]!.ingredients[0]!.id, ingredient: "pork", newIngredient: true }];
  const refused = await call(client, "match_ingredients", { recipe: id, lines });
  expect(refused).toMatchObject({ isError: true, content: [{ text: expect.stringContaining("still reading") }] });

  finish();
  expect(await styling(id)).toMatchObject({ styled: true });
  expect(ai.calls.map((asked) => asked.schemaName)).toEqual(["interpret", "form-check"]);
  const stored = recipes.getById(id)!;
  expect(stored.parts[1]!.ingredients[1]!.alternatives).toMatchObject([
    { planPicks: false, items: [{ quantity: null, definition: { name: "golden syrup" } }] },
  ]);
  expect(stored.parts.map((part) => [part.name, part.ingredients.map((row) => [row.quantity, row.unit?.name, row.definition?.name])])).toEqual([
    [
      "Marinade",
      [
        [2, "tablespoon", "hoisin sauce"],
        [2, "tablespoon", "honey"],
      ],
    ],
    [
      "Pork",
      [
        [910, "gram", "pork shoulder"],
        [3, "tablespoon", "maltose"],
      ],
    ],
  ]);
  expect(stored.parts[1]!.steps[0]!.text).toBe("- Roast the pork shoulder at 204°C, basting with the maltose.");
  expect(stored.equipment).toEqual(["a roasting rack"]);
  // The layer the assistant sent is its own; the rest are the model's.
  expect(stored.facets).toEqual({ ...noFacets(), course: ["side"], meal: ["dinner"], cuisine: ["chinese"], mainIngredient: ["pork"], method: ["oven"] });
  expect(stored.tags.map((tag) => tag.name)).toEqual(["Roast"]);
  expect(body(await call(client, "get_recipe", { recipe: id })) as object).not.toHaveProperty("reading");

  // Restore goes back to the author's words and pounds.
  const restored = recipes.ref(id).restore()!;
  expect(restored.parts[0]!.steps.map((step) => step.text)).toEqual(["Marinate the pork shoulder overnight.", "Roast at 400°F, basting with the maltose."]);
  expect(restored.parts[0]!.ingredients[0]).toMatchObject({ quantity: 2, unit: { name: "pound" } });
});

const NOTED = "1. Use shoulder, not loin. 2. Freezes for 3 months.";
const LEFT = { title: "The cut", text: "Use shoulder, not loin." };
/** The page with notes under its recipe, and a model that leaves one of them. */
const noted = (found: object[] = [], wait?: Promise<unknown>) => {
  const html = AMERICAN_PAGE.replace("<body>", `<body><div class="wprm-recipe-notes">${NOTED}</div>`);
  const ai = reader(found, wait, { ...READ, keeping: ["Freezes for 3 months."], notes: [LEFT] });
  return connector(new Importer({ fetchPage: page(html), model: noModel }), ai);
};
const notesOf = (id: string) => recipes.getById(id)!.notes.map(({ title, text }) => ({ title, text }));

test("the page's notes are saved whole, then shared out by the reading; Restore brings them back", async () => {
  const { id } = body(await call(await noted(), "import_recipe", { url: URL_ })).recipe;
  expect(notesOf(id)).toEqual([{ title: "", text: NOTED }]);
  expect(await styling(id)).toMatchObject({ styled: true });
  expect(notesOf(id)).toEqual([LEFT]);
  expect(recipes.getById(id)!.keeping).toEqual(["Freezes for 3 months."]);
  recipes.ref(id).restore();
  expect(notesOf(id)).toEqual([{ title: "", text: NOTED }]);
});

test("the notes stay whole when the method is not saved, or when one was written meanwhile", async () => {
  const refused = body(await call(await noted([finding("The marinade is gone.")]), "import_recipe", { url: URL_ })).recipe.id;
  await styling(refused);
  expect(notesOf(refused)).toEqual([{ title: "", text: NOTED }]);
  recipes.remove(refused);

  let finish: (value?: unknown) => void = () => {};
  const { id } = body(await call(await noted([], new Promise((resolve) => (finish = resolve))), "import_recipe", { url: URL_ })).recipe;
  const before = recipes.getById(id)!;
  const own = { title: "Ours", text: "Half the maltose." };
  recipes.ref(id).replace(recipeInputSchema.parse({ ...before, notes: [...before.notes, own] }));
  finish();
  expect(await styling(id)).toMatchObject({ styled: true });
  expect(notesOf(id)).toEqual([{ title: "", text: NOTED }, own]);
});

test("a method the review still objects to is not saved: the lines and the labels are, over the author's steps", async () => {
  const client = await american(reader([finding("The overnight marinade is gone.")]));
  const { id } = body(await call(client, "import_recipe", { url: URL_ })).recipe;
  expect(await styling(id)).toMatchObject({ styled: false, reason: expect.stringContaining("overnight") });
  const stored = recipes.getById(id)!;
  expect(stored.parts[0]!.steps.map((step) => step.text)).toEqual(["Marinate the pork shoulder overnight.", "Roast at 400°F, basting with the maltose."]);
  expect(stored.parts[0]!.ingredients.map((row) => row.definition?.name)).toEqual(["pork shoulder", "maltose", "hoisin sauce", "honey"]);
  expect(stored.facets.cuisine).toEqual(["chinese"]);
  expect(recipes.ref(id).authorParts()).toBeNull();
  expect(diagnostics.list().some(({ message }) => message.includes("does not say what its author said"))).toBe(true);
});

test("a change made while it is being read wins over the lines and the method; a rating or a tag costs nothing", async () => {
  let finish: (value?: unknown) => void = () => {};
  const ai = reader([], new Promise((resolve) => (finish = resolve)));
  const client = await american(ai);
  const { id } = body(await call(client, "import_recipe", { url: URL_ })).recipe;
  const before = recipes.getById(id)!;
  const steps = before.parts[0]!.steps.map((step, i) => (i === 1 ? { ...step, text: "Roast at 220°C, basting with the maltose." } : step));
  recipes.ref(id).replace(recipeInputSchema.parse({ ...before, parts: [{ ...before.parts[0]!, steps }] }));
  recipes.ref(id).rate(4);
  finish();
  await styling(id);
  // The method alone is asked for again, over the recipe as it was changed.
  const asked = ai.calls.filter(({ schemaName }) => schemaName === "restyle");
  expect(asked[0]!.prompt).toContain("220°C");
  const stored = recipes.getById(id)!;
  expect(stored.parts.flatMap((part) => part.ingredients)).toHaveLength(3);
  expect(stored).toMatchObject({ rating: 4, facets: { cuisine: ["chinese"] } });
});

test("a rating given while it is being read is kept with what was read", async () => {
  let finish: (value?: unknown) => void = () => {};
  const client = await american(reader([], new Promise((resolve) => (finish = resolve))));
  const { id } = body(await call(client, "import_recipe", { url: URL_ })).recipe;
  recipes.ref(id).rate(5);
  finish();
  expect(await styling(id)).toMatchObject({ styled: true });
  expect(recipes.getById(id)).toMatchObject({ rating: 5, parts: [{ name: "Marinade" }, { name: "Pork" }] });
});

test("a recipe deleted while it is being read stays deleted, and its ingredients are not made", async () => {
  let finish: (value?: unknown) => void = () => {};
  const client = await american(reader([], new Promise((resolve) => (finish = resolve))));
  const { id } = body(await call(client, "import_recipe", { url: URL_ })).recipe;
  recipes.remove(id);
  finish();
  expect(await styling(id)).toMatchObject({ styled: false });
  expect(recipes.getById(id)).toBeNull();
  expect(definitions.getByName("maltose")).toBeNull();
});

/** The char siu's method in the form, asked for by itself. */
const METHOD_ALONE = {
  parts: [
    answeredPart(
      "",
      [
        [1, "cut into strips"],
        [2, ""],
        [3, ""],
      ],
      ["Roast the pork", answeredAction("Roast the pork shoulder", { heat: "200°C", uses: [{ line: 1 }] })]
    ),
  ],
  equipment: [],
  keeping: [],
};

test("a model that cannot read it whole leaves the rules' reading, says so in Diagnostics, and the method is tried alone", async () => {
  const ai = fakeAi(async ({ schemaName }) => {
    if (schemaName === "interpret") throw new AiError("timeout", "The model took too long to answer.");
    return JSON.stringify(schemaName === "form-check" ? { findings: [] } : METHOD_ALONE);
  });
  const client = await connector(new Importer({ fetchPage: page(SCHEMA_PAGE), model: noModel }), ai);
  const { id } = body(await call(client, "import_recipe", { url: URL_ })).recipe;
  expect(await styling(id)).toMatchObject({ styled: true });
  expect(ai.calls.map((asked) => asked.schemaName)).toEqual(["interpret", "restyle", "form-check"]);
  const stored = recipes.getById(id)!;
  // As with no model: a line read plainly makes its definition, and nothing is guessed of the dish.
  expect(stored.parts[0]!.ingredients.map((row) => row.definition?.name)).toEqual(["pork shoulder", "maltose", "hoisin sauce"]);
  expect(stored.facets).toEqual(noFacets());
  expect(stored.parts[0]!.steps[0]!.text).toBe("- Roast the pork shoulder at 200°C.");
  expect(diagnostics.list().some(({ message }) => message.includes("was not read whole: The model took too long"))).toBe(true);
});

test("a page with no recipe data is read out of its text first, then whole", async () => {
  const text = JSON.stringify({ name: "Char siu", parts: [{ name: "", ingredients: ["3 tbsp maltose"], steps: ["Warm the maltose."] }] });
  const whole = {
    ...READ,
    parts: [
      interpretedPart(
        "",
        [said(1, 1, "3 tbsp maltose", 3, "tablespoon", "maltose")],
        ["Warm the maltose", answeredAction("Warm the maltose", { uses: [{ line: 1 }] })]
      ),
    ],
  };
  const client = await connector(new Importer({ fetchPage: page(STUB_PAGE), model: async () => text }), reader([], undefined, whole));
  const { id } = body(await call(client, "import_recipe", { url: URL_ })).recipe;
  expect(await styling(id)).toMatchObject({ styled: true });
  expect(recipes.getById(id)!.parts[0]!.steps[0]!.text).toBe("- Warm the maltose.");
});

/** A page whose second line names no definition garnish would make with nobody to review it. */
const UNCLEAR_PAGE = SCHEMA_PAGE.replace("3 tbsp maltose", "3 tbsp of the sticky malt syrup from the Chinese grocer");

test("with no model set up, the import is saved as its author wrote it, and its unmatched lines are handed back to settle", async () => {
  const client = await connector(new Importer({ fetchPage: page(UNCLEAR_PAGE), model: noModel }));
  const imported = body(await call(client, "import_recipe", { url: URL_ }));
  const { id } = imported.recipe;
  expect(imported.style).toContain("no model set up");
  expect(imported.unmatched?.map((line) => line.text)).toEqual([expect.stringContaining("malt syrup")]);
  expect(styling(id)).toBeUndefined();
  expect(recipes.getById(id)!.parts[0]!.steps[0]!.text).toBe("Marinate the pork shoulder overnight.");

  const line = { id: imported.unmatched![0]!.id, ingredient: "maltose" };
  const refused = await call(client, "match_ingredients", { recipe: id, lines: [line] });
  expect(refused).toMatchObject({ isError: true, content: [{ text: expect.stringContaining("newIngredient") }] });
  const matched = body(await call(client, "match_ingredients", { recipe: id, lines: [{ ...line, newIngredient: true }] })) as Imported & {
    createdIngredients: string[];
  };
  expect(matched).toMatchObject({ createdIngredients: ["maltose"], unmatched: [] });
  expect(matched.recipe.parts[0]!.ingredients.find((row) => row.id === line.id)).toMatchObject({
    ingredient: "maltose",
    text: expect.stringContaining("malt syrup"),
  });
});
