// The AI client: the one language the app speaks to a model in. An `AiClient`
// knows whether it is configured, which model each use asks, what Settings
// shows of it, how to test it, and how to ask it a question. The features —
// the import, the restyle, the cooking assistant — hold an `AiClient` and never learn
// what is behind it. A provider is one implementation of it, one file per way
// of reaching a model under provider/ — today api.ts alone — and the folder's
// index gives it the connection saved in Settings › AI model.

import { CALLED_OFF } from "../core/errors";

/** How long a call is given before the request is aborted. A recipe answers in seconds; a minute is the outer bound. */
export const AI_TIMEOUT_MS = 60_000;

/** Why a call did not produce an answer. The screen shows `message`; the kind is what a test asserts on. */
export type AiFailure = "unavailable" | "timeout" | "failed" | "malformed";

/** A failed call, carrying which of the four ways it failed. Never a partial write: nothing is written here at all. */
export class AiError extends Error {
  readonly kind: AiFailure;
  constructor(kind: AiFailure, message: string) {
    super(message);
    this.name = "AiError";
    this.kind = kind;
  }
}

/** The same shape the URL import injects, so a test can drive the HTTP path with a fake `fetch`. */
export type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

/** The three things the app asks a model for: the import, the restyle and the cooking assistant (the planner is rules alone). Each may name its own model. */
export type AiUse = "import" | "restyle" | "cook";

export const AI_USES = ["import", "restyle", "cook"] as const satisfies readonly AiUse[];

/** Each use as Settings › AI model names it. */
export const AI_USE_LABELS: Record<AiUse, string> = {
  import: "Recipe import",
  restyle: "Restyle",
  cook: "Cooking assistant",
};

/** A use's model as Settings shows it: the one selected, or null when none is. */
export type StatusModel = { use: AiUse; model: string | null };

/**
 * One question: the prompt as a single user turn, the answer's JSON Schema and
 * its name as structured output, the model, and the deadline. The schema is
 * required because a provider has no question of its own.
 */
export type AiRequest = {
  prompt: string;
  schema: object;
  schemaName: string;
  model: string;
  timeoutMs: number;
  /** Aborted once nobody waits for the answer, which ends the question. */
  signal?: AbortSignal;
};

/** One configured model and whether the provider lists it. */
export type CheckedModel = { use: AiUse; model: string; listed: boolean };

/** A model the provider offers, by the name Settings › AI model lists. */
export type OfferedModel = { name: string };

/**
 * Settings' "Test connection": the models each use asks, every model the
 * provider offers, or why the provider could not be reached. The model list is
 * behind the key, so a check that succeeds has proved it.
 */
export type ConnectionCheck = { ok: true; baseUrl: string; models: CheckedModel[]; offered: OfferedModel[] } | { ok: false; baseUrl: string; message: string };

/**
 * What Settings shows of the configuration: whether a connection is saved,
 * where it reaches, the end of its key — never the key — and the model each
 * use asks. With none saved, `baseUrl` is empty and `keyEnding` null.
 */
export type AiStatus = {
  configured: boolean;
  baseUrl: string;
  /** The key's last four characters, to tell one key from another; null with no key, or one too short to show any of. */
  keyEnding: string | null;
  isDefaultProvider: boolean;
  models: StatusModel[];
};

/**
 * What the app asks a model through, whichever provider implements it.
 * The connection is read from Settings › AI model at call time, so a key saved there
 * applies to the next question.
 */
export interface AiClient {
  /** Whether a model can be asked at all: the gate for every feature that asks one. */
  configured(): boolean;
  /** The model a use asks: the one selected in Settings › AI model. Throws an `AiError` of kind unavailable, naming the use, when none is. */
  model(use: AiUse): string;
  /** What Settings shows. */
  status(): AiStatus;
  /** Prove the configuration without spending a token. Never throws. */
  check(): Promise<ConnectionCheck>;
  /** Ask one question; the answer's text, or an `AiError` saying which way it failed. */
  ask(request: AiRequest): Promise<string>;
}

/**
 * Ask `ai` one question, every failure an `AiError`: a client's own passes
 * through, and anything else thrown (a fake, a fault below the provider) is
 * `failed`, naming what was thrown. What the import, the restyle and the
 * cooking assistant all ask through, so each screen sees one of the four kinds.
 */
export async function askModel(ai: AiClient, request: AiRequest): Promise<string> {
  try {
    return await ai.ask(request);
  } catch (cause) {
    if (cause instanceof AiError) throw cause;
    throw new AiError("failed", `The model could not be reached: ${cause instanceof Error ? cause.message : String(cause)}`);
  }
}

/**
 * `ai` for as long as somebody waits: once `signal` aborts, the question out
 * is dropped and no other is asked. A provider may answer one question at a
 * time, so an import that was cancelled would otherwise hold up the next one.
 * With no signal it is `ai` itself.
 */
export function whileWanted(ai: AiClient, signal: AbortSignal | undefined): AiClient {
  if (signal === undefined) return ai;
  return {
    configured: () => ai.configured(),
    model: (use) => ai.model(use),
    status: () => ai.status(),
    check: () => ai.check(),
    ask: async (request) => {
      if (signal.aborted) throw new AiError("failed", CALLED_OFF);
      return await ai.ask({ ...request, signal });
    },
  };
}

/** Where a model chosen in Settings is read from; the server points it at `ai_setting` (provider/index.ts). None until then, so a test sees no model selected until it selects one (`useChosenModels`). */
let chosenModel: (use: AiUse) => string | null = () => null;

/** Point `modelFor` at the models chosen in Settings. Returns the reader it replaced, for a test to put back. */
export function readChosenModels(reader: (use: AiUse) => string | null): (use: AiUse) => string | null {
  const was = chosenModel;
  chosenModel = reader;
  return was;
}

/**
 * A use's model: the one selected in Settings › AI model, or null when none is. There is no default: garnish cannot know which of
 * an unknown provider's models can answer, so it never guesses. A reader that
 * throws (no database yet) is no selection.
 */
export function modelFor(use: AiUse): string | null {
  let chosen: string | null = null;
  try {
    chosen = chosenModel(use);
  } catch {
    chosen = null;
  }
  const name = (chosen ?? "").trim();
  return name === "" ? null : name;
}

/** A use's model, or an `AiError` saying which to select: what a provider's `model` is. */
export function requireModel(use: AiUse): string {
  const model = modelFor(use);
  if (model === null) throw new AiError("unavailable", `No ${AI_USE_LABELS[use]} model is selected. Choose one in Settings › AI model.`);
  return model;
}

/** Re-exported for the restyle pass and the tests; the function itself is the domain's. */
