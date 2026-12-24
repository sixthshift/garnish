// The one gate every model-backed feature reads — the import, the restyle and
// the cooking assistant all ask `aiAvailable` — and the two functions
// Settings › AI model saves and removes the provider with.
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { aiAvailable, chooseAiModel, getAiStatus, removeAiConnection, saveAiConnection } from "../../../src/api/rpc/ai";
import aiSettings from "../../../src/db/models/ai/repo";
import { DEFAULT_AI_BASE_URL } from "../../../src/server/ai/provider/api";
import { callServerFn, useTempDataDir } from "../../helpers/server";

useTempDataDir();

const KEY = "sk-a-long-secret-key-4f2a";

/** What the provider answers a save's check with: its model list, until a test says otherwise. */
let answer: () => Response;
const asked: { url: string; authorization: string | undefined }[] = [];

beforeEach(() => {
  answer = () => Response.json({ data: [{ id: "models/gemini-flash-latest" }] });
  asked.length = 0;
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    asked.push({ url, authorization: (init?.headers as Record<string, string> | undefined)?.authorization });
    return answer();
  });
});

afterEach(() => vi.unstubAllGlobals());

test("available only once a provider is saved, and not after it is removed", async () => {
  await expect(callServerFn(aiAvailable)).resolves.toEqual({ available: false });
  await callServerFn(saveAiConnection, { baseUrl: "", apiKey: KEY });
  await expect(callServerFn(aiAvailable)).resolves.toEqual({ available: true });
  await callServerFn(removeAiConnection);
  await expect(callServerFn(aiAvailable)).resolves.toEqual({ available: false });
  expect(aiSettings.connection()).toBeNull();
});

test("a save stores the key and the endpoint as typed, tidied, with Gemini's for an empty one", async () => {
  await callServerFn(saveAiConnection, { baseUrl: "", apiKey: `  ${KEY}  ` });
  expect(aiSettings.connection()).toEqual({ baseUrl: DEFAULT_AI_BASE_URL, apiKey: KEY });
  await callServerFn(saveAiConnection, { baseUrl: " http://ollama.lan:11434/v1/ ", apiKey: "ollama" });
  expect(aiSettings.connection()).toEqual({ baseUrl: "http://ollama.lan:11434/v1", apiKey: "ollama" });
});

test("nothing a browser is sent holds the key: only its last four characters", async () => {
  const saved = await callServerFn(saveAiConnection, { baseUrl: "", apiKey: KEY });
  const status = await callServerFn(getAiStatus);
  expect(status.keyEnding).toBe("4f2a");
  for (const sent of [saved, status]) expect(JSON.stringify(sent)).not.toContain("sk-a-long");
});

test("a save always needs the key, so an endpoint cannot be changed around the stored one", async () => {
  await callServerFn(saveAiConnection, { baseUrl: "", apiKey: KEY });
  await expect(callServerFn(saveAiConnection, { baseUrl: "https://elsewhere.test/v1", apiKey: "  " })).rejects.toThrow();
  expect(aiSettings.connection()).toEqual({ baseUrl: DEFAULT_AI_BASE_URL, apiKey: KEY });
});

test("an endpoint that is not an http or https address is refused, and nothing is saved", async () => {
  await expect(callServerFn(saveAiConnection, { baseUrl: "file:///etc/passwd", apiKey: KEY })).rejects.toThrow(/http or https address/);
  expect(aiSettings.connection()).toBeNull();
});

test("a save checks the typed provider first, with the typed key, and hands the page its models", async () => {
  const { check } = await callServerFn(saveAiConnection, { baseUrl: "http://ollama.lan:11434/v1", apiKey: KEY });
  expect(asked).toEqual([{ url: "http://ollama.lan:11434/v1/models", authorization: `Bearer ${KEY}` }]);
  expect(check).toMatchObject({ ok: true, offered: [{ name: "gemini-flash-latest" }] });
});

test("a provider that refuses the key is not saved, and the one that worked stays", async () => {
  await callServerFn(saveAiConnection, { baseUrl: "", apiKey: KEY });
  answer = () => new Response("{}", { status: 401 });
  const refused = await callServerFn(saveAiConnection, { baseUrl: "https://elsewhere.test/v1", apiKey: "a-wrong-key-entirely" });
  expect(refused.check).toMatchObject({ ok: false, message: expect.stringContaining("rejected the API key") });
  expect(refused.status.baseUrl).toBe(DEFAULT_AI_BASE_URL);
  expect(aiSettings.connection()).toEqual({ baseUrl: DEFAULT_AI_BASE_URL, apiKey: KEY });
});

test("with none saved, a provider that does not answer leaves the AI off", async () => {
  answer = () => new Response("not found", { status: 404 });
  const refused = await callServerFn(saveAiConnection, { baseUrl: "http://nothing.lan/v1", apiKey: KEY });
  expect(refused.check.ok).toBe(false);
  expect(aiSettings.connection()).toBeNull();
});

test("one choice gives every feature the same model, and a feature can still be given its own", async () => {
  const all = await callServerFn(chooseAiModel, { use: "all", model: "gemini-flash-latest" });
  expect(all.models.map((row) => row.model)).toEqual(["gemini-flash-latest", "gemini-flash-latest", "gemini-flash-latest"]);
  const one = await callServerFn(chooseAiModel, { use: "cook", model: null });
  expect(one.models).toEqual([
    { use: "import", model: "gemini-flash-latest" },
    { use: "restyle", model: "gemini-flash-latest" },
    { use: "cook", model: null },
  ]);
});
