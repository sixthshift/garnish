// The OpenAI-compatible provider: the configuration, the
// request shape, the error mapping, the connection check and the fence
// stripper. No provider is ever called here — a test that spends a request is
// not a test — so every case drives `apiProvider` with a fake `fetch`. What
// is asked of the model is the import's and the restyle's business, tested
// beside them.
import { beforeEach, describe, expect, test } from "vitest";
import type { AiConnection } from "../../../../src/db/models/ai/repo";
import { stripFence } from "../../../../src/lib/ai";
import { AI_TIMEOUT_MS, AiError, type Fetcher } from "../../../../src/server/ai/client";
import {
  apiProvider,
  chatRequestBody,
  checkModels,
  DEFAULT_AI_BASE_URL,
  endpointUrl,
  httpFailureMessage,
  keyEnding,
  modelName,
  providerReason,
} from "../../../../src/server/ai/provider/api";
import { CALLED_OFF } from "../../../../src/server/core/errors";
import { useChosenModels } from "../../../helpers/ai";

/** A stand-in for a caller's answer shape: the client does not care what it is. */
const SCHEMA = { type: "object", additionalProperties: false, required: ["a"], properties: { a: { type: "number" } } } as const;

/** One question of the import's model, as the importer asks it. */
function ask(fetcher: Fetcher, timeoutMs: number, wait?: (ms: number) => Promise<unknown>): Promise<string> {
  const ai = apiProvider(() => connection, fetcher, wait);
  chosen.import ??= "some-model";
  return ai.ask({ prompt: "PROMPT", schema: SCHEMA, schemaName: "test", model: ai.model("import"), timeoutMs });
}

const answer = JSON.stringify({ a: 1 });

/** A `fetch` that answers once with the given status and body, and records the request. */
function fakeFetch(status: number, body: unknown): Fetcher & { calls: { url: string; init?: RequestInit }[] } {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fetcher = ((url, init) => {
    calls.push({ url, init });
    return Promise.resolve(new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { "content-type": "application/json" } }));
  }) as Fetcher & { calls: typeof calls };
  fetcher.calls = calls;
  return fetcher;
}

/** The chat completion envelope a provider sends back. */
const completion = (content: string): unknown => ({ choices: [{ message: { role: "assistant", content } }] });

const chosen = useChosenModels();

/** The connection as if saved in Settings › AI model; null is none. Each test starts with none. */
let connection: AiConnection | null = null;
beforeEach(() => {
  connection = null;
});

/** Save a connection: a key, at Gemini's endpoint unless another is given. */
function configure(apiKey: string, baseUrl = DEFAULT_AI_BASE_URL) {
  connection = { apiKey, baseUrl };
}

describe("the configuration", () => {
  test("a key is the whole of the setup; an empty endpoint is Gemini's free tier, and no model is guessed", () => {
    configure("k", endpointUrl(""));
    const ai = apiProvider(() => connection);
    expect(ai.configured()).toBe(true);
    expect(ai.status()).toMatchObject({ configured: true, baseUrl: DEFAULT_AI_BASE_URL, isDefaultProvider: true });
    expect(() => ai.model("import")).toThrow("No Recipe import model is selected. Choose one in Settings › AI model.");
    expect(ai.status().models).toEqual([
      { use: "import", model: null },
      { use: "restyle", model: null },
      { use: "cook", model: null },
    ]);
    expect(DEFAULT_AI_BASE_URL).toBe("https://generativelanguage.googleapis.com/v1beta/openai");
  });

  test("each use's model is its own choice, and none follows another's", () => {
    chosen.import = "import-model";
    chosen.cook = "cook-model";
    delete chosen.restyle;
    const ai = apiProvider(() => connection);
    expect([ai.model("import"), ai.model("cook")]).toEqual(["import-model", "cook-model"]);
    expect(() => ai.model("restyle")).toThrow(/No Restyle model is selected/);
  });

  test("with no connection saved it is not configured, and the status holds nothing", () => {
    const ai = apiProvider(() => connection);
    expect(ai.configured()).toBe(false);
    expect(ai.status()).toMatchObject({ configured: false, baseUrl: "", keyEnding: null, isDefaultProvider: false });
  });

  test("the connection is read on every call, so a key saved in Settings applies to the next question", () => {
    const ai = apiProvider(() => connection);
    expect(ai.configured()).toBe(false);
    configure("k");
    expect(ai.configured()).toBe(true);
  });

  test("an endpoint is trimmed and loses its trailing slash; anything but an http or https address is refused", () => {
    expect(endpointUrl(" http://ollama.lan:11434/v1/ ")).toBe("http://ollama.lan:11434/v1");
    expect(endpointUrl("https://api.groq.com/openai/v1")).toBe("https://api.groq.com/openai/v1");
    expect(endpointUrl("   ")).toBe(DEFAULT_AI_BASE_URL);
    for (const typed of ["api.groq.com/openai/v1", "ftp://files.lan/v1", "file:///etc/passwd", "not an address"]) {
      expect(() => endpointUrl(typed), typed).toThrow(/must be an http or https address/);
    }
  });

  test("the status carries the last four characters of a long key and nothing of a short one, never the key", () => {
    expect(keyEnding("AIzaSyD-abcdefghij4f2a")).toBe("4f2a");
    expect(keyEnding("ollama")).toBeNull();
    configure("AIzaSyD-abcdefghij4f2a");
    const status = apiProvider(() => connection).status();
    expect(status.keyEnding).toBe("4f2a");
    expect(JSON.stringify(status)).not.toContain("AIzaSyD");
  });
});

describe("the request", () => {
  test("is one user turn and the schema as structured output, with no temperature", () => {
    const body = chatRequestBody("PROMPT", "gemini-x", SCHEMA, "test");
    expect(body.model).toBe("gemini-x");
    expect(body.messages).toEqual([{ role: "user", content: "PROMPT" }]);
    expect(body.response_format).toEqual({ type: "json_schema", json_schema: { name: "test", schema: SCHEMA, strict: true } });
    expect(body).not.toHaveProperty("temperature");
  });

  test("the deadline is a minute", () => {
    expect(AI_TIMEOUT_MS).toBe(60_000);
  });
});

describe("ask", () => {
  test("POSTs to the configured endpoint with the key, and returns the message content", async () => {
    configure("secret", "https://provider.test/v1");
    chosen.import = "some-model";
    const fetcher = fakeFetch(200, completion(answer));
    const content = await ask(fetcher, AI_TIMEOUT_MS);
    expect(content).toBe(answer);
    expect(fetcher.calls).toHaveLength(1);
    const call = fetcher.calls[0]!;
    expect(call.url).toBe("https://provider.test/v1/chat/completions");
    expect(call.init?.method).toBe("POST");
    expect((call.init?.headers as Record<string, string>).authorization).toBe("Bearer secret");
    expect(JSON.parse(String(call.init?.body)).model).toBe("some-model");
    expect(call.init?.signal).toBeInstanceOf(AbortSignal);
  });

  test("no key is unavailable, and nothing is sent", async () => {
    const fetcher = fakeFetch(200, completion(answer));
    const caught = await ask(fetcher, 1000).catch((cause: unknown) => cause);
    expect(caught).toBeInstanceOf(AiError);
    expect((caught as AiError).kind).toBe("unavailable");
    expect(fetcher.calls).toHaveLength(0);
  });

  test("401, 403, 429 and any other non-2xx are failures that say which", async () => {
    configure("k");
    for (const [status, pattern] of [
      [401, /rejected the API key/i],
      [403, /rejected the API key/i],
      [404, /does not know that model/i],
      [503, /overloaded/i],
      [429, /rate-limited.*try again in a minute/i],
      [500, /answered 500/],
    ] as const) {
      const caught = await ask(fakeFetch(status, { error: "nope" }), 1000, async () => {}).catch((cause: unknown) => cause);
      expect(caught, String(status)).toBeInstanceOf(AiError);
      expect((caught as AiError).kind, String(status)).toBe("failed");
      expect((caught as Error).message, String(status)).toMatch(pattern);
    }
    expect(httpFailureMessage(402)).toContain("402");
  });

  test("a busy provider is tried twice more, after a pause each time, and a refusal is not", async () => {
    configure("k");
    const pauses: number[] = [];
    const answering = (...statuses: number[]) => {
      let calls = 0;
      const fetcher: Fetcher = async () => {
        const status = statuses[Math.min(calls++, statuses.length - 1)]!;
        return new Response(JSON.stringify({ choices: [{ message: { content: "ok" } }] }), { status });
      };
      return { fetcher, calls: () => calls };
    };
    const wait = async (ms: number) => void pauses.push(ms);

    const recovers = answering(503, 429, 200);
    expect(await ask(recovers.fetcher, 1000, wait)).toBe("ok");
    expect(recovers.calls()).toBe(3);
    expect(pauses).toEqual([2_000, 8_000]);

    const stays = answering(529);
    await expect(ask(stays.fetcher, 1000, wait)).rejects.toThrow(/overloaded/);
    expect(stays.calls()).toBe(3);

    const refused = answering(401, 200);
    await expect(ask(refused.fetcher, 1000, wait)).rejects.toThrow(/API key/);
    expect(refused.calls()).toBe(1);
  });

  test("an aborted request is the deadline", async () => {
    configure("k");
    const fetcher: Fetcher = () => Promise.reject(new DOMException("The operation timed out.", "TimeoutError"));
    const caught = await ask(fetcher, 1).catch((cause: unknown) => cause);
    expect((caught as AiError).kind).toBe("timeout");
    expect((caught as Error).message).toMatch(/too long/i);
  });

  test("a question called off is dropped, the wait before another try included, and is no timeout", async () => {
    configure("k");
    chosen.import ??= "some-model";
    const request = { prompt: "P", schema: SCHEMA, schemaName: "test", model: "some-model", timeoutMs: 10_000 };
    const out = new AbortController();
    // As fetch does: rejects once its signal aborts.
    const waiting: Fetcher = (_url, init) => new Promise((_, reject) => init!.signal!.addEventListener("abort", () => reject(init!.signal!.reason)));
    const asked = apiProvider(() => connection, waiting).ask({ ...request, signal: out.signal });
    out.abort();
    await expect(asked).rejects.toMatchObject({ kind: "failed", message: CALLED_OFF });

    const between = new AbortController();
    let tries = 0;
    const busy: Fetcher = async () => {
      tries += 1;
      return new Response("", { status: 503 });
    };
    const ai = apiProvider(
      () => connection,
      busy,
      async () => between.abort()
    );
    await expect(ai.ask({ ...request, signal: between.signal })).rejects.toThrow(CALLED_OFF);
    expect(tries).toBe(1);
  });

  test("a network error is a failure naming what happened", async () => {
    configure("k");
    const fetcher: Fetcher = () => Promise.reject(new TypeError("connection refused"));
    const caught = await ask(fetcher, 1000).catch((cause: unknown) => cause);
    expect((caught as AiError).kind).toBe("failed");
    expect((caught as Error).message).toMatch(/connection refused/);
  });

  test("an answer cut off at the provider's limit is asked for once more with more room, and is otherwise said to be cut off", async () => {
    configure("k");
    const cut = { choices: [{ message: { content: "" }, finish_reason: "length" }] };
    const whole = { choices: [{ message: { content: "{}" }, finish_reason: "stop" }] };
    const answering = (...answers: [number, unknown][]) => {
      const bodies: Record<string, unknown>[] = [];
      const fetcher = async (_url: string, init?: RequestInit) => {
        bodies.push(JSON.parse(String(init?.body)));
        const [status, body] = answers[bodies.length - 1]!;
        return new Response(JSON.stringify(body), { status });
      };
      return { bodies, asked: ask(fetcher as never, 1000) };
    };
    const second = answering([200, cut], [200, whole]);
    expect(await second.asked).toBe("{}");
    expect(second.bodies.map((body) => body.max_completion_tokens)).toEqual([undefined, 32_000]);
    // Cut off twice, or the larger limit refused.
    await expect(answering([200, cut], [200, cut]).asked).rejects.toThrow(/ran out of room/);
    await expect(answering([200, cut], [400, {}]).asked).rejects.toThrow(/ran out of room/);
  });

  test("an envelope with no message content is malformed", async () => {
    configure("k");
    for (const body of [{ choices: [] }, { choices: [{ message: {} }] }, { choices: [{ message: { content: "" } }] }, "not json"]) {
      const caught = await ask(fakeFetch(200, body), 1000).catch((cause: unknown) => cause);
      expect(caught, JSON.stringify(body)).toBeInstanceOf(AiError);
      expect((caught as AiError).kind, JSON.stringify(body)).toBe("malformed");
    }
  });
});

describe("stripFence", () => {
  test("takes a fenced answer down to its JSON and leaves a bare one alone", () => {
    expect(stripFence('```json\n{"a":1}\n```')).toBe('{"a":1}');
    expect(stripFence('```\n{"a":1}\n```')).toBe('{"a":1}');
    expect(stripFence('  {"a":1} ')).toBe('{"a":1}');
  });
});

describe("the model names", () => {
  test("Gemini's models/ prefix is not part of the name Settings › AI model lists", () => {
    expect(modelName("models/gemini-flash-lite-latest")).toBe("gemini-flash-lite-latest");
    expect(modelName("gpt-4o-mini")).toBe("gpt-4o-mini");
  });

  test("each selected use is marked by whether the list names its model; an unselected one is left out", () => {
    const selected = { import: "a", restyle: "b", cook: "c" } as Record<string, string>;
    expect(checkModels(["models/a", "b"], (use) => selected[use] ?? null)).toEqual([
      { use: "import", model: "a", listed: true },
      { use: "restyle", model: "b", listed: true },
      { use: "cook", model: "c", listed: false },
    ]);
  });
});

describe("check", () => {
  test("without a key nothing is fetched", async () => {
    const fetcher = fakeFetch(200, { data: [] });
    const result = await apiProvider(() => connection, fetcher).check();
    expect(result.ok).toBe(false);
    expect(fetcher.calls).toHaveLength(0);
  });

  test("a GET of the model list with the key, never a completion", async () => {
    configure("k", "http://llm.lan/v1");
    Object.assign(chosen, { import: "m", restyle: "m", cook: "p" });
    const fetcher = fakeFetch(200, { data: [{ id: "m" }, { id: "p" }] });
    const result = await apiProvider(() => connection, fetcher).check();
    expect(fetcher.calls).toHaveLength(1);
    expect(fetcher.calls[0]?.url).toBe("http://llm.lan/v1/models");
    expect(fetcher.calls[0]?.init?.method).toBeUndefined();
    expect(fetcher.calls[0]?.init?.body).toBeUndefined();
    expect(new Headers(fetcher.calls[0]?.init?.headers).get("authorization")).toBe("Bearer k");
    expect(result).toEqual({
      ok: true,
      baseUrl: "http://llm.lan/v1",
      models: [
        { use: "import", model: "m", listed: true },
        { use: "restyle", model: "m", listed: true },
        { use: "cook", model: "p", listed: true },
      ],
      offered: [{ name: "m" }, { name: "p" }],
    });
  });

  test("lists what the provider offers by the name Settings › AI model lists, once each, sorted", async () => {
    configure("k");
    const gemini = { data: [{ id: "models/gemini-pro-latest" }, { id: "models/gemini-flash-lite-latest" }, { id: "gemini-flash-lite-latest" }] };
    const result = await apiProvider(() => connection, fakeFetch(200, gemini)).check();
    expect(result).toMatchObject({ ok: true, offered: [{ name: "gemini-flash-lite-latest" }, { name: "gemini-pro-latest" }] });
  });

  test("a rejected key says so", async () => {
    configure("bad");
    const result = await apiProvider(() => connection, fakeFetch(401, {})).check();
    expect(result).toMatchObject({ ok: false, message: expect.stringContaining("Check the key in Settings › AI model") });
  });

  test("a refusal carries the provider's own reason, since Gemini answers a bad key with 400", async () => {
    configure("bad");
    const gemini = [{ error: { code: 400, message: "API key not valid. Please pass a valid API key.", status: "INVALID_ARGUMENT" } }];
    expect(await apiProvider(() => connection, fakeFetch(400, gemini)).check()).toMatchObject({
      ok: false,
      message: "The model provider answered 400: API key not valid. Please pass a valid API key.",
    });
    expect(providerReason({ error: { message: "Incorrect API key provided" } })).toBe("Incorrect API key provided");
    expect(providerReason("<html>")).toBeNull();
  });

  test("a 404 is the address, not the model", async () => {
    configure("k");
    const result = await apiProvider(() => connection, fakeFetch(404, {})).check();
    expect(result).toMatchObject({ ok: false, message: expect.stringContaining("Check the endpoint in Settings › AI model") });
  });

  test("an unreachable host and a non-JSON answer both fail without throwing", async () => {
    configure("k");
    const refused: Fetcher = () => Promise.reject(new TypeError("connection refused"));
    expect(await apiProvider(() => connection, refused).check()).toMatchObject({ ok: false, message: expect.stringContaining("connection refused") });
    expect(await apiProvider(() => connection, fakeFetch(200, "<html>")).check()).toMatchObject({
      ok: false,
      message: expect.stringContaining("not with JSON"),
    });
  });
});
