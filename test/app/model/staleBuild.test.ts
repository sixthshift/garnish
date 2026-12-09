// A page left open across a deploy reloads onto the new build when a piece of
// the old one will not load, once, online, and never in a loop.
import { expect, test, vi } from "vitest";
import { installStaleBuildReload, STALE_RELOAD_GAP_MS, STALE_RELOAD_KEY, shouldReload } from "../../../src/app/model/staleBuild";

function fakeWindow(online = true) {
  let listener: (() => void) | null = null;
  const reload = vi.fn();
  const target = {
    navigator: { onLine: online },
    location: { reload },
    addEventListener: (_type: "vite:preloadError", next: () => void) => {
      listener = next;
    },
    removeEventListener: () => {
      listener = null;
    },
  };
  return { target, reload, fail: () => listener?.(), listening: () => listener !== null };
}

function memoryStorage() {
  const map = new Map<string, string>();
  return { getItem: (key: string) => map.get(key) ?? null, setItem: (key: string, value: string) => void map.set(key, value), map };
}

test("shouldReload: online and not just after another reload", () => {
  expect(shouldReload(true, null, 1_000)).toBe(true);
  expect(shouldReload(false, null, 1_000)).toBe(false);
  expect(shouldReload(true, 1_000, 1_000 + STALE_RELOAD_GAP_MS - 1)).toBe(false);
  expect(shouldReload(true, 1_000, 1_000 + STALE_RELOAD_GAP_MS)).toBe(true);
});

test("a piece that will not load reloads the page and notes when", () => {
  const world = fakeWindow();
  const storage = memoryStorage();
  installStaleBuildReload(world.target, storage, () => 50_000);
  world.fail();
  expect(world.reload).toHaveBeenCalledTimes(1);
  expect(storage.map.get(STALE_RELOAD_KEY)).toBe("50000");
});

test("a second failure straight after the reload is left to the page", () => {
  const world = fakeWindow();
  const storage = memoryStorage();
  storage.setItem(STALE_RELOAD_KEY, "50000");
  installStaleBuildReload(world.target, storage, () => 52_000);
  world.fail();
  expect(world.reload).not.toHaveBeenCalled();
});

test("offline, or with no storage to note it in, nothing reloads", () => {
  const offline = fakeWindow(false);
  installStaleBuildReload(offline.target, memoryStorage());
  offline.fail();
  expect(offline.reload).not.toHaveBeenCalled();

  const bare = fakeWindow();
  installStaleBuildReload(bare.target, undefined);
  bare.fail();
  expect(bare.reload).not.toHaveBeenCalled();

  const throwing = fakeWindow();
  installStaleBuildReload(throwing.target, {
    getItem: () => {
      throw new Error("denied");
    },
    setItem: () => {},
  });
  throwing.fail();
  expect(throwing.reload).not.toHaveBeenCalled();
});

test("the undo stops listening", () => {
  const world = fakeWindow();
  const undo = installStaleBuildReload(world.target, memoryStorage());
  expect(world.listening()).toBe(true);
  undo();
  expect(world.listening()).toBe(false);
});
