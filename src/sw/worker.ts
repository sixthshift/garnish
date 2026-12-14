// The service worker is here for notifications alone (a timer done, a week planned): a push becomes a
// notification, and a tap on it lands on the timer's page. It keeps no copy of
// anything and answers no request, so every page and every read comes from the
// server, and a deploy is in the next page load (decisions.md row 263).

import { isPlannedPush, isTimerPush, plannedNotification, timerNotification } from "./push";

/** The slice of `CacheStorage` used: enough to clear what an older worker kept. */
export type CacheStorageLike = {
  keys: () => Promise<string[]>;
  delete: (name: string) => Promise<boolean>;
};

export type ExtendableEventLike = { waitUntil: (promise: Promise<unknown>) => void };
/** The slice of a `push` event: the payload, decoded as JSON, or nothing. */
export type PushEventLike = ExtendableEventLike & { data: { json: () => unknown } | null };
/** The slice of a `notificationclick` event: the notification tapped, with what the push put on it. */
export type NotificationEventLike = ExtendableEventLike & { notification: { data?: unknown; close: () => void } };

/** The slice of a window `Client` the click handler uses. */
export type WindowClientLike = { url: string; focus: () => Promise<unknown>; navigate: (url: string) => Promise<unknown> };

/** The slice of `ServiceWorkerGlobalScope` used. */
export type ServiceWorkerScopeLike = {
  location: { origin: string };
  caches: CacheStorageLike;
  skipWaiting: () => Promise<void>;
  clients: {
    claim: () => Promise<void>;
    matchAll: (options: { type: "window"; includeUncontrolled: boolean }) => Promise<WindowClientLike[]>;
    openWindow: (url: string) => Promise<unknown>;
  };
  registration: { showNotification: (title: string, options: { body: string; tag: string; icon: string; data: unknown }) => Promise<void> };
  addEventListener: {
    (type: "install", listener: (event: ExtendableEventLike) => void): void;
    (type: "activate", listener: (event: ExtendableEventLike) => void): void;
    (type: "push", listener: (event: PushEventLike) => void): void;
    (type: "notificationclick", listener: (event: NotificationEventLike) => void): void;
  };
};

/** What every cache an older worker made was named with: its copy of the app, and its copies of reads and images. */
export const CACHE_PREFIX = "garnish-";

/** The same-origin path a tapped notification opens: what the push put on it, or the root when it carried nothing usable. Pure. */
export function notificationUrl(data: unknown): string {
  const url = typeof data === "object" && data !== null ? (data as { url?: unknown }).url : undefined;
  return typeof url === "string" && url.startsWith("/") && !url.startsWith("//") ? url : "/";
}

/** The JSON a push event carries, or null when it has none or it is not JSON. Never throws. */
function pushPayload(event: PushEventLike): unknown {
  try {
    return event.data?.json() ?? null;
  } catch {
    return null;
  }
}

/** Wire the lifecycle, push and notification handlers onto `scope`. */
export function installServiceWorker(scope: ServiceWorkerScopeLike): void {
  // A new worker takes over at once: it holds nothing a running page needs,
  // so there is nothing to wait for and nothing to offer.
  scope.addEventListener("install", () => {
    void scope.skipWaiting();
  });

  // Activating clears the caches an older worker kept, which nothing reads
  // any more, and takes the open pages: a page from a build that still offered
  // updates reloads when it is taken, so it lands on this one.
  scope.addEventListener("activate", (event) => {
    event.waitUntil(
      scope.caches
        .keys()
        .then((names) => Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX)).map((name) => scope.caches.delete(name))))
        .then(() => scope.clients.claim())
    );
  });

  // Every push shows a notification, whether or not the app is open: a push
  // that shows nothing costs the subscription on iOS and earns Chrome's own
  // "updated in the background" notice. Anything that is not a timer's is
  // ignored. A planned week's push opens that week (decisions.md row 272).
  scope.addEventListener("push", (event) => {
    const payload = pushPayload(event);
    const shown = isTimerPush(payload) ? timerNotification(payload) : isPlannedPush(payload) ? plannedNotification(payload) : null;
    if (shown === null) return;
    event.waitUntil(scope.registration.showNotification(shown.title, shown.options));
  });

  // A tap lands on the timer's page: a window already there is focused, any
  // other window of the app is sent there, and with none open one is opened.
  scope.addEventListener("notificationclick", (event) => {
    event.notification.close();
    const target = new URL(notificationUrl(event.notification.data), scope.location.origin).href;
    event.waitUntil(
      scope.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (windows) => {
        const there = windows.find((client) => client.url === target);
        if (there) return there.focus();
        const open = windows[0];
        if (open) {
          await open.navigate(target);
          return open.focus();
        }
        return scope.clients.openWindow(target);
      })
    );
  });
}
