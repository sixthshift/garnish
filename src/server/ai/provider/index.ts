// The providers: one file per way of reaching a model, each an `AiClient`
// (../client.ts). `AI_PROVIDER` routes: `api`, the one provider, reads
// `AI_API_KEY` and `AI_BASE_URL`. It has no default — a `.env` says which AI it
// uses in one line — so unset, or set to anything else, the AI is off and
// Settings says why; `claude-code`, a provider garnish once had, is refused by
// name. This index is the one
// place that chooses; everything else imports the default export and asks it:
// `import ai from "…/ai/provider"; ai.ask(…)`. Tests and the labs bring their
// own (`apiProvider(fakeFetch)`, or a fake that answers from a fixture).

import aiSettings from "../../../db/models/ai/repo";
import diagnostics, { type Diagnostics } from "../../core/diagnostics";
import { AI_PROVIDERS, type AiClient, AiError, type AiProviderName, readChosenModels } from "../client";
import { apiProvider } from "./api";

/** `AI_PROVIDER`, read: a provider's name, or why there is none. Pure. */
export function providerChoice(value = process.env.AI_PROVIDER): { name: AiProviderName } | { problem: string } {
  const raw = (value ?? "").trim();
  if ((AI_PROVIDERS as readonly string[]).includes(raw)) return { name: raw as AiProviderName };
  if (raw === "") {
    return { problem: "No AI provider is set. Set AI_PROVIDER to api (with AI_API_KEY) to use this." };
  }
  if (raw === "claude-code") {
    return {
      problem: "AI_PROVIDER is claude-code, which is no longer offered. Set AI_PROVIDER=api with AI_API_KEY, then choose each model again in Settings › AI.",
    };
  }
  return { problem: `AI_PROVIDER is "${raw}", which is not a provider here. Set it to api.` };
}

/** The provider a name stands for. */
export function providerNamed(_name: AiProviderName): AiClient {
  return apiProvider();
}

/** The client when no provider is chosen: never configured, and every question and check says why. */
export function noProvider(problem: string): AiClient {
  return {
    configured: () => false,
    model: () => "",
    status: () => ({ provider: null, problem, credential: "", configured: false, baseUrl: "", isDefaultProvider: false, models: [] }),
    check: async () => ({ ok: false, baseUrl: "", message: problem }),
    ask: async () => {
      throw new AiError("unavailable", problem);
    },
  };
}

/**
 * `client` with every question timed and written down:
 * a line on stdout for each answer, and a recorded error for each failure,
 * naming the provider, the model, what was asked for and how long it took. The
 * error is thrown on unchanged. The one place every model call passes, so the
 * import, the restyle and the cooking assistant are covered alike.
 */
export function withDiagnostics(
  client: AiClient,
  log: Pick<Diagnostics, "note" | "failure"> = diagnostics,
  clock: () => number = () => performance.now()
): AiClient {
  return {
    configured: () => client.configured(),
    model: (use) => client.model(use),
    status: () => client.status(),
    check: () => client.check(),
    ask: async (request) => {
      const started = clock();
      const fields = () => ({
        provider: client.status().provider,
        model: request.model,
        asked: request.schemaName,
        seconds: Math.round((clock() - started) / 100) / 10,
      });
      try {
        const answer = await client.ask(request);
        log.note({ source: "ai", name: request.schemaName, message: "Answered", ...fields(), chars: answer.length });
        return answer;
      } catch (error) {
        log.failure("ai", request.schemaName, error, fields());
        throw error;
      }
    },
  };
}

/**
 * The server's client. `AI_PROVIDER` is read on every call, as every other AI
 * variable is, so changing provider does not need the app restarted.
 */
export function serverClient(): AiClient {
  const current = () => {
    const choice = providerChoice();
    return "name" in choice ? providerNamed(choice.name) : noProvider(choice.problem);
  };
  return {
    configured: () => current().configured(),
    model: (use) => current().model(use),
    status: () => current().status(),
    check: () => current().check(),
    ask: (request) => current().ask(request),
  };
}

// Each use's model is the one chosen in Settings › AI.
readChosenModels((use) => aiSettings.model(use));

export default withDiagnostics(serverClient());
