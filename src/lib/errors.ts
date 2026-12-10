export type ErrorDescription = {
  title: string;
  detail: string;
  /** True when the failure is the network, not the app. */
  network: boolean;
};

/** Whether `error` is the TypeError a failed `fetch` rejects with, in any browser or in Bun. Pure. */
export function isNetworkError(error: unknown): boolean {
  if (!(error instanceof TypeError)) return false;
  return /fetch|network|load failed/i.test(error.message);
}

/**
 * Title and detail for an error view. A network failure while the browser
 * says it is offline is the user's connection; while online it is the server;
 * anything else is shown as itself. Pure.
 */
export function describeError(error: unknown, online = true): ErrorDescription {
  if (isNetworkError(error)) {
    if (!online) {
      // The app's bar says the phone is offline; this says what that means for the page.
      return {
        title: "This page needs a connection",
        detail: "Pages opened since garnish started still work. This one comes from the server, and loads when you are back online.",
        network: true,
      };
    }
    return { title: "Can't reach garnish", detail: "The server is not answering. Check it is running, then retry.", network: true };
  }
  const message = error instanceof Error ? error.message : String(error);
  return { title: "Something went wrong", detail: message === "" ? "No details were given." : message, network: false };
}

/** A thrown value as a line a person can read. Pure. */
export function messageFrom(error: unknown): string {
  if (error instanceof Error) return error.message;
  const text = String(error);
  return text === "" ? "Something went wrong." : text;
}
