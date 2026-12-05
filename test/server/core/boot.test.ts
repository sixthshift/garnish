import { existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { createBooter, DEFAULT_DATA_DIR, dataDir, ensureDataDir } from "../../../src/server/core/boot";

const scratch: string[] = [];
afterEach(() => {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true });
});

test("dataDir defaults to ./data", () => {
  expect(dataDir({})).toBe(resolve(DEFAULT_DATA_DIR));
  expect(dataDir({ DATA_DIR: "" })).toBe(resolve(DEFAULT_DATA_DIR));
});

test("dataDir honours DATA_DIR", () => {
  expect(dataDir({ DATA_DIR: "/var/lib/garnish" })).toBe("/var/lib/garnish");
  expect(dataDir({ DATA_DIR: "rel/data" })).toBe(resolve("rel/data"));
});

test("ensureDataDir creates a missing directory, nested, and is idempotent", () => {
  const base = mkdtempSync(join(tmpdir(), "garnish-boot-"));
  scratch.push(base);
  const target = join(base, "a", "b", "data");
  expect(existsSync(target)).toBe(false);

  expect(ensureDataDir(target)).toBe(target);
  expect(statSync(target).isDirectory()).toBe(true);

  expect(ensureDataDir(target)).toBe(target);
  expect(statSync(target).isDirectory()).toBe(true);
});

describe("createBooter: a failed start is tried again, not kept", () => {
  /** A booter over a start that fails while `broken` says so, on a clock the test moves. */
  function rig(maxFailures = 5) {
    const state = { broken: true, now: 1_000_000, starts: 0, exits: [] as number[] };
    const booter = createBooter(
      () => {
        state.starts += 1;
        if (state.broken) throw new Error("disk I/O error");
      },
      { retryMs: 10_000, maxFailures, now: () => state.now, exit: (code) => state.exits.push(code), log: () => {} }
    );
    return { state, booter };
  }

  test("nothing has been tried before the first call", () => {
    expect(rig().booter.status()).toBeNull();
  });

  test("a failure is answered from memory for ten seconds, then tried again, and recovers", () => {
    const { state, booter } = rig();
    expect(booter.ensure()).toMatchObject({ ok: false, error: "disk I/O error", failures: 1 });
    state.now += 9_999;
    expect(booter.ensure()).toMatchObject({ ok: false, failures: 1 });
    expect(state.starts).toBe(1);

    state.broken = false;
    state.now += 1;
    expect(booter.ensure()).toEqual({ ok: true });
    expect(state.starts).toBe(2);
    expect(booter.ensure()).toEqual({ ok: true });
    expect(state.starts).toBe(2);
    expect(state.exits).toEqual([]);
  });

  test("after the last allowed failure in a row the process exits non-zero, for the restart policy", () => {
    const { state, booter } = rig(3);
    for (let i = 0; i < 2; i++) {
      booter.ensure();
      state.now += 10_000;
    }
    expect(state.exits).toEqual([]);
    expect(booter.ensure()).toMatchObject({ ok: false, failures: 3 });
    expect(state.exits).toEqual([1]);
  });
});
