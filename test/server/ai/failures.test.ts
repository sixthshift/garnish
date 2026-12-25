// Every way a model can fail, for every use that asks one, through fake
// providers: no model chosen (unavailable), no answer in time (timeout), an
// answer that is not the shape asked for (malformed), and a fault below the
// provider (a plain Error, which `askModel` makes `failed`). Each use must see
// the same four kinds, and each screen's way on must hold: the import opens
// Check on the rules' reading with its notes, the restyle and the chat show the
// message, and the review falls back to the adjustments taken.
import { describe, expect, test, vi } from "vitest";
import cooking from "../../../src/db/models/cooking/repo";
import recipes from "../../../src/db/models/recipe/repo";
import { DESCRIBE_NOTE, Importer, readWhole, SETTLE_NOTE } from "../../../src/domain/recipes/import";
import { recipeInputSchema } from "../../../src/domain/recipes/recipe";
import { type AiClient, AiError, type AiFailure } from "../../../src/server/ai/client";
import { runAssistant, runSuggestions } from "../../../src/server/ai/cooking";
import { runRestyle } from "../../../src/server/ai/restyle";
import { createModelPort } from "../../../src/server/import/importer";
import { fakeAi } from "../../helpers/ai";
import { callServerFn, useTempDataDir } from "../../helpers/server";

/** The client the server functions use, swapped per test. */
const serverAi: { current: AiClient } = { current: fakeAi("") };
vi.mock("../../../src/server/ai/provider", () => ({
  default: {
    configured: () => serverAi.current.configured(),
    model: (use: "import" | "restyle" | "cook") => serverAi.current.model(use),
    status: () => serverAi.current.status(),
    check: () => serverAi.current.check(),
    ask: (request: Parameters<AiClient["ask"]>[0]) => serverAi.current.ask(request),
  },
}));

useTempDataDir();

type Failing = { name: string; kind: AiFailure; ai: () => AiClient };
const failing: Failing[] = [
  { name: "no model chosen", kind: "unavailable", ai: () => fakeAi(() => Promise.reject(new AiError("unavailable", "No model is selected."))) },
  { name: "no answer in time", kind: "timeout", ai: () => fakeAi(() => Promise.reject(new AiError("timeout", "The model did not answer in time."))) },
  // Broken JSON: plain prose is not malformed for the chat, which takes it as the reply.
  { name: "an answer of the wrong shape", kind: "malformed", ai: () => fakeAi('{ "reply": ') },
  { name: "a fault below the provider", kind: "failed", ai: () => fakeAi(() => Promise.reject(new Error("socket hang up"))) },
];

const PAGE = `<html><head><script type="application/ld+json">${JSON.stringify({
  "@type": "Recipe",
  name: "Fried rice",
  recipeIngredient: ["2 tbsp soy sauce", "500 g cooked rice"],
  recipeInstructions: [{ "@type": "HowToStep", text: "Fry the rice with the soy sauce." }],
})}</script></head><body><h3>Sauce</h3><p>2 tbsp soy sauce</p></body></html>`;

const step = {
  id: "00000000-0000-4000-8000-000000000011",
  title: "",
  text: "Fry the rice for 5 minutes.",
  summary: "",
  ingredientIds: [],
  image: null,
  actions: null,
};
const stylable = { parts: [{ name: "", ingredients: [], steps: [step] }] };

describe.each(failing)("with $name", ({ kind, ai }) => {
  test("the import keeps the rules' reading, and says the dish and its foods could not be worked out", async () => {
    const client = ai();
    const importer = new Importer({ fetchPage: () => Promise.reject(new Error("unused")), model: createModelPort(client) });
    const found = await importer.import({ kind: "page", html: PAGE, url: "https://example.test/rice" });
    const read = await readWhole(found, {
      aiAvailable: true,
      vocabulary: { units: [], foods: [] },
      read: (text) => importer.import({ kind: "text", text }).catch(() => null),
      describe: (recipe) => importer.describe(recipe, []).catch(() => null),
      settle: (lines) => importer.settle(lines, { units: [], foods: [] }).catch(() => null),
    });
    expect(read.imported.from).toBe("schema");
    expect(read.imported.recipe.parts.flatMap((part) => part.ingredients)).toEqual(["2 tbsp soy sauce", "500 g cooked rice"]);
    expect(read.notes).toEqual([DESCRIBE_NOTE, SETTLE_NOTE]);
    // The model's failure, as the paste screen shows it when there is no rules' reading to fall back on.
    await expect(importer.import({ kind: "text", text: "Fried rice\n2 tbsp soy sauce\nFry it." })).rejects.toMatchObject({ kind });
  });

  test("the restyle fails with that kind, so its screen shows the message and Try again", async () => {
    await expect(runRestyle(stylable, { ai: ai(), model: "m" })).rejects.toMatchObject({ kind });
  });

  test("the cooking assistant fails with that kind, so the chat shows the message", async () => {
    const recipe = { id: "r", name: "Rice", recipeServings: 2, parts: stylable.parts } as never;
    const context = { servings: null, tickedIngredientIds: [], doneStepIds: [], nowStepId: step.id, timers: [] };
    await expect(runAssistant({ recipe, context, history: [], message: "?" }, 1, { ai: ai(), model: "m" })).rejects.toMatchObject({ kind });
  });

  test("the review falls back to the adjustments taken and says why", async () => {
    const { suggestCooking } = await import("../../../src/api/rpc/cookingAssistant");
    const stored = recipes.create(recipeInputSchema.parse({ name: "Rice", recipeServings: 2, parts: [{ name: "", steps: [{ text: step.text }] }] }));
    const stepId = stored.parts[0]!.steps[0]!.id;
    cooking.start(stored.id, { servings: null, choices: null });
    cooking.adjust(stored.id, { id: crypto.randomUUID(), kind: "step", stepId, text: "Fry the rice for 8 minutes.", summary: "8 minutes" } as never);
    serverAi.current = ai();
    const session = cooking.get(stored.id)!;
    await expect(runSuggestions(stored, session, { ai: serverAi.current, model: "m" })).rejects.toMatchObject({ kind });
    const review = await callServerFn(suggestCooking, { recipeId: stored.id });
    expect(review.fromModel).toBe(false);
    expect(review.problem).not.toBeNull();
    expect(review.suggestions.map((suggestion) => suggestion.adjustment)).toMatchObject([{ kind: "step", text: "Fry the rice for 8 minutes." }]);
  });
});
