// What an assistant's own words set off: a step it rewords in a recipe that was in the form, and a recipe it writes.
// The connector over an in-memory transport, a real database, and a fake model.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { beforeEach, expect, test } from "vitest";
import diagnostics from "../../../src/db/models/diagnostic/repo";
import definitions from "../../../src/db/models/ingredientDefinition/repo";
import recipes from "../../../src/db/models/recipe/repo";
import { ImportError, Importer } from "../../../src/domain/recipes/import";
import { type Recipe, recipeInputSchema } from "../../../src/domain/recipes/recipe";
import type { AiClient } from "../../../src/server/ai/client";
import { styleSaved, styling } from "../../../src/server/ai/houseStyle";
import type { McpRecipe } from "../../../src/server/mcp/recipeDocument";
import { buildMcpServer } from "../../../src/server/mcp/tools";
import { type FakeAi, fakeAi, useChosenModels } from "../../helpers/ai";
import { answeredAction, answeredPart, finding, formAi, formedStep, restyledAction } from "../../helpers/restyle";
import { useTempDataDir } from "../../helpers/server";

useTempDataDir();
useChosenModels({ restyle: "fake-model" });

const importer = new Importer({
  fetchPage: () => Promise.reject(new ImportError("failed", "not asked here")),
  model: () => Promise.reject(new ImportError("unavailable", "not asked here")),
});

async function connector(ai: AiClient) {
  const server = buildMcpServer({ scopes: ["read", "write"] }, { importer, ai });
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await server.connect(serverSide);
  const client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(clientSide);
  return async (name: string, args: Record<string, unknown>) => {
    const answer = (await client.callTool({ name, arguments: args })) as { isError?: boolean; content: { text: string }[] };
    if (answer.isError) throw new Error(answer.content[0]!.text);
    return JSON.parse(answer.content[0]!.text) as { recipe: McpRecipe; style?: string; unmatched?: { text: string }[] };
  };
}

let soup: Recipe;

/** A soup as its author wrote it, put in the form: what an import leaves behind. */
beforeEach(() => {
  const written = recipes.create(
    recipeInputSchema.parse({
      name: "Pumpkin soup",
      parts: [
        {
          ingredients: [{ quantity: 1, definition: definitions.findOrCreate("pumpkin") }],
          steps: [{ text: "Roast the pumpkin at 200°C for 40 minutes." }, { text: "Blend the pumpkin until smooth." }],
        },
      ],
    })
  );
  soup = recipes.ref(written.id).restyle([{ name: "", rows: [0], notes: [""], steps: [ROAST, BLEND] }], { equipment: [], keeping: [] })!;
});

const ROAST = formedStep("Roast", restyledAction("Roast the pumpkin", { heat: "200°C", time: "40 minutes", uses: [{ row: 0 }] }));
const BLEND = formedStep("Blend", restyledAction("Blend the pumpkin", { until: "until smooth", uses: [{ row: 0 }] }));

/** What the assistant changes the second step to: an amount and a cue the author never wrote, and the author's cue gone. */
const REWORDED = "Blend the pumpkin with 250 ml of coconut milk until silky.";

/** The model's form of the soup, its second step saying `say` and `until`. */
const filled = (say: string, until: string) =>
  JSON.stringify({
    parts: [
      answeredPart(
        "",
        [[1, ""]],
        ["Roast the pumpkin", answeredAction("Roast the pumpkin", { heat: "200°C", time: "40 minutes", uses: [{ line: 1 }] })],
        ["Blend the soup", answeredAction(say, { until, uses: [{ line: 1 }] })]
      ),
    ],
    equipment: [],
    keeping: [],
    // The same answer read as the second question's: nothing found.
    findings: [],
  });
const REFILLED = filled("Blend the pumpkin with 250 ml of coconut milk", "until silky");

/** A model whose forms are answered when the test says, and in which nothing is then found. */
const answeredWhenTold = (answers: ((text: string) => void)[]): FakeAi =>
  fakeAi(({ schemaName }) => (schemaName === "form-check" ? Promise.resolve('{"findings":[]}') : new Promise<string>((resolve) => answers.push(resolve))));

/** The forms asked for, without the readings of them. */
const forms = (ai: FakeAi) => ai.calls.filter((call) => call.schemaName !== "form-check");

/** The recipe's parts sent back, with `reword` over each step. */
const partsOf = (recipe: McpRecipe, reword: (text: string, n: number) => string = (text) => text) =>
  recipe.parts.map((part) => ({
    id: part.id,
    name: part.name,
    ingredients: part.ingredients.map(({ id, text }) => ({ id, text })),
    steps: part.steps.map(({ id, text }, n) => ({ id, text: reword(text, n) })),
  }));

const reworded = (text: string, n: number) => (n === 1 ? REWORDED : text);
const steps = (id: string) => recipes.getById(id)!.parts[0]!.steps;

test("a reworded step is saved in the assistant's words, then filled again, held to the recipe with the edit in it", async () => {
  const ai = fakeAi(REFILLED);
  const call = await connector(ai);
  const { recipe } = await call("get_recipe", { recipe: soup.id }).then((read) => ({ recipe: read as unknown as McpRecipe }));
  const answer = await call("update_recipe", { id: soup.id, parts: partsOf(recipe, reworded) });

  expect(answer.recipe.parts[0]!.steps[1]!.text).toBe(REWORDED);
  expect(answer.style).toContain("in the house style again");
  // Read against the recipe with the edit in it: against the author's words the coconut milk would be invented.
  const [held] = ai.calls.find((call) => call.schemaName === "form-check")!.prompt.split("=== THE REWRITE ===");
  expect(held).toContain(REWORDED);
  expect(await styling(soup.id)).toMatchObject({ styled: true });
  expect(forms(ai)).toHaveLength(1);
  expect(steps(soup.id).map((step) => step.actions !== null)).toEqual([true, true]);
  expect(steps(soup.id)[1]!.text).toContain("250 ml of coconut milk until silky");

  // What Restore brings back is still the author's.
  expect(
    recipes
      .ref(soup.id)
      .restore()!
      .parts[0]!.steps.map((step) => step.text)
  ).toEqual(["Roast the pumpkin at 200°C for 40 minutes.", "Blend the pumpkin until smooth."]);
});

test("a refill that loses the edit is not saved: the assistant's words stay, once, and Diagnostics says why", async () => {
  const lost = finding("The 250 ml of coconut milk is gone.");
  const ai = formAi(filled("Blend the pumpkin", "until silky"), [[lost], [lost]]);
  const call = await connector(ai);
  const read = (await call("get_recipe", { recipe: soup.id })) as unknown as McpRecipe;
  await call("update_recipe", { id: soup.id, parts: partsOf(read, reworded) });

  const result = await styling(soup.id);
  expect(result?.styled === false && result.reason).toContain("250");
  expect(steps(soup.id)[1]).toMatchObject({ text: REWORDED, actions: null });
  expect(steps(soup.id)[0]!.actions).not.toBeNull();
  expect(diagnostics.list().map((event) => event.message)).toEqual([
    expect.stringContaining('The rewrite of "Pumpkin soup" does not say what its author said'),
  ]);
  // The first answer and the revisions it was asked for, and nothing started since.
  const asked = ai.calls.length;
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(ai.calls).toHaveLength(asked);

  // Asked for by name, it is held to the edited recipe too, not to the author's words.
  const again = await connector(fakeAi(REFILLED));
  await again("style_recipe", { recipe: soup.id });
  expect(await styling(soup.id)).toMatchObject({ styled: true });
});

test("a write that rewords nothing starts nothing: a field, every step sent back, or a line's ingredient", async () => {
  const ai = fakeAi(REFILLED);
  const call = await connector(ai);
  const read = (await call("get_recipe", { recipe: soup.id })) as unknown as McpRecipe;
  expect((await call("update_recipe", { id: soup.id, name: "Roast pumpkin soup" })).style).toBeUndefined();
  expect((await call("update_recipe", { id: soup.id, parts: partsOf(read) })).style).toBeUndefined();
  definitions.findOrCreate("butternut");
  const matched = await call("match_ingredients", { recipe: soup.id, lines: [{ id: read.parts[0]!.ingredients[0]!.id, ingredient: "butternut" }] });
  expect(matched.style).toBeUndefined();
  expect(steps(soup.id).every((step) => step.actions !== null)).toBe(true);

  // A step already in words, as a cook's rewrite is, is left in them by a change to something else.
  const cooked = recipeInputSchema.parse(recipes.getById(soup.id));
  cooked.parts[0]!.steps[1] = { ...cooked.parts[0]!.steps[1]!, text: "Blend it.", actions: null };
  recipes.ref(soup.id).replace(cooked);
  expect((await call("update_recipe", { id: soup.id, description: "Thick." })).style).toBeUndefined();
  expect(ai.calls).toHaveLength(0);
});

test("a second change while the first is being filled is not lost: the recipe is filled once more as it then stands", async () => {
  const answers: ((text: string) => void)[] = [];
  const ai = answeredWhenTold(answers);
  const call = await connector(ai);
  const read = (await call("get_recipe", { recipe: soup.id })) as unknown as McpRecipe;
  await call("update_recipe", { id: soup.id, parts: partsOf(read, reworded) });
  await expect.poll(() => answers.length).toBe(1);
  await new Promise((resolve) => setTimeout(resolve, 5));
  // No step is reworded; the change to a line alone drops the pass under way.
  const ingredients = [{ id: read.parts[0]!.ingredients[0]!.id, text: "2 pumpkin" }];
  const parts = partsOf(read, reworded).map((part) => ({ ...part, ingredients }));
  expect((await call("update_recipe", { id: soup.id, name: "Thai pumpkin soup", parts })).style).toContain("again");

  answers[0]!(REFILLED);
  await expect.poll(() => answers.length).toBe(2);
  answers[1]!(REFILLED);
  expect(await styling(soup.id)).toMatchObject({ styled: true, recipe: { name: "Thai pumpkin soup" } });
  expect(forms(ai)).toHaveLength(2);
  expect(diagnostics.list()).toEqual([]);
});

/** A connector whose model answers when told to, and a recipe it is asked to write. */
async function held() {
  const answers: ((text: string) => void)[] = [];
  const ai = answeredWhenTold(answers);
  const call = await connector(ai);
  const { recipe } = await call("create_recipe", WRITTEN);
  await expect.poll(() => answers.length).toBe(1);
  await new Promise((resolve) => setTimeout(resolve, 5));
  return { answers, ai, call, recipe };
}

test("a save that leaves the method alone during a first pass does not cancel it: tags, a rating, a photo", async () => {
  const { answers, ai, call, recipe } = await held();
  const before = recipes.getById(recipe.id)!.updatedAt;
  expect((await call("update_recipe", { id: recipe.id, tags: ["weeknight"] })).style).toContain("already");
  recipes.ref(recipe.id).rate(4);
  recipes.ref(recipe.id).setImage("soup.webp");
  expect(recipes.getById(recipe.id)!.updatedAt).not.toBe(before);
  answers[0]!(REFILLED);
  expect(await styling(recipe.id)).toMatchObject({ styled: true, recipe: { rating: 4, image: "soup.webp", tags: [{ name: "Weeknight" }] } });
  expect(forms(ai)).toHaveLength(1);
  expect(steps(recipe.id).every((step) => step.actions !== null)).toBe(true);
});

test("a first pass that finds the method changed under it runs once more for each change, and stops", async () => {
  const { answers, ai, recipe } = await held();
  const change = (cue: string) => {
    const doc = recipeInputSchema.parse(recipes.getById(recipe.id));
    doc.parts[0]!.steps[1]!.text = REWORDED.replace("silky", cue);
    recipes.ref(recipe.id).replace(doc);
  };
  change("thick");
  answers[0]!(REFILLED);
  await expect.poll(() => answers.length).toBe(2);
  expect(forms(ai)[1]!.prompt).toContain("until thick");
  change("glossy");
  answers[1]!(REFILLED);
  await expect.poll(() => answers.length).toBe(3);
  answers[2]!(REFILLED.replace("silky", "glossy"));
  expect(await styling(recipe.id)).toMatchObject({ styled: true });
  expect(steps(recipe.id)[1]!.text).toContain("until glossy");
  expect(forms(ai)).toHaveLength(3);
  expect(diagnostics.list()).toEqual([]);
});

test("a recipe restored by hand while a refill runs is not styled again", async () => {
  const answers: ((text: string) => void)[] = [];
  const ai = answeredWhenTold(answers);
  const call = await connector(ai);
  const read = (await call("get_recipe", { recipe: soup.id })) as unknown as McpRecipe;
  await call("update_recipe", { id: soup.id, parts: partsOf(read, reworded) });
  await expect.poll(() => answers.length).toBe(1);
  recipes.ref(soup.id).restore();
  answers[0]!(REFILLED);
  const result = await styling(soup.id);
  expect(result?.styled === false && result.reason).toContain("by hand");
  expect(forms(ai)).toHaveLength(1);
  expect(steps(soup.id).every((step) => step.actions === null)).toBe(true);
});

test("a second pass cannot take the household's equipment and keeping off the recipe", async () => {
  const lists = { equipment: ["a mandoline"], keeping: ["Do not refreeze; keeps 3 days in the fridge."] };
  recipes.ref(soup.id).replace(recipeInputSchema.parse({ ...soup, ...lists }));
  const emptied = filled("Blend the pumpkin", "until smooth");
  const gone = finding("“a mandoline” is no longer listed.");
  const ai = formAi(emptied, [[gone], [gone]]);
  await (await connector(ai))("style_recipe", { recipe: soup.id });
  const refused = await styling(soup.id);
  expect(refused?.styled === false && refused.reason).toContain("a mandoline");
  // The reader is shown them as the recipe's own.
  expect(ai.calls[1]!.prompt.split("=== THE REWRITE ===")[0]).toContain("- a mandoline\n- Do not refreeze");
  expect(recipes.getById(soup.id)).toMatchObject(lists);

  await (await connector(fakeAi(JSON.stringify({ ...JSON.parse(emptied), ...lists }))))("style_recipe", { recipe: soup.id });
  expect(await styling(soup.id)).toMatchObject({ styled: true, recipe: lists });
});

test("a recipe with no steps is not styled, whoever asks: no stamp, nothing kept, and the answer says so", async () => {
  const ai = fakeAi(REFILLED);
  const call = await connector(ai);
  const { recipe } = await call("create_recipe", { name: "An idea", parts: [{ ingredients: ["1 pumpkin"] }] });
  await expect(call("style_recipe", { recipe: recipe.id })).rejects.toThrow("It has no steps");
  const line = recipe.parts[0]!.ingredients[0]!.id;
  expect((await call("match_ingredients", { recipe: recipe.id, lines: [{ id: line, ingredient: "pumpkin" }] })).style).toContain("It has no steps");
  expect(await styleSaved(recipe.id, ai)).toEqual({ styled: false, reason: expect.stringContaining("no steps") });
  expect(recipes.getById(recipe.id)!.restyledAt).toBeNull();
  expect(recipes.ref(recipe.id).authorParts()).toBeNull();
  expect(ai.calls).toHaveLength(0);
});

test("with no model, a reworded step stays in the assistant's words and the answer says so", async () => {
  const call = await connector({ ...fakeAi("never asked"), configured: () => false });
  const read = (await call("get_recipe", { recipe: soup.id })) as unknown as McpRecipe;
  const answer = await call("update_recipe", { id: soup.id, parts: partsOf(read, reworded) });
  expect(answer.style).toContain("no model set up");
  expect(steps(soup.id)[1]).toMatchObject({ text: REWORDED, actions: null });
});

const WRITTEN = {
  name: "Gran's pumpkin soup",
  parts: [{ ingredients: ["1 pumpkin"], steps: ["Roast the pumpkin at 200°C for 40 minutes.", REWORDED] }],
};

test("a recipe an assistant writes is put in the form as an import is, its own words kept to go back to", async () => {
  const call = await connector(fakeAi(REFILLED));
  const { recipe, style } = await call("create_recipe", WRITTEN);
  expect(style).toContain("in the background");
  expect(recipe.parts[0]!.steps[1]!.text).toBe(REWORDED);
  expect(await styling(recipe.id)).toMatchObject({ styled: true });
  expect(steps(recipe.id).every((step) => step.actions !== null)).toBe(true);
  expect(
    recipes
      .ref(recipe.id)
      .authorParts()![0]!
      .steps.map((step) => step.text)
  ).toEqual(WRITTEN.parts[0]!.steps);
});

test("a written recipe waits for its unmatched lines, and one with no method has nothing to fill", async () => {
  const call = await connector(fakeAi(REFILLED));
  const line = "a handful of whatever greens are left in the fridge";
  const waiting = await call("create_recipe", { ...WRITTEN, parts: [{ ...WRITTEN.parts[0]!, ingredients: ["1 pumpkin", line] }] });
  expect(waiting.unmatched).toEqual([{ id: expect.any(String), text: line }]);
  expect(waiting.style).toContain("match_ingredients");
  expect(styling(waiting.recipe.id)).toBeUndefined();

  const bare = await call("create_recipe", { name: "An idea", parts: [{ ingredients: ["1 pumpkin"] }] });
  expect(bare.style).toBeUndefined();
  expect(styling(bare.recipe.id)).toBeUndefined();
});
