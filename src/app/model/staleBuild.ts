// A page left open across a deploy still runs the build it loaded. The first
// time it reaches for a piece it has not loaded yet (a screen, a library
// chapter) that file is gone, since every build names its files anew. Vite
// tells the window (`vite:preloadError`); the answer is to load the page
// again, so it runs the build the server has now (decisions.md row 263).

import { browserStorage, type StorageLike } from "../../lib/storage";

/** Where the time of the last such reload is kept, for this tab only. */
export const STALE_RELOAD_KEY = "garnish.staleBuildReload";

/** A second failure this soon after a reload is not a deploy: the page is left to show it. */
export const STALE_RELOAD_GAP_MS = 10_000;

/**
 * Whether a piece that would not load calls for a reload: not offline, where
 * the server cannot send the new build either and the page says it is
 * offline, and not again straight after one, which would loop. Pure.
 */
export function shouldReload(online: boolean, lastReload: number | null, now: number): boolean {
  if (!online) return false;
  return lastReload === null || now - lastReload >= STALE_RELOAD_GAP_MS;
}

/** The slice of `window` used. */
export type StaleBuildWindow = {
  navigator: { onLine: boolean };
  location: { reload: () => void };
  addEventListener: (type: "vite:preloadError", listener: () => void) => void;
  removeEventListener: (type: "vite:preloadError", listener: () => void) => void;
};

/**
 * Reload the page when a piece of it will not load and that looks like a
 * deploy. The error still goes on to the page's error view, in case the
 * reload is refused. Returns the undo.
 */
export function installStaleBuildReload(
  target: StaleBuildWindow,
  storage: StorageLike | undefined = browserStorage("session"),
  now: () => number = Date.now
): () => void {
  const onPreloadError = () => {
    // Without somewhere to note the reload, the next failure could not tell it from a loop: no reload at all.
    if (!storage) return;
    try {
      const stored = Number(storage.getItem(STALE_RELOAD_KEY));
      if (!shouldReload(target.navigator.onLine, stored > 0 ? stored : null, now())) return;
      storage.setItem(STALE_RELOAD_KEY, String(now()));
    } catch {
      return;
    }
    target.location.reload();
  };
  target.addEventListener("vite:preloadError", onPreloadError);
  return () => target.removeEventListener("vite:preloadError", onPreloadError);
}
