// A route's page, downloaded from its own file the first time it is drawn.
// TanStack Router's `lazyRouteComponent` reloads the whole page when that
// file will not load, taking it for a deploy that renamed the file. Offline,
// that reload lands on the browser's own error page, so here a file that will
// not load while the browser is offline is the connection's failure instead:
// the page says it needs a connection, as any page does whose read fails
// (decisions.md row 263). Online it is still a deploy, and the page reloads.

import { lazyRouteComponent } from "@tanstack/react-router";

/**
 * What a failed page download is reported as: itself while online, so the
 * page reloads onto the new build; offline, a plain network failure, which
 * the router shows as the error view and nothing reloads over. Pure.
 */
export function pageLoadFailure(error: unknown, online: boolean): unknown {
  return online ? error : new TypeError("Failed to fetch", { cause: error });
}

/** Whether the browser says it has a network; true where there is no browser to ask. */
function browserOnline(): boolean {
  return typeof navigator === "undefined" || navigator.onLine !== false;
}

/** `lazyRouteComponent` for a route's page, with an offline failure that does not reload. */
export function lazyPage<T extends Record<string, unknown>, K extends keyof T = "default">(importer: () => Promise<T>, exportName?: K) {
  return lazyRouteComponent(
    () =>
      importer().catch((error: unknown) => {
        throw pageLoadFailure(error, browserOnline());
      }),
    exportName
  );
}
