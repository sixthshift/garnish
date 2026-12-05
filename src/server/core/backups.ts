// The files garnish writes into DATA_DIR/backups by itself: named so two in the same second never
// collide, and pruned to the newest few of each kind. A file whose name is not one of garnish's own
// automatic patterns (the household's backups, anything put there by hand) is never touched.
import { existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { AUTOMATIC_BACKUPS, type AutomaticBackupKind, automaticBackupOf } from "../../app/features/settings/model/backup";

/**
 * `name` in `dir`, or, when that is taken, the same name with `-1`, `-2`…
 * before its ending, so a second snapshot within the same second gets its own
 * file. A `.db` name also counts its `-images` folder as taken.
 */
export function uniqueBackupPath(dir: string, name: string): string {
  const dot = name.lastIndexOf(".");
  const [stem, ext] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
  const taken = (candidate: string) => existsSync(join(dir, `${candidate}${ext}`)) || (ext === ".db" && existsSync(join(dir, `${candidate}-images`)));
  let candidate = stem;
  for (let n = 1; taken(candidate); n++) candidate = `${stem}-${n}`;
  return join(dir, `${candidate}${ext}`);
}

/**
 * Remove all but the newest `keep` automatic files of `kind` in `dir` (by the
 * time in their names), with a restore snapshot's `-images` folder going with
 * its `.db`. Returns the names removed. A missing directory is nothing to do.
 */
export function pruneBackups(dir: string, kind: AutomaticBackupKind, keep: number = AUTOMATIC_BACKUPS[kind]): string[] {
  if (!existsSync(dir)) return [];
  const byTime = new Map<string, string[]>();
  for (const name of readdirSync(dir)) {
    const auto = automaticBackupOf(name);
    if (auto?.kind !== kind) continue;
    byTime.set(auto.order, [...(byTime.get(auto.order) ?? []), name]);
  }
  const old = [...byTime.keys()].sort().reverse().slice(keep);
  const removed = old.flatMap((order) => byTime.get(order)!);
  for (const name of removed) rmSync(join(dir, name), { recursive: true, force: true });
  return removed;
}
