// Once before the whole run (vite.config.ts): the databases tests start from.
// Migrating and stocking one takes nearly half a second and copying one takes
// none, so they are made here and every test file copies them
// (test/helpers/db.ts). A test of a migration, of the seeding or of a first
// start makes its own.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TestProject } from "vitest/node";
import { openDatabase } from "./src/db/connection/open";
import { migrate } from "./src/db/migrations/migrate";
import { seedBatchRepository } from "./src/db/models/seed/repo";
import { seed, seedDefaultUnits } from "./src/db/seed/seed";
import { STARTER_BATCH } from "./src/db/seed/starter";

/** Paths of the ready-made databases. */
export type Templates = {
  /** Every migration and no rows of the household's. */
  migrated: string;
  /** What a first start leaves once the household has cleared the starter ingredients: the default units alone. */
  cleared: string;
  /** What a first start leaves: units, aisles and starter ingredients. Two, seeded apart, so their rows have different ids. */
  stocked: [string, string];
};

declare module "vitest" {
  export interface ProvidedContext {
    templates: Templates;
  }
}

export default function setup(project: TestProject): () => void {
  const folder = mkdtempSync(join(tmpdir(), "garnish-templates-"));
  const make = (name: string, fill: (db: ReturnType<typeof openDatabase>) => void = () => {}): string => {
    const path = join(folder, `${name}.db`);
    const db = openDatabase(":memory:");
    migrate(db);
    fill(db);
    db.prepare("VACUUM INTO ?").run(path);
    db.close();
    return path;
  };
  project.provide("templates", {
    migrated: make("migrated"),
    cleared: make("cleared", (db) => {
      seedBatchRepository(db).record(STARTER_BATCH);
      seedDefaultUnits(db);
    }),
    stocked: [make("stocked-1", seed), make("stocked-2", seed)],
  });
  return () => rmSync(folder, { recursive: true, force: true });
}
