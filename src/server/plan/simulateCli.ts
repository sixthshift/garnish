// `bun run plan:simulate [--weeks 12] [--start <monday>] [--backup <file.zip> | --synthetic <size>] [--rules <file.json>] [--budget <steps>]`:
// the household's rules run week after week, each planned week taken as eaten,
// and the measures of a good run printed (decisions.md row 264). Reads the live
// database read-only, a backup file, or a made-up library; writes nothing.

import { z } from "zod";
import { openDatabase } from "../../db/connection/open";
import { migrate } from "../../db/migrations/migrate";
import { backupRepository } from "../../db/models/backup/repo";
import { planRepository } from "../../db/models/plan/repo";
import { recipeRepository } from "../../db/models/recipe/repo";
import { timelineRepository } from "../../db/models/timeline/repo";
import { nextMonday, todayIso, weekMonday } from "../../domain/plan/plan";
import { DEFAULT_PLAN_RULES, planRuleSchema, type SimulationInput, type StoredPlanRule, simulate, simulationLines } from "../../domain/plan/planner";
import { openLabDb } from "../ai/lab";
import { readBackup } from "../backup/restore";
import { planInputFrom } from "./planInput";
import { syntheticLibrary } from "./syntheticLibrary";

const USAGE =
  "Usage: bun run plan:simulate [--weeks 12] [--start <monday>] [--backup <file.zip> | --synthetic <size>] [--rules <file.json>] [--budget <steps>]";

export type SimulateFlags = {
  weeks: number;
  start: string | null;
  backup: string | null;
  synthetic: number | null;
  rules: string | null;
  budget: number | null;
};

/** The flags, checked. Pure. */
export function parseSimulateFlags(args: readonly string[]): SimulateFlags {
  const flags: SimulateFlags = { weeks: 12, start: null, backup: null, synthetic: null, rules: null, budget: null };
  for (let i = 0; i < args.length; i++) {
    const value = args[i + 1];
    const need = () => {
      if (value === undefined) throw new Error(`${args[i]} needs a value. ${USAGE}`);
      i += 1;
      return value;
    };
    const number = () => {
      const n = Number(need());
      if (!Number.isInteger(n) || n <= 0) throw new Error(`${args[i - 1]} takes a whole number. ${USAGE}`);
      return n;
    };
    switch (args[i]) {
      case "--weeks":
        flags.weeks = number();
        break;
      case "--start":
        flags.start = need();
        break;
      case "--backup":
        flags.backup = need();
        break;
      case "--synthetic":
        flags.synthetic = number();
        break;
      case "--rules":
        flags.rules = need();
        break;
      case "--budget":
        flags.budget = number();
        break;
      default:
        throw new Error(`Unknown flag ${args[i]}. ${USAGE}`);
    }
  }
  if (flags.backup !== null && flags.synthetic !== null) throw new Error(`--backup and --synthetic are two different libraries; give one. ${USAGE}`);
  return flags;
}

const storedRules = z.array(z.intersection(planRuleSchema, z.object({ enabled: z.boolean(), position: z.number() })));

async function rulesFrom(file: string | null): Promise<StoredPlanRule[]> {
  if (file === null) return [...DEFAULT_PLAN_RULES];
  return storedRules.parse(await Bun.file(file).json()) as StoredPlanRule[];
}

async function inputFrom(flags: SimulateFlags, start: string, rules: StoredPlanRule[]): Promise<{ input: SimulationInput; source: string }> {
  if (flags.synthetic !== null) {
    return { input: { recipes: syntheticLibrary(flags.synthetic), entries: [], cooks: [], rules }, source: `${flags.synthetic} made-up recipes` };
  }
  const db = flags.backup !== null ? openDatabase(":memory:") : await openLabDb(USAGE, { readonly: true });
  try {
    if (flags.backup !== null) {
      migrate(db);
      const read = await readBackup(new Uint8Array(await Bun.file(flags.backup).arrayBuffer()));
      if (!read.ok) throw new Error(`That backup could not be read: ${read.problems.join("; ")}`);
      const { garnish: _garnish, ...body } = read.backup;
      backupRepository(db).replace(body);
    }
    const repos = { plan: planRepository(db), recipes: recipeRepository(db), timeline: timelineRepository(db) };
    const { monday: _m, today: _t, ...input } = planInputFrom(repos, start, todayIso(), rules);
    return { input, source: flags.backup ?? "the live database" };
  } finally {
    db.close();
  }
}

if (import.meta.main) {
  const flags = parseSimulateFlags(process.argv.slice(2));
  const start = flags.start ?? nextMonday(weekMonday(undefined, todayIso()));
  const rules = await rulesFrom(flags.rules);
  const { input, source } = await inputFrom(flags, start, rules);
  console.log(`# ${flags.weeks} weeks from ${start} over ${source} (${input.recipes.length} dinners)`);
  const report = simulate(input, start, flags.weeks, flags.budget === null ? {} : { budget: flags.budget });
  for (const line of simulationLines(report)) console.log(line);
}
