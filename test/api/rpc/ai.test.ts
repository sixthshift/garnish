// The one gate every model-backed feature reads — the import, the restyle and
// the cooking assistant all ask `aiAvailable` — and the two functions
// Settings › AI saves and removes the provider with.
import { expect, test } from "vitest";
import { aiAvailable, getAiStatus, removeAiConnection, saveAiConnection } from "../../../src/api/rpc/ai";
import aiSettings from "../../../src/db/models/ai/repo";
import { DEFAULT_AI_BASE_URL } from "../../../src/server/ai/provider/api";
import { callServerFn, useTempDataDir } from "../../helpers/server";

useTempDataDir();

const KEY = "sk-a-long-secret-key-4f2a";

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
