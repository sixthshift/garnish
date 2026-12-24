import type { Database } from "bun:sqlite";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { automaticBackupOf, preMigrationFileName } from "../../app/features/settings/model/backup";
import { pruneBackups, uniqueBackupPath } from "../../server/core/backups";
import { backupsDir, ensureDataDir } from "../../server/core/boot";
import { databasePath, openDatabase } from "../connection/open";

// This file's own directory: the runner lives beside the SQL it runs.
// import.meta.url rather than Bun's import.meta.dir: Vite's module runner (vitest) only supplies the former.
export const MIGRATIONS_DIR = dirname(fileURLToPath(import.meta.url));

export type Migration = { id: number; name: string; file: string };

const FILENAME = /^(\d{3,})_([a-z0-9_]+)\.sql$/;

/** Parse `NNN_snake_name.sql` into its parts, or null when the name doesn't fit. */
export function parseMigrationFile(file: string): Migration | null {
  const m = FILENAME.exec(file);
  if (!m) return null;
  return { id: Number(m[1]), name: m[2]!, file };
}

/** The migrations among `files`, sorted by id; other names are ignored. Throws on duplicate ids. */
export function listMigrationsFrom(files: Iterable<string>): Migration[] {
  const found = Array.from(files)
    .map(parseMigrationFile)
    .filter((m): m is Migration => m !== null)
    .sort((a, b) => a.id - b.id);
  for (let i = 1; i < found.length; i++) {
    if (found[i]!.id === found[i - 1]!.id) {
      throw new Error(`Duplicate migration id ${found[i]!.id}: ${found[i - 1]!.file}, ${found[i]!.file}`);
    }
  }
  return found;
}

/** All migration files in `dir`, sorted by id. Throws on duplicate ids. */
export function listMigrations(dir: string = MIGRATIONS_DIR): Migration[] {
  return listMigrationsFrom(readdirSync(dir));
}

const CREATE_TABLE = `
CREATE TABLE IF NOT EXISTS migration (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
)`;

/** Names of migrations already recorded in `db`, by id. */
export function appliedMigrations(db: Database): Map<number, string> {
  db.exec(CREATE_TABLE);
  const rows = db.query<{ id: number; name: string }, []>("SELECT id, name FROM migration ORDER BY id").all();
  return new Map(rows.map((r) => [r.id, r.name]));
}

/** Migration SQL keyed by file name (`NNN_name.sql`), for callers that bundle the files. */
export type MigrationSources = Record<string, string>;

export type MigrateOptions = {
  /** Directory to read `*.sql` from. Default: the source tree's `migrations/`. Ignored when `sources` is given. */
  migrationsDir?: string;
  /** Already-loaded SQL by file name; the bundled server passes this because it has no directory to read. */
  sources?: MigrationSources;
  /**
   * Where to write a copy of an existing database before migrating it
   * (`backups/`), so an older image can be run again on the copy. Without it
   * no copy is taken (tests, the in-memory databases).
   */
  copyTo?: string;
  /** The copy's time stamp; injectable for tests. */
  now?: Date;
};

/** The newest pre-migration copy in `dir` an image that knows migrations up to `known` can open, or null. */
function copyFor(dir: string | undefined, known: number): string | null {
  if (!dir || !existsSync(dir)) return null;
  const copies = readdirSync(dir)
    .map((name) => ({ name, auto: automaticBackupOf(name) }))
    .filter(({ auto }) => auto?.kind === "pre-migrate" && auto.from !== undefined && auto.from <= known)
    .sort((a, b) => (a.auto!.order < b.auto!.order ? 1 : -1));
  return copies[0] ? join(dir, copies[0].name) : null;
}

/**
 * The database was migrated by a newer build than this one: it records
 * migrations this build does not have. Rolling back an image after its
 * migrations ran lands here; the way back is the copy taken before them.
 */
function newerThanBuild(unknown: [number, string][], known: number, copyDir: string | undefined): Error {
  const names = unknown.map(([id, name]) => `${String(id).padStart(3, "0")}_${name}`).join(", ");
  const copy = copyFor(copyDir, known);
  const restore = copy
    ? `To go back to this version, stop garnish and replace garnish.db with the copy taken before those migrations: ${copy} (remove garnish.db-wal and garnish.db-shm too).`
    : "No copy taken before those migrations was found in backups/; restore a backup made with this version instead.";
  return new Error(
    `The database has migrations this version of garnish does not know (${names}); it was opened by a newer version. Run the newer version again, or: ${restore}`
  );
}

/**
 * Apply every pending migration in id order. Each file runs in its own
 * transaction together with its `migration` row, so a failing file leaves
 * nothing behind. Returns the migrations applied on this run. Synchronous,
 * like the store: `getDb()` opens, migrates and seeds in one call.
 */
export function migrate(db: Database, opts: MigrateOptions = {}): Migration[] {
  const dir = opts.migrationsDir ?? MIGRATIONS_DIR;
  const where = opts.sources ? "the bundled migrations" : dir;
  const all = opts.sources ? listMigrationsFrom(Object.keys(opts.sources)) : listMigrations(dir);
  const applied = appliedMigrations(db);

  const known = all.reduce((top, m) => Math.max(top, m.id), 0);
  const unknown = [...applied].filter(([id]) => id > known);
  if (unknown.length > 0) throw newerThanBuild(unknown, known, opts.copyTo);

  for (const [id, name] of applied) {
    const onDisk = all.find((m) => m.id === id);
    if (!onDisk) throw new Error(`Migration ${id} (${name}) is recorded but missing from ${where}`);
    if (onDisk.name !== name) {
      throw new Error(`Migration ${id} is recorded as "${name}" but the file is "${onDisk.name}"`);
    }
  }

  const pending = all.filter((m) => !applied.has(m.id));
  const { sources: bundled } = opts;
  const sources = bundled ? pending.map((m) => bundled[m.file]!) : pending.map((m) => readFileSync(join(dir, m.file), "utf8"));

  const insert = db.prepare("INSERT INTO migration (id, name) VALUES (?, ?)");
  const apply = db.transaction((m: Migration, sql: string) => {
    db.exec(sql);
    insert.run(m.id, m.name);
  });

  // An existing database is copied before anything changes it, so an older
  // image can still be run on the copy. A new, empty one has nothing to keep.
  let copy: string | null = null;
  if (opts.copyTo && pending.length > 0 && applied.size > 0) {
    const from = Math.max(...applied.keys());
    mkdirSync(opts.copyTo, { recursive: true });
    copy = uniqueBackupPath(opts.copyTo, preMigrationFileName(from, known, opts.now ?? new Date()));
    db.prepare("VACUUM INTO ?").run(copy);
  }

  // The copy is kept, and older ones pruned, only once it differs from the
  // database: when a migration has applied. A start that fails at its first
  // pending migration is retried every few seconds, and a copy kept on each
  // try would push out, five tries later, the copy from before the update.
  let done = 0;
  try {
    for (const [i, m] of pending.entries()) {
      apply(m, sources[i]!);
      done += 1;
    }
  } finally {
    if (copy !== null && opts.copyTo) {
      if (done === 0) rmSync(copy, { force: true });
      else pruneBackups(opts.copyTo, "pre-migrate");
    }
  }
  return pending;
}

if (import.meta.main) {
  const dir = ensureDataDir();
  const path = databasePath(dir);
  const db = openDatabase(path);
  try {
    const done = migrate(db, { copyTo: backupsDir(dir) });
    console.log(done.length === 0 ? `${path}: up to date` : `${path}: applied ${done.map((m) => m.file).join(", ")}`);
  } finally {
    db.close();
  }
}
