// The service worker against a fake ServiceWorkerGlobalScope: `caches`,
// `addEventListener`, `skipWaiting`, `clients`, `registration`. It is
// installed on the fake directly, and once more from the real built sw.js
// (bundled here with the plugin the build uses) evaluated with the fake as
// `self`. It answers no request (decisions.md row 263), which both check.
import { describe, expect, test, vi } from "vitest";
import { buildServiceWorker } from "../../src/sw/plugin";
import { isPlannedPush, isTimerPush, plannedNotification, plannedPush, TIMER_TITLE, timerNotification, timerPush } from "../../src/sw/push";
import {
  type ExtendableEventLike,
  installServiceWorker,
  type NotificationEventLike,
  notificationUrl,
  type PushEventLike,
  type ServiceWorkerScopeLike,
  type WindowClientLike,
} from "../../src/sw/worker";

const ORIGIN = "http://garnish.local";
const url = (path: string) => `${ORIGIN}${path}`;

type Listener<E> = (event: E) => void;

/** A fake scope: cache names in a set, every listener by type, and what the worker showed and opened. */
function fakeScope(caches: string[] = []) {
  const names = new Set(caches);
  const listeners = new Map<string, Listener<never>[]>();
  const shown: { title: string; options: unknown }[] = [];
  const opened: string[] = [];
  let windows: WindowClientLike[] = [];

  const scope: ServiceWorkerScopeLike = {
    location: { origin: ORIGIN },
    caches: { keys: async () => [...names], delete: async (name) => names.delete(name) },
    skipWaiting: vi.fn(async () => {}),
    clients: {
      claim: vi.fn(async () => {}),
      matchAll: async () => windows,
      openWindow: async (url) => void opened.push(url),
    },
    registration: { showNotification: async (title, options) => void shown.push({ title, options }) },
    addEventListener: ((type: string, listener: Listener<never>) => {
      listeners.set(type, [...(listeners.get(type) ?? []), listener]);
    }) as unknown as ServiceWorkerScopeLike["addEventListener"],
  };

  /** Dispatch `event` to every listener for `type`, then wait for what it handed `waitUntil`. */
  const fire = async <E extends object>(type: string, event: E) => {
    const pending: Promise<unknown>[] = [];
    const extendable = { ...event, waitUntil: (promise: Promise<unknown>) => void pending.push(promise) } as E & ExtendableEventLike;
    for (const listener of listeners.get(type) ?? []) (listener as Listener<typeof extendable>)(extendable);
    await Promise.all(pending);
  };

  return {
    scope,
    names,
    shown,
    opened,
    /** The event types the worker listens for. */
    listensFor: () => [...listeners.keys()].sort(),
    install: () => fire("install", {}),
    activate: () => fire("activate", {}),
    /** The app's open windows, for the click handler to find. */
    setWindows(next: WindowClientLike[]) {
      windows = next;
    },
    /** Dispatch a push event carrying `data` as its JSON, or no data at all. */
    push: (data: unknown, present = true) => fire<Omit<PushEventLike, "waitUntil">>("push", { data: present ? { json: () => data } : null }),
    /** Dispatch a tap on a notification carrying `data`. Resolves to whether it was closed. */
    async click(data: unknown) {
      let closed = false;
      const notification = {
        data,
        close: () => {
          closed = true;
        },
      };
      await fire<Omit<NotificationEventLike, "waitUntil">>("notificationclick", { notification });
      return closed;
    },
  };
}

function installedScope(caches: string[] = []) {
  const world = fakeScope(caches);
  installServiceWorker(world.scope);
  return world;
}

describe("lifecycle", () => {
  test("it listens for its lifecycle, pushes and taps, and for no request", () => {
    expect(installedScope().listensFor()).toEqual(["activate", "install", "notificationclick", "push"]);
  });

  test("a new worker takes over at once", async () => {
    const world = installedScope();
    await world.install();
    expect(world.scope.skipWaiting).toHaveBeenCalledTimes(1);
  });

  test("activating clears every cache an older worker kept, leaves other caches alone, and claims the pages", async () => {
    const world = installedScope(["garnish-precache-abc123", "garnish-data-v1", "someone-else"]);
    await world.activate();
    expect([...world.names]).toEqual(["someone-else"]);
    expect(world.scope.clients.claim).toHaveBeenCalledTimes(1);
  });
});

describe("push", () => {
  const push = timerPush({ timerId: "step#0#20 minutes", label: "Simmer the sauce", url: "/recipes/ragu/cook" });

  test("the payload round-trips its guard, and anything else is refused", () => {
    expect(isTimerPush(push)).toBe(true);
    expect(isTimerPush({ ...push, type: "other" })).toBe(false);
    expect(isTimerPush({ type: "garnish:timer", label: "x" })).toBe(false);
    expect(isTimerPush(null)).toBe(false);
    expect(isTimerPush("garnish:timer")).toBe(false);
  });

  test("the notification says the step, is tagged by the timer so a restart replaces it, and carries the page", () => {
    expect(timerNotification(push)).toEqual({
      title: TIMER_TITLE,
      options: { body: "Simmer the sauce", tag: "timer:step#0#20 minutes", icon: "/icons/icon-192.png", data: { url: "/recipes/ragu/cook" } },
    });
  });

  test("a timer push shows its notification; an empty, malformed or foreign push shows nothing", async () => {
    const world = installedScope();
    await world.push(push);
    expect(world.shown).toEqual([{ title: TIMER_TITLE, options: timerNotification(push).options }]);
    await world.push(undefined, false);
    await world.push({ type: "someone-else" });
    await world.push({ type: "garnish:timer" });
    expect(world.shown).toHaveLength(1);
  });

  test("notificationUrl keeps a same-origin path and falls back to the root", () => {
    expect(notificationUrl({ url: "/recipes/ragu" })).toBe("/recipes/ragu");
    expect(notificationUrl({ url: "//evil.example/" })).toBe("/");
    expect(notificationUrl({ url: "https://evil.example/" })).toBe("/");
    expect(notificationUrl({})).toBe("/");
    expect(notificationUrl(undefined)).toBe("/");
  });

  test("a tap closes the notification and focuses the window already on the page", async () => {
    const world = installedScope();
    const focus = vi.fn(async () => {});
    const navigate = vi.fn(async () => {});
    world.setWindows([
      { url: url("/shopping"), focus: vi.fn(async () => {}), navigate: vi.fn(async () => {}) },
      { url: url("/recipes/ragu/cook"), focus, navigate },
    ]);
    expect(await world.click({ url: "/recipes/ragu/cook" })).toBe(true);
    expect(focus).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
    expect(world.opened).toEqual([]);
  });

  test("a tap sends another open window of the app to the page, and with none open opens one", async () => {
    const world = installedScope();
    const focus = vi.fn(async () => {});
    const navigate = vi.fn(async () => {});
    world.setWindows([{ url: url("/shopping"), focus, navigate }]);
    await world.click({ url: "/recipes/ragu" });
    expect(navigate).toHaveBeenCalledWith(url("/recipes/ragu"));
    expect(focus).toHaveBeenCalledTimes(1);
    world.setWindows([]);
    await world.click({ url: "/recipes/ragu" });
    expect(world.opened).toEqual([url("/recipes/ragu")]);
  });
});

describe("build step", () => {
  test("the built sw.js is one script that, evaluated with the fake scope as self, takes over and shows a timer's push", async () => {
    const code = await buildServiceWorker();
    expect(code).not.toMatch(/^\s*(import|export)\s/m);
    expect(await buildServiceWorker()).toBe(code);

    const world = fakeScope(["garnish-data-v1"]);
    new Function("self", code)(world.scope);
    expect(world.listensFor()).toEqual(["activate", "install", "notificationclick", "push"]);
    await world.install();
    await world.activate();
    expect(world.scope.skipWaiting).toHaveBeenCalled();
    expect(world.names.size).toBe(0);

    const push = timerPush({ timerId: "t", label: "Rest the dough", url: "/recipes/bread" });
    await world.push(push);
    expect(world.shown).toEqual([{ title: TIMER_TITLE, options: timerNotification(push).options }]);
  });
});

test("a planned week's push opens that week in Plan the week, tagged by its week so a second run replaces it (decisions.md row 272)", () => {
  const push = plannedPush("2026-12-21", 6);
  expect(isPlannedPush(push)).toBe(true);
  expect(isPlannedPush({ ...push, monday: 1 })).toBe(false);
  expect(isTimerPush(push)).toBe(false);
  expect(plannedNotification(push)).toEqual({
    title: "Next week is planned",
    options: {
      body: "6 dinners suggested by your rules. Have a look before you shop.",
      tag: "planned:2026-12-21",
      icon: "/icons/icon-192.png",
      data: { url: "/plan/fill?week=2026-12-21" },
    },
  });
});
