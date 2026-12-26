// Settings › AI model as it renders: the connection and each use's model.
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { modelOptions, modelsLead, sharedModel } from "../../../../../../src/app/features/settings/components/ai/ModelsPanel";
import { AiTab, connectionState } from "../../../../../../src/app/features/settings/components/tabs/AiTab";

describe("AiTab render", () => {
  const status = {
    configured: true,
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    keyEnding: "4f2a",
    isDefaultProvider: true,
    models: [
      { use: "import" as const, model: null },
      { use: "restyle" as const, model: "gemini-flash-latest" },
      { use: "cook" as const, model: null },
    ],
  };

  const off = { configured: false, baseUrl: "", keyEnding: null, isDefaultProvider: false, models: status.models };

  test("the provider, the models and turning it off, in that order, with every feature named", () => {
    const html = renderToString(<AiTab status={status} />);
    const at = (text: string) => html.indexOf(text);
    expect(at(">Provider<")).toBeGreaterThan(-1);
    expect(at(">Provider<")).toBeLessThan(at(">Connection<"));
    expect(at(">Connection<")).toBeLessThan(at(">Models<"));
    expect(at(">Models<")).toBeLessThan(at(">Turn off AI<"));
    for (const label of ["Recipe import", "Restyle", "Cooking assistant"]) expect(html).toContain(label);
    // The planner plans by the household's rules, with no model.
    expect(html).not.toContain("Planner model");
    expect(html).not.toMatch(/AI_(IMPORT|RESTYLE|PLANNER|COOK)_MODEL/);
  });

  test("one choice serves every feature, and features that differ open a dropdown each", () => {
    // Restyle alone has a model, so the features differ and each shows its own.
    const differing = renderToString(<AiTab status={status} />);
    expect(differing).toContain('aria-label="Model for every feature"');
    expect(differing).toContain("Different for each feature");
    for (const label of ["Recipe import", "Restyle", "Cooking assistant"]) expect(differing).toContain(`aria-label="${label} model"`);

    // Sharing one, each feature says only whether it is on.
    const same = renderToString(<AiTab status={{ ...status, models: status.models.map((row) => ({ ...row, model: "gemini-flash-latest" })) }} />);
    expect(same).toContain('aria-label="Model for every feature"');
    expect(same).not.toContain('aria-label="Restyle model"');
    expect(same).toContain(">On<");
  });

  test("the model every feature shares: its name, null for none, undefined when they differ", () => {
    expect(sharedModel(status.models)).toBeUndefined();
    expect(sharedModel(status.models.map((row) => ({ ...row, model: null })))).toBeNull();
    expect(sharedModel(status.models.map((row) => ({ ...row, model: "m" })))).toBe("m");
  });

  test("a dropdown offers Not selected, then the provider's models, and no default; a selected model it does not list stays", () => {
    const offered = [{ name: "gemini-flash-latest" }, { name: "gpt-5-mini" }];
    expect(modelOptions("gemini-flash-latest", offered)).toEqual([
      { value: "__none__", label: "Not selected" },
      { value: "gemini-flash-latest", label: "gemini-flash-latest" },
      { value: "gpt-5-mini", label: "gpt-5-mini" },
    ]);
    expect(modelOptions("retired-model", offered).map((option) => option.value)).toEqual(["__none__", "retired-model", "gemini-flash-latest", "gpt-5-mini"]);
    // Before the list arrives, the model selected is still an option, so the dropdown shows it.
    expect(modelOptions("gemini-flash-latest", null).map((option) => option.value)).toEqual(["__none__", "gemini-flash-latest"]);
    expect(modelOptions(null, null).map((option) => option.value)).toEqual(["__none__"]);
  });

  test("the models' lead says what to do next: choose one, or why none can be chosen", () => {
    const none = status.models.map((row) => ({ ...row, model: null }));
    expect(modelsLead(none, null)).toMatch(/^Choose a model to turn the features on/);
    expect(modelsLead(status.models, null)).toMatch(/^A feature with no model is off/);
    expect(modelsLead(status.models, { ok: false, baseUrl: "x", message: "no" })).toMatch(/once it connects/);
  });

  test("shows the endpoint and the end of the key, with Change, Check again and Turn off, and names no environment variable", () => {
    const html = renderToString(<AiTab status={status} />);
    expect(html).toContain("https://generativelanguage.googleapis.com/v1beta/openai");
    expect(html).toMatch(/data-testid="ai-key-status"[^>]*>.*●●●●.*4f2a.*Set, ending in.*4f2a/);
    for (const label of [">Change<", ">Turn off<", "Check again"]) expect(html).toContain(label);
    expect(html).not.toMatch(/AI_(PROVIDER|API_KEY|BASE_URL)/);
    expect(html).toMatch(/may train on what is sent/);
    // The provider is shown in the page, not typed there, until Change.
    expect(html).not.toContain('type="password"');
  });

  test("a key too short to show any of reads Set alone, and another provider drops the free-tier caveat", () => {
    const html = renderToString(<AiTab status={{ ...status, keyEnding: null, isDefaultProvider: false, baseUrl: "http://llm.lan/v1" }} />);
    expect(html).toMatch(/data-testid="ai-key-status"[^>]*>.*●●●●.*>Set</);
    expect(html).not.toContain("ending in");
    expect(html).not.toMatch(/may train on what is sent/);
  });

  test("the connection row says what the last check found, in the provider's words when it failed", () => {
    const models = [{ use: "import" as const, model: "haiku", listed: true }];
    expect(connectionState(null, true)).toMatchObject({ badge: "Checking…", intent: "neutral" });
    expect(connectionState({ ok: true, baseUrl: "x", models, offered: [{ name: "haiku" }] }, false)).toEqual({
      badge: "Connected",
      intent: "success",
      line: "The provider answered and offers 1 model. The check uses no tokens.",
    });
    expect(connectionState({ ok: false, baseUrl: "x", message: "The model provider rejected the API key." }, false)).toEqual({
      badge: "Not connected",
      intent: "danger",
      line: "The model provider rejected the API key.",
    });
  });

  test("with no provider the form is the page: the endpoint and the key, no kinds of provider, and nothing else", () => {
    const html = renderToString(<AiTab status={off} />);
    for (const present of [">Endpoint", ">API key", ">Connect<", 'type="password"']) expect(html).toContain(present);
    for (const absent of ["Google Gemini", "Another service", "On my network", 'role="radio"']) expect(html).not.toContain(absent);
    expect(html).toContain("Everything else works without one");
    expect(html).not.toContain("ai-key-status");
    // Nothing saved to go back to, so no Cancel; and no models or turning off before there is a provider.
    for (const absent of [">Cancel<", ">Models<", "Check again", ">Change<", ">Turn off<"]) expect(html).not.toContain(absent);
  });
});
