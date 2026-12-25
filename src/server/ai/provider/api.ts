// The one provider: any model API reached with a key, over the
// OpenAI-compatible request format every such API speaks:
// one `chat/completions` POST per question, to the endpoint and with the key
// saved in Settings › AI model, where each use's model is chosen too. Gemini's free
// tier when the endpoint is left empty; another endpoint and a choice of models
// move it to Mistral, Groq, OpenRouter or an Ollama on the LAN.
//
// Its connection check asks for the model list — `GET {endpoint}/models`,
// which every OpenAI-compatible server answers and none bills as a generation —
// so the key, the address and the model names are all proved without spending
// a token. What it cannot prove is that the model will answer a prompt well;
// the first import does that.

import type { AiConnection } from "../../../db/models/ai/repo";
import { CALLED_OFF } from "../../core/errors";
import {
  AI_USES,
  type AiClient,
  AiError,
  type AiRequest,
  type AiStatus,
  type AiUse,
  type CheckedModel,
  type ConnectionCheck,
  type Fetcher,
  modelFor,
  requireModel,
} from "../client";

/** Gemini's OpenAI-compatible endpoint: the free tier, so a key is the whole of the setup. */
export const DEFAULT_AI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai";

/** A model list answers in a second; ten is generous and still short enough to wait for on a button. */
export const CHECK_TIMEOUT_MS = 10_000;

/**
 * An endpoint as it is saved: trimmed, without a trailing slash, Gemini's when
 * left empty. Throws, in words Settings shows, for anything that is not an
 * http or https address. Pure.
 */
export function endpointUrl(typed: string): string {
  const trimmed = typed.trim().replace(/\/+$/, "");
  if (trimmed === "") return DEFAULT_AI_BASE_URL;
  let url: URL | null = null;
  try {
    url = new URL(trimmed);
  } catch {
    url = null;
  }
  if (url === null || (url.protocol !== "http:" && url.protocol !== "https:")) {
    throw new Error("The endpoint must be an http or https address, such as https://api.groq.com/openai/v1.");
  }
  return trimmed;
}

/** The fewest characters a key has before Settings shows its last four: a short key would be mostly given away by them. */
const KEY_ENDING_FROM = 12;

/** The end of a key, to tell one from another in Settings; null for a key too short to show any of. Pure. */
export function keyEnding(apiKey: string): string | null {
  return apiKey.length >= KEY_ENDING_FROM ? apiKey.slice(-4) : null;
}

/**
 * The request body, in one place: one user turn, and the schema as structured
 * output. No `temperature`: Claude 4.7 and later refuse a request that sets it
 * below 1, and every answer is checked whatever it was. Pure.
 */
export function chatRequestBody(prompt: string, model: string, schema: object, schemaName: string): Record<string, unknown> {
  return {
    model,
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_schema", json_schema: { name: schemaName, schema, strict: true } },
  };
}

/** The answers that say "not now" rather than "no": rate-limited, and overloaded in the two ways providers spell it. */
const BUSY: ReadonlySet<number> = new Set([429, 503, 529]);

/** How long to wait before each new try at a busy provider. A gateway that answers one question at a time turns away whoever waited too long, and has often moved on by the next try. */
const BUSY_PAUSES_MS = [2_000, 8_000];

/** What a non-2xx means, in the words the screen shows. Pure. */
export function httpFailureMessage(status: number): string {
  if (status === 401 || status === 403) return "The model provider rejected the API key. Check the key in Settings › AI model.";
  if (status === 404) return "The model provider does not know that model. Settings › AI model shows each feature's model.";
  if (status === 429) return "The model provider is rate-limited right now. Try again in a minute.";
  if (status === 503 || status === 529) return "The model provider is overloaded right now. Try again in a minute.";
  return `The model provider answered ${status}, so nothing was read.`;
}

/**
 * A provider's id for a model, as Settings › AI model lists it. Gemini's
 * compatible endpoint lists `models/gemini-…` but is asked for `gemini-…`. Pure.
 */
export function modelName(id: string): string {
  return id.replace(/^models\//, "");
}

/** The selected models, one row per use that has one, each marked by whether the list names it. */
export function checkModels(listed: readonly string[], selected: (use: AiUse) => string | null = modelFor): CheckedModel[] {
  const names = new Set(listed.map(modelName));
  return AI_USES.flatMap((use) => {
    const model = selected(use);
    return model === null ? [] : [{ use, model, listed: names.has(modelName(model)) }];
  });
}

/**
 * The provider's own words for a refusal, when it gives any: OpenAI-shaped
 * `{error: {message}}`, or Gemini's same object wrapped in an array. Pure.
 */
export function providerReason(body: unknown): string | null {
  const envelope = Array.isArray(body) ? body[0] : body;
  const message = (envelope as { error?: { message?: unknown } } | null)?.error?.message;
  return typeof message === "string" && message.trim() !== "" ? message.trim() : null;
}

/** What a non-2xx list answer means. Gemini refuses a bad key with 400, not 401, so its own reason is the useful part. */
async function failureWithReason(response: Response): Promise<string> {
  const reason = providerReason(await response.json().catch(() => null));
  if (response.status === 401 || response.status === 403 || reason === null) return httpFailureMessage(response.status);
  return `The model provider answered ${response.status}: ${reason}`;
}

/** The chat completion envelope, read defensively: providers differ in everything but this path. */
type ChatCompletion = { choices?: { message?: { content?: unknown }; finish_reason?: unknown }[] };

/** Whether an answer stopped at the provider's limit: a small model can spend all of it thinking and write nothing. */
const cutOff = (envelope: ChatCompletion) => envelope.choices?.[0]?.finish_reason === "length";
/** What a cut-off question is asked again with, once. Not sent before, since a provider may refuse it or a model not go so far. */
const MORE_ROOM = { max_completion_tokens: 32_000 };
const OUT_OF_ROOM = "The model ran out of room before it finished its answer. Another model, chosen in Settings › AI model, may manage it.";

/** The list envelope, read defensively. */
type ModelList = { data?: { id?: unknown }[] };

const NO_KEY = "No model provider is set up. Add its key in Settings › AI model to use this.";

/**
 * The provider: an `AiClient` over a model API's OpenAI-compatible endpoint.
 * `connection` reads the one saved in Settings › AI model, on every call, so a key
 * saved there applies to the next question; null is no AI. The fetch is a
 * parameter so the request, the error mapping and the check can all be tested
 * without a provider; by default the global one, looked up per call rather
 * than captured, as the server's provider outlives any stub of it.
 */
export function apiProvider(
  connection: () => AiConnection | null,
  fetcher: Fetcher = (url, init) => fetch(url, init),
  wait: (ms: number) => Promise<unknown> = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
): AiClient {
  return {
    configured: () => connection() !== null,

    model: requireModel,

    status(): AiStatus {
      const saved = connection();
      return {
        configured: saved !== null,
        baseUrl: saved?.baseUrl ?? "",
        keyEnding: saved === null ? null : keyEnding(saved.apiKey),
        isDefaultProvider: saved?.baseUrl === DEFAULT_AI_BASE_URL,
        models: AI_USES.map((use) => ({ use, model: modelFor(use) })),
      };
    },

    async check(): Promise<ConnectionCheck> {
      const saved = connection();
      if (saved === null) return { ok: false, baseUrl: "", message: NO_KEY };
      const { apiKey, baseUrl } = saved;
      const fail = (message: string): ConnectionCheck => ({ ok: false, baseUrl, message });

      let response: Response;
      try {
        response = await fetcher(`${baseUrl}/models`, {
          headers: { authorization: `Bearer ${apiKey}` },
          signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
        });
      } catch (cause) {
        const name = cause instanceof Error ? cause.name : "";
        if (name === "TimeoutError" || name === "AbortError") return fail("The model provider did not answer within ten seconds.");
        return fail(`The model provider could not be reached: ${cause instanceof Error ? cause.message : String(cause)}`);
      }
      // A 404 here is the address, not the model: nothing named a model yet.
      if (response.status === 404) return fail("The model provider has no model list at that address. Check the endpoint in Settings › AI model.");
      if (!response.ok) return fail(await failureWithReason(response));

      let list: ModelList;
      try {
        list = (await response.json()) as ModelList;
      } catch {
        return fail("The model provider answered, but not with JSON. Check the endpoint in Settings › AI model.");
      }
      const ids = (list.data ?? []).flatMap((entry) => (typeof entry.id === "string" ? [entry.id] : []));
      // Named as Settings › AI model lists them, once each, in order.
      const offered = [...new Set(ids.map(modelName))].sort().map((name) => ({ name }));
      // The list is behind the key, so an answer proves it.
      return { ok: true, baseUrl, models: checkModels(ids), offered };
    },

    // One POST to `{endpoint}/chat/completions`, with the deadline enforced by `AbortSignal.timeout` rather than by hope.
    async ask({ prompt, schema, schemaName, model, timeoutMs, signal: wanted }: AiRequest): Promise<string> {
      const saved = connection();
      if (saved === null) throw new AiError("unavailable", NO_KEY);
      const { apiKey, baseUrl } = saved;

      // One deadline over every try, so a busy provider costs no more than a slow one.
      const deadline = AbortSignal.timeout(timeoutMs);
      const signal = wanted === undefined ? deadline : AbortSignal.any([deadline, wanted]);
      const post = async (more: object = {}): Promise<Response> => {
        try {
          return await fetcher(`${baseUrl}/chat/completions`, {
            method: "POST",
            headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({ ...chatRequestBody(prompt, model, schema, schemaName), ...more }),
            signal,
          });
        } catch (cause) {
          if (wanted?.aborted) throw new AiError("failed", CALLED_OFF);
          const name = cause instanceof Error ? cause.name : "";
          if (name === "TimeoutError" || name === "AbortError") throw new AiError("timeout", "The model took too long to answer. Try again in a minute.");
          throw new AiError("failed", `The model could not be reached: ${cause instanceof Error ? cause.message : String(cause)}`);
        }
      };
      let response = await post();
      for (const pause of BUSY_PAUSES_MS) {
        if (!BUSY.has(response.status)) break;
        await wait(pause);
        if (wanted?.aborted) throw new AiError("failed", CALLED_OFF);
        response = await post();
      }

      if (!response.ok) throw new AiError("failed", httpFailureMessage(response.status));

      const envelopeOf = async (answered: Response): Promise<ChatCompletion> => {
        try {
          return (await answered.json()) as ChatCompletion;
        } catch {
          throw new AiError("malformed", "The model's answer was not JSON, so nothing was imported.");
        }
      };
      let envelope = await envelopeOf(response);
      if (cutOff(envelope)) {
        const again = await post(MORE_ROOM);
        if (again.ok) envelope = await envelopeOf(again);
        if (cutOff(envelope)) throw new AiError("malformed", OUT_OF_ROOM);
      }
      const content = envelope.choices?.[0]?.message?.content;
      if (typeof content !== "string" || content.trim() === "") {
        throw new AiError("malformed", "The model answered with nothing.");
      }
      return content;
    },
  };
}
