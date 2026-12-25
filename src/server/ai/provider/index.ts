// The providers: one file per way of reaching a model, each an `AiClient`
// (../client.ts). There is one, `api`, and it reads the connection saved in
// Settings › AI model (`ai_connection`) on every call: with none saved the AI is
// off, and every question and check says so. This index is the one place that
// wires it; everything else imports the default export and asks it:
// `import ai from "…/ai/provider"; ai.ask(…)`. Tests and the labs bring their
// own (`apiProvider(() => connection, fakeFetch)`, or a fake that answers from
// a fixture).

import aiSettings from "../../../db/models/ai/repo";
import diagnostics, { type Diagnostics } from "../../core/diagnostics";
import { type AiClient, readChosenModels } from "../client";
import { apiProvider } from "./api";

/**
 * `client` with every question timed and written down:
 * a line on stdout for each answer, and a recorded error for each failure,
 * naming the endpoint, the model, what was asked for and how long it took. A
 * question called off by whoever asked is a line on stdout and no error. The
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
        endpoint: client.status().baseUrl,
        model: request.model,
        asked: request.schemaName,
        seconds: Math.round((clock() - started) / 100) / 10,
      });
      try {
        const answer = await client.ask(request);
        log.note({ source: "ai", name: request.schemaName, message: "Answered", ...fields(), chars: answer.length });
        return answer;
      } catch (error) {
        if (request.signal?.aborted) log.note({ source: "ai", name: request.schemaName, message: "Called off", ...fields() });
        else log.failure("ai", request.schemaName, error, fields());
        throw error;
      }
    },
  };
}

// Each use's model is the one chosen in Settings › AI model.
readChosenModels((use) => aiSettings.model(use));

/** The server's client: the one provider over the connection saved in Settings › AI model. */
export default withDiagnostics(apiProvider(() => aiSettings.connection()));
