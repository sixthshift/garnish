import { getRequest } from "@tanstack/react-start/server";

/**
 * Aborted when whoever made this request stops waiting for it: Cancel, Skip, a
 * closed tab. For a server function that asks a model, whose answer is minutes
 * of the provider's time. Undefined outside a request. Call it only inside a
 * handler, so that the client build drops it.
 */
export function callerGone(): AbortSignal | undefined {
  try {
    return getRequest().signal;
  } catch {
    return undefined;
  }
}
