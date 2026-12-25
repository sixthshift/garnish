import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import aiSettings from "../../db/models/ai/repo";
import { AI_USES } from "../../server/ai/client";
import { underWay } from "../../server/ai/houseStyle";
import ai from "../../server/ai/provider";
import { apiProvider, endpointUrl } from "../../server/ai/provider/api";
import { notFoundMiddleware } from "../../server/core/fn";

/**
 * Whether a model is configured: the one gate for every feature that asks one —
 * the import's paste and Review, the restyle, the cooking assistant. One
 * key, saved in Settings › AI model, is the whole of the setup. Read on the server
 * every time rather than cached, so a key saved there applies at once.
 */
export const aiAvailable = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .handler(() => ({ available: ai.configured() }));

/** What the model is doing to a saved recipe in the background, null when nothing: the recipe page says so and waits for it. */
export const recipeUnderWay = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(({ data }) => underWay(data.id));

/** The AI tab's configuration: the endpoint, the models, and the end of the key — never the key. Read each time, as `aiAvailable` is. */
export const getAiStatus = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .handler(() => ai.status());

/**
 * Settings' "Test connection": the provider's model list, not a completion, so
 * pressing it costs no tokens (the provider's `check`, src/server/ai/provider/api.ts).
 */
export const testAiConnection = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .handler(() => ai.check());

export const ChooseAiModelInput = z.object({ use: z.enum([...AI_USES, "all"]), model: z.string().trim().max(200).nullable() });

/**
 * Choose the model a use asks, from Settings › AI model, the one place a model is set. Null, or an empty name, is Not
 * selected: the use has no model until one is chosen. `all` is the page's one
 * choice for every feature: each use is given the same model. Returns the
 * status as it now stands, so the tab shows the model now asked.
 */
export const chooseAiModel = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(ChooseAiModelInput)
  .handler(({ data }) => {
    for (const use of data.use === "all" ? AI_USES : [data.use]) aiSettings.choose(use, data.model);
    return ai.status();
  });

export const SaveAiConnectionInput = z.object({
  baseUrl: z.string().trim().max(500),
  apiKey: z.string().trim().min(1, "Enter the provider's API key.").max(500),
});

/**
 * Connect to a provider from Settings › AI model, the one place its endpoint and key
 * are set: the typed connection is checked first — the provider's model list,
 * so no tokens — and saved only when the provider answers, so a wrong key or
 * address never replaces a connection that works. An empty endpoint is
 * Gemini's. The key is always asked for, even to change the endpoint alone:
 * the app has no login, so a save that kept the stored key would let anyone on
 * the network send it to an address of their choosing. Returns the check, and
 * the status as it now stands, which never holds the key.
 */
export const saveAiConnection = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(SaveAiConnectionInput)
  .handler(async ({ data }) => {
    const connection = { baseUrl: endpointUrl(data.baseUrl), apiKey: data.apiKey };
    const check = await apiProvider(() => connection).check();
    if (check.ok) aiSettings.connect(connection);
    return { check, status: ai.status() };
  });

/** Forget the connection: the AI is off until another is saved. The chosen models stay. */
export const removeAiConnection = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .handler(() => {
    aiSettings.disconnect();
    return ai.status();
  });
