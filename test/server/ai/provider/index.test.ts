// The server's client: the one provider over the connection saved in
// Settings › AI model, read from the database on every call. Nothing is asked of a
// model here.
import { describe, expect, test } from "vitest";
import aiSettings from "../../../../src/db/models/ai/repo";
import { AiError } from "../../../../src/server/ai/client";
import serverAi from "../../../../src/server/ai/provider";
import { DEFAULT_AI_BASE_URL } from "../../../../src/server/ai/provider/api";
import { connectAi } from "../../../helpers/ai";
import { useTempDataDir } from "../../../helpers/server";

describe("the server's client", () => {
  // The connection and the model choices live in the database: a fresh one has none, whatever the developer's own has.
  useTempDataDir();

  test("with nothing saved the AI is off: not configured, the check fails and a question is unavailable, each saying where to set it up", async () => {
    expect(serverAi.configured()).toBe(false);
    expect(serverAi.status()).toMatchObject({ configured: false, baseUrl: "", keyEnding: null });
    expect(await serverAi.check()).toEqual({ ok: false, baseUrl: "", message: expect.stringContaining("Settings › AI model") });
    const caught = await serverAi.ask({ prompt: "P", schema: {}, schemaName: "s", model: "m", timeoutMs: 1 }).catch((cause: unknown) => cause);
    expect(caught).toBeInstanceOf(AiError);
    expect(caught).toMatchObject({ kind: "unavailable", message: expect.stringContaining("Settings › AI model") });
  });

  test("the environment sets nothing: the variables an older garnish read are ignored", () => {
    Object.assign(process.env, { AI_PROVIDER: "api", AI_API_KEY: "k", AI_BASE_URL: "https://provider.test/v1" });
    try {
      expect(serverAi.configured()).toBe(false);
    } finally {
      for (const name of ["AI_PROVIDER", "AI_API_KEY", "AI_BASE_URL"]) delete process.env[name];
    }
  });

  test("a saved connection is read on the next call, and so is its removal", () => {
    connectAi("a-key-long-enough-9z8y");
    expect(serverAi.configured()).toBe(true);
    expect(serverAi.status()).toMatchObject({ configured: true, baseUrl: DEFAULT_AI_BASE_URL, keyEnding: "9z8y", isDefaultProvider: true });
    expect(() => serverAi.model("import")).toThrow(/No Recipe import model is selected/);

    aiSettings.connect({ baseUrl: "http://ollama.lan:11434/v1", apiKey: "ollama" });
    expect(serverAi.status()).toMatchObject({ baseUrl: "http://ollama.lan:11434/v1", keyEnding: null, isDefaultProvider: false });

    aiSettings.disconnect();
    expect(serverAi.configured()).toBe(false);
  });

  test("removing the connection keeps the models chosen", () => {
    connectAi();
    aiSettings.choose("cook", "chat-model");
    aiSettings.disconnect();
    expect(aiSettings.connection()).toBeNull();
    expect(aiSettings.model("cook")).toBe("chat-model");
  });
});
