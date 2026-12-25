// Where each import being read has got to, for the screen that waits on it. In memory: a reading lives no longer than the
// request that asked for it, and a restart ends both.

import type { InterpretStage } from "../ai/interpret";

const stages = new Map<string, InterpretStage>();

/** Run a reading, its stage kept under `wait`, the id its screen made up, until it ends either way. */
export async function staged<T>(wait: string, run: (onStage: (stage: InterpretStage) => void) => Promise<T>): Promise<T> {
  try {
    return await run((stage) => stages.set(wait, stage));
  } finally {
    stages.delete(wait);
  }
}

/** The stage of the reading under `wait`; null when there is none. */
export const stageOf = (wait: string): InterpretStage | null => stages.get(wait) ?? null;
