// What a page last loaded, kept in memory for as long as the app is open, so
// that moving back to a page already seen with no connection shows what it
// had rather than an error (decisions.md row 263). Nothing is stored on the
// device: closing the app or reloading it forgets everything, and a page not
// loaded since it opened still says it needs a connection.

import { isNetworkError } from "../../lib/errors";

/** How many pages' loads are remembered, the oldest forgotten first. */
export const REMEMBERED_LOADS = 50;

/** What a route's loader is handed that says which page it is loading: its path's params and its search's deps. */
type LoaderArgs = { params?: unknown; deps?: unknown };

export type LoaderMemory = {
  /** `loader` for route `routeId`, remembering each result and answering with the last one when the network fails. */
  wrap: <A extends LoaderArgs, R>(routeId: string, loader: (args: A) => R | Promise<R>) => (args: A) => Promise<R>;
  /** Whether a remembered load has been shown since this was last asked; asking clears it. */
  takeServedStale: () => boolean;
};

/** The key one page's load is remembered under. Pure. */
export function loadKey(routeId: string, args: LoaderArgs): string {
  return JSON.stringify([routeId, args.params ?? null, args.deps ?? null]);
}

/** A memory of up to `limit` loads. */
export function createLoaderMemory(limit = REMEMBERED_LOADS): LoaderMemory {
  const loads = new Map<string, unknown>();
  let servedStale = false;
  const remember = (key: string, value: unknown) => {
    loads.delete(key);
    loads.set(key, value);
    if (loads.size > limit) loads.delete(loads.keys().next().value as string);
  };
  return {
    wrap: (routeId, loader) => async (args) => {
      const key = loadKey(routeId, args);
      try {
        const value = await loader(args);
        remember(key, value);
        return value;
      } catch (error) {
        // Only a failed network is answered from memory: a not-found, a redirect or a fault is the page's to show.
        if (!isNetworkError(error) || !loads.has(key)) throw error;
        servedStale = true;
        return loads.get(key) as Awaited<ReturnType<typeof loader>>;
      }
    },
    takeServedStale() {
      const served = servedStale;
      servedStale = false;
      return served;
    },
  };
}

/** The app's one memory, shared by the router that fills it and the shell that refreshes after it. */
export const loaderMemory = createLoaderMemory();

const WRAPPED = Symbol("garnish.rememberedLoader");

/** A route as far as remembering its loads goes. */
type RouteLike = { id: string; options: { loader?: unknown } };

/**
 * Put every route's loader behind `memory`. A loader given as a function is
 * wrapped once, however often this runs; one given as an object (with its own
 * reload mode) is left alone, as no route has one.
 */
export function rememberLoads(routes: Iterable<RouteLike>, memory: LoaderMemory = loaderMemory): void {
  for (const route of routes) {
    const loader = route.options.loader;
    if (typeof loader !== "function" || WRAPPED in loader) continue;
    const wrapped = memory.wrap(route.id, loader as (args: LoaderArgs) => unknown);
    route.options.loader = Object.assign(wrapped, { [WRAPPED]: true });
  }
}
