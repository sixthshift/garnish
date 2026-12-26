import { Database } from "bun:sqlite";
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, inject } from "vitest";
import { databasePath, openDatabase } from "../../src/db/connection/open";

/** A copy in memory of one of the run's ready-made databases (vitest.global.ts), set up as `openDatabase` leaves one. */
function copyOf(path: string): Database {
  const db = Database.deserialize(readFileSync(path), { strict: true });
  db.exec("PRAGMA foreign_keys = ON");
  return db;
}

/** A fresh in-memory database with every migration applied: what a repository test starts from. */
export function migratedDb(): Database {
  return copyOf(inject("templates").migrated);
}

/** A fresh in-memory database as a first start leaves it: default units, aisles and starter ingredients. */
export function stockedDb(): Database {
  return copyOf(inject("templates").stocked[0]);
}

/** A household on disk: its data folder and the open database in it. */
export type Household = { dir: string; db: Database };

/**
 * Makes households for the calling file, each as a first start leaves one, and
 * clears them away after each test. Two made one after the other have
 * different ids for the same starter rows, as two real households would, so a
 * row carried from one to the other shows. Call at the file's top level.
 */
export function useHouseholds(): () => Household {
  const made: Household[] = [];
  afterEach(() => {
    for (const { dir, db } of made.splice(0)) {
      db.close();
      rmSync(dir, { recursive: true, force: true });
    }
  });
  return () => {
    const dir = mkdtempSync(join(tmpdir(), "garnish-household-"));
    copyFileSync(inject("templates").stocked[made.length % 2]!, databasePath(dir));
    const home = { dir, db: openDatabase(databasePath(dir)) };
    made.push(home);
    return home;
  };
}
