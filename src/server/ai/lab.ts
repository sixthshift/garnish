// What the labs (`bun run restyle`, `bun run plan:simulate`) share: the live database, a backup in its place, and a timed run per model.

import type { Database } from "bun:sqlite";
import { databasePath, openDatabase, openDatabaseReadOnly } from "../../db/connection/open";
import { migrate } from "../../db/migrations/migrate";
import { type AiConnection, aiSettingRepository } from "../../db/models/ai/repo";
import { backupRepository } from "../../db/models/backup/repo";
import { readBackup } from "../backup/restore";
import { ensureDataDir } from "../core/boot";
import { AI_USES, type AiUse } from "./client";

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

/** What Settings › AI model holds, as a lab reads it: the provider's connection and each use's model. */
export type LabAiSettings = { connection: AiConnection | null; model: (use: AiUse) => string | null };

/**
 * The provider and the models saved in Settings › AI model, read once from the
 * household's database, opened read-only. A lab runs under plain Bun, where
 * the app's own handle cannot open, so it reads them here and builds its own
 * client. With no database there are none of either: a lab over a backup and
 * an answer file needs neither.
 */
export async function labAiSettings(): Promise<LabAiSettings> {
  const path = databasePath(ensureDataDir());
  if (!(await Bun.file(path).exists())) return { connection: null, model: () => null };
  const db = openDatabaseReadOnly(path);
  try {
    const settings = aiSettingRepository(db);
    const models = new Map(AI_USES.map((use) => [use, settings.model(use)]));
    return { connection: settings.connection(), model: (use) => models.get(use) ?? null };
  } catch (cause) {
    throw new Error(
      `The database at ${path} could not be read for its AI settings. Start the app once, so it is migrated. (${cause instanceof Error ? cause.message : String(cause)})`
    );
  } finally {
    db.close();
  }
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
