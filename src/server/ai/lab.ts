// What the labs (`bun run restyle`, `bun run plan:simulate`) share: the live database, a backup in its place, and a timed run per model.

import type { Database } from "bun:sqlite";
import { databasePath, openDatabase, openDatabaseReadOnly } from "../../db/connection/open";
import { migrate } from "../../db/migrations/migrate";
import { backupRepository } from "../../db/models/backup/repo";
import { readBackup } from "../backup/restore";
import { ensureDataDir } from "../core/boot";

/**
 * The household's database, which must already exist: an empty one would
 * answer "no such table". The app or `bun run seed` builds it. `readonly`
 * opens it so that nothing the lab does can write to it.
 */
export async function openLabDb(usage: string, { readonly = false }: { readonly?: boolean } = {}): Promise<Database> {
  const path = databasePath(ensureDataDir());
  if (!(await Bun.file(path).exists())) throw new Error(`No database at ${path}. Start the app or run \`bun run seed\` first. ${usage}`);
  return readonly ? openDatabaseReadOnly(path) : openDatabase(path);
}

/** A backup file as a database in memory, so a lab can read the household's real recipes and touch nothing. */
export async function openLabBackup(file: string): Promise<Database> {
  const read = await readBackup(new Uint8Array(await Bun.file(file).arrayBuffer()));
  if (!read.ok) throw new Error(`That backup could not be read: ${read.problems.join("; ")}`);
  const { garnish: _garnish, ...body } = read.backup;
  const db = openDatabase(":memory:");
  migrate(db);
  backupRepository(db).replace(body);
  return db;
}

/**
 * Each model in turn, timed: `report` turns an answer into lines, a throw
 * becomes one FAILED line. Every model's lines are led by a blank one.
 */
export async function eachModel<T>(
  models: readonly string[],
  run: (model: string) => Promise<T>,
  report: (model: string, seconds: number, answer: T) => string[]
): Promise<string[]> {
  const lines: string[] = [];
  for (const model of models) {
    const started = performance.now();
    try {
      const answer = await run(model);
      lines.push("", ...report(model, (performance.now() - started) / 1000, answer));
    } catch (error) {
      lines.push("", failureLine(model, (performance.now() - started) / 1000, error));
    }
  }
  return lines;
}

/** One model's failure as a line. Pure. */
export function failureLine(model: string, seconds: number, error: unknown): string {
  return `## ${model}  ${seconds.toFixed(1)}s  FAILED: ${error instanceof Error ? error.message : String(error)}`;
}
