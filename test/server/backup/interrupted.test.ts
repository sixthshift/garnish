// A restore stopped part-way, by a power cut at the worst two moments: after
// the household's photos were moved aside but before the data was replaced,
// and after the data was replaced but before the backup's photos were moved
// in. Either way the server starts with no `images/` folder; on start
// (`sweepRestores`, run by startup.ts) the photos that match the database go
// back, and no staging folder is left. A real `restoreBackup`, stopped by a
// `renameSync` that fails as a cut would.
import type { Database } from "bun:sqlite";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test, vi } from "vitest";
import { databasePath, openDatabase } from "../../../src/db/connection/open";
import { migrate } from "../../../src/db/migrations/migrate";
import { type BackupRepository, backupRepository } from "../../../src/db/models/backup/repo";
import { seed } from "../../../src/db/seed/seed";
import { generationOfSnapshot, restoreBackup, sweepRestores } from "../../../src/server/backup/restore";
import { takeBackup } from "../../../src/server/backup/take";
import { IDS, sampleBackup } from "../../helpers/backup";
import { PNG_BYTES } from "../../helpers/zip";

/** Where the cut falls: a rename it names fails, as the process dying there would leave it. */
const cut = vi.hoisted(() => ({ at: null as ((from: string, to: string) => boolean) | null }));
vi.mock("node:fs", async (importOriginal) => {
  const fs = await importOriginal<typeof import("node:fs")>();
  return {
    ...fs,
    renameSync: (from: string, to: string) => {
      if (cut.at?.(String(from), String(to))) throw new Error("power cut");
      return fs.renameSync(from, to);
    },
  };
});

const scratch: { dir: string; db: Database }[] = [];
afterEach(() => {
  cut.at = null;
  for (const { dir, db } of scratch.splice(0)) {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

function dataDir(): { dir: string; db: Database } {
  const dir = mkdtempSync(join(tmpdir(), "garnish-interrupted-"));
  const db = openDatabase(databasePath(dir));
  migrate(db);
  seed(db);
  scratch.push({ dir, db });
  return { dir, db };
}

async function put(dir: string, path: string, bytes: Uint8Array): Promise<void> {
  mkdirSync(join(dir, path, ".."), { recursive: true });
  await Bun.write(join(dir, path), bytes);
}

const PHOTO = `images/${IDS.recipe}.png`;
const theirs = new Uint8Array([...PNG_BYTES, 1]);
const ours = new Uint8Array([...PNG_BYTES, 2]);

/** A backup of the sample household with its photo, and a household of our own with a different photo under the same name. */
async function setUp(): Promise<{ bytes: Uint8Array; home: { dir: string; db: Database }; repo: BackupRepository }> {
  const source = dataDir();
  const { garnish: _, ...body } = sampleBackup();
  backupRepository(source.db).replace(body);
  await put(source.dir, PHOTO, theirs);
  const { bytes } = await takeBackup(backupRepository(source.db), source.dir, new Date("2026-12-20T07:00:00Z"));
  const home = dataDir();
  await put(home.dir, PHOTO, ours);
  return { bytes, home, repo: backupRepository(home.db) };
}

const staged = (dir: string) => readdirSync(dir).filter((name) => name.startsWith("images.restoring"));
const start = (dir: string, repo: BackupRepository) => sweepRestores(dir, repo.generation(), generationOfSnapshot);

test("stopped after the data was replaced: on start the backup's photos go in", async () => {
  const { bytes, home, repo } = await setUp();
  cut.at = (from, to) => from.includes("images.restoring") && to.endsWith("/images");
  await expect(restoreBackup(repo, home.dir, bytes, new Date("2026-12-21T07:00:00Z"))).rejects.toThrow("power cut");
  expect(existsSync(join(home.dir, "images"))).toBe(false);
  expect(repo.generation()).toBe(1);
  cut.at = null;

  const swept = start(home.dir, repo);
  expect(swept.putBack?.from).toBe("backup");
  expect(new Uint8Array(await Bun.file(join(home.dir, PHOTO)).arrayBuffer())).toEqual(theirs);
  expect(staged(home.dir)).toEqual([]);
});

test("stopped before the data was replaced: on start the household's own photos come back", async () => {
  const { bytes, home, repo } = await setUp();
  const failing = { ...repo };
  // The data is never replaced, and the move back that would undo it fails too.
  failing.replace = () => {
    throw new Error("power cut");
  };
  cut.at = (from, to) => from.includes("garnish-pre-restore") && to.endsWith("/images");
  await expect(restoreBackup(failing, home.dir, bytes, new Date("2026-12-21T07:00:00Z"))).rejects.toThrow("power cut");
  expect(existsSync(join(home.dir, "images"))).toBe(false);
  expect(repo.generation()).toBe(0);
  cut.at = null;

  const swept = start(home.dir, repo);
  expect(swept.putBack?.from).toBe("before");
  expect(new Uint8Array(await Bun.file(join(home.dir, PHOTO)).arrayBuffer())).toEqual(ours);
  expect(staged(home.dir)).toEqual([]);
});

test("a start with nothing interrupted changes nothing", async () => {
  const { home, repo } = await setUp();
  expect(start(home.dir, repo)).toEqual({ putBack: null, removed: [], stranded: [] });
  expect(new Uint8Array(await Bun.file(join(home.dir, PHOTO)).arrayBuffer())).toEqual(ours);
});

test("a committed restore's photos, staged beside an images folder made again since, are left for the household", async () => {
  const { bytes, home, repo } = await setUp();
  cut.at = (from, to) => from.includes("images.restoring") && to.endsWith("/images");
  await expect(restoreBackup(repo, home.dir, bytes, new Date("2026-12-21T07:00:00Z"))).rejects.toThrow("power cut");
  cut.at = null;
  // As an older Garnish would have let happen: a photo added with no images/ folder makes one.
  await put(home.dir, "images/new.png", PNG_BYTES);
  const swept = start(home.dir, repo);
  expect(swept.putBack).toBeNull();
  expect(swept.stranded).toHaveLength(1);
  expect(staged(home.dir)).toHaveLength(1);
});

test("the next restore that completes clears a staging folder an earlier, uncommitted one left", async () => {
  const { bytes, home, repo } = await setUp();
  // An uncommitted restore whose photos came back by hand: its staging folder is all that is left.
  const failing = { ...repo };
  failing.replace = () => {
    throw new Error("power cut");
  };
  cut.at = (from, to) => from.includes("garnish-pre-restore") && to.endsWith("/images");
  await expect(restoreBackup(failing, home.dir, bytes, new Date("2026-12-21T07:00:00Z"))).rejects.toThrow("power cut");
  cut.at = null;
  const kept = readdirSync(join(home.dir, "backups")).find((name) => name.endsWith("-images"))!;
  const { renameSync } = await vi.importActual<typeof import("node:fs")>("node:fs");
  renameSync(join(home.dir, "backups", kept), join(home.dir, "images"));
  expect(staged(home.dir)).toHaveLength(1);

  expect(await restoreBackup(repo, home.dir, bytes, new Date("2026-12-21T08:00:00Z"))).toMatchObject({ ok: true });
  expect(staged(home.dir)).toEqual([]);
  expect(new Uint8Array(await Bun.file(join(home.dir, PHOTO)).arrayBuffer())).toEqual(theirs);
});
