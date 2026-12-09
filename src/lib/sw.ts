// Registering the service worker, which is there for timer notifications alone
// (src/sw/worker.ts). It keeps no copy of the app, so there is no update to
// watch for: the next page load is the new build.

/** The slice of `navigator` used. `serviceWorker` is absent in unsupported or insecure contexts. */
export type ServiceWorkerNavigatorLike = {
  serviceWorker?: { register: (url: string, options?: { scope?: string }) => Promise<unknown> };
};

export const SW_URL = "/sw.js";

/**
 * Register `/sw.js` at scope `/` when `production` and the API exists.
 * Returns whether a registration was attempted. Never throws or rejects: a
 * worker that will not register only means no timer notifications.
 */
export function registerServiceWorker(navigatorLike: ServiceWorkerNavigatorLike | undefined, production: boolean): boolean {
  const api = navigatorLike?.serviceWorker;
  // In dev there is no /sw.js.
  if (!production || !api) return false;
  try {
    void Promise.resolve(api.register(SW_URL, { scope: "/" })).catch(() => {});
  } catch {
    return false;
  }
  return true;
}
