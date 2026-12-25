// The backup format (M40.1): a garnish backup parses, and every reason one
// cannot be restored is named before a restore touches anything.
import { describe, expect, test } from "vitest";
import {
  automaticBackupOf,
  type Backup,
  backupFileName,
  checkBackup,
  countsOf,
  imageFileOf,
  imagePath,
  imagePathsOf,
  preMigrationFileName,
  unusedStatements,
} from "../../../../../../src/app/features/settings/model/backup";
import { IDS, sampleBackup } from "../../../../../helpers/backup";

const problemsOf = (json: unknown): string[] => {
  const result = checkBackup(json);
  return result.ok ? [] : result.problems;
};

test("a backup with one row of every kind passes", () => {
  const result = checkBackup(sampleBackup());
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  expect(countsOf(result.backup)).toEqual({
    recipes: 1,
    definitions: 2,
    units: 2,
    aisles: 1,
    tags: 1,
    timeline: 1,
    plan: 1,
    shopping: 1,
    planRules: 1,
    notebook: 1,
    images: 3,
  });
});

test("it round-trips through JSON unchanged", () => {
  const result = checkBackup(JSON.parse(JSON.stringify(sampleBackup())));
  expect(result.ok && result.backup).toEqual(sampleBackup());
});

test("the house style statements of an older backup are read past, whatever they hold, and only counted", () => {
  const older = { ...sampleBackup(), styleRules: [{ id: "not-an-id", text: "" }, { text: "Metric only." }] };
  const result = checkBackup(older);
  expect(result.ok && result.backup).toEqual(sampleBackup());
  expect(unusedStatements(older)).toBe(2);
  expect(unusedStatements(sampleBackup())).toBe(0);
  expect(unusedStatements({ styleRules: "x" })).toBe(0);
});

describe("what is not a backup", () => {
  test("another file", () => {
    expect(problemsOf({ recipes: [] })).toEqual(["This is not a garnish backup"]);
    expect(problemsOf(null)).toEqual(["This is not a garnish backup"]);
    expect(problemsOf({ ...sampleBackup(), garnish: { ...sampleBackup().garnish, format: "garnish-export" } })).toEqual(["This is not a garnish backup"]);
  });

  test("a newer version is named", () => {
    const backup = sampleBackup();
    expect(problemsOf({ ...backup, garnish: { ...backup.garnish, version: 3 } })).toEqual([
      "This backup is from a newer garnish (backup version 3); update garnish before restoring it",
    ]);
  });

  test("a schema failure says where", () => {
    const backup = sampleBackup();
    backup.recipes[0]!.name = "";
    (backup.plan[0] as unknown as { meal: string }).meal = "supper";
    const problems = problemsOf(backup);
    expect(problems.some((line) => line.startsWith("recipes[0].name:"))).toBe(true);
    expect(problems.some((line) => line.startsWith("plan[0].meal:"))).toBe(true);
  });

  test("an image path outside its folder", () => {
    const backup = sampleBackup();
    backup.recipes[0]!.parts[0]!.steps[0]!.image = `images/${IDS.step}.png`;
    backup.timeline[0]!.image = "../garnish.db";
    const problems = problemsOf(backup);
    expect(problems).toHaveLength(2);
    expect(problems[0]).toMatch(/^recipes\[0\]\.parts\[0\]\.steps\[0\]\.image: not a step image path/);
    expect(problems[1]).toMatch(/^timeline\[0\]\.image: not a timeline image path/);
  });
});

describe("references", () => {
  const missing = "99999999-0000-4000-8000-000000000000";
  const cases: [string, (b: Backup) => void, string][] = [
    ["unit.standardUnitId", (b) => (b.units[1]!.standardUnitId = missing), "units[1].standardUnitId"],
    ["definition.aisleId", (b) => (b.definitions[0]!.aisleId = missing), "definitions[0].aisleId"],
    ["definition.recipeId", (b) => (b.definitions[1]!.recipeId = missing), "definitions[1].recipeId"],
    ["conversion.unitId", (b) => (b.definitions[0]!.conversions[0]!.unitId = missing), "definitions[0].conversions[0].unitId"],
    ["conversion.toUnitId", (b) => (b.definitions[0]!.conversions[0]!.toUnitId = missing), "definitions[0].conversions[0].toUnitId"],
    ["recipe.yieldUnitId", (b) => (b.recipes[0]!.yieldUnitId = missing), "recipes[0].yieldUnitId"],
    ["recipe.tagIds", (b) => (b.recipes[0]!.tagIds = [missing]), "recipes[0].tagIds[0]"],
    ["ingredient.unitId", (b) => (b.recipes[0]!.parts[0]!.ingredients[0]!.unitId = missing), "recipes[0].parts[0].ingredients[0].unitId"],
    ["ingredient.definitionId", (b) => (b.recipes[0]!.parts[0]!.ingredients[0]!.definitionId = missing), "recipes[0].parts[0].ingredients[0].definitionId"],
    ["timeline.recipeId", (b) => (b.timeline[0]!.recipeId = missing), "timeline[0].recipeId"],
    ["plan.recipeId", (b) => (b.plan[0]!.recipeId = missing), "plan[0].recipeId"],
    ["shopping.unitId", (b) => (b.shopping[0]!.unitId = missing), "shopping[0].unitId"],
    ["shopping.definitionId", (b) => (b.shopping[0]!.definitionId = missing), "shopping[0].definitionId"],
    ["source.recipeId", (b) => (b.shopping[0]!.sources[0]!.recipeId = missing), "shopping[0].sources[0].recipeId"],
  ];
  test.each(cases)("%s naming nothing is a problem", (_, breakIt, where) => {
    const backup = sampleBackup();
    breakIt(backup);
    expect(problemsOf(backup)).toEqual([expect.stringMatching(new RegExp(`^${where.replace(/[[\].]/g, "\\$&")}: .* is not in the backup$`))]);
  });

  test("a step linking an ingredient its recipe does not have", () => {
    const backup = sampleBackup();
    backup.recipes[0]!.parts[0]!.steps[0]!.ingredientIds = [missing];
    expect(problemsOf(backup)).toEqual([`recipes[0].parts[0].steps[0].ingredientIds[0]: ingredient ${missing} is not in the step's recipe`]);
  });

  test("null references are fine", () => {
    const backup = sampleBackup();
    backup.plan[0]!.recipeId = null;
    backup.shopping[0]!.definitionId = null;
    expect(checkBackup(backup).ok).toBe(true);
  });
});

describe("what the database would refuse", () => {
  test("an id twice in one table", () => {
    const backup = sampleBackup();
    backup.aisles.push({ id: IDS.aisle, name: "Bakery", position: 1 });
    expect(problemsOf(backup)).toEqual([`aisles[1]: aisle id ${IDS.aisle} appears twice`]);
  });

  test("names unique without case, slugs unique exactly", () => {
    const backup = sampleBackup();
    backup.definitions.push({
      ...backup.definitions[0]!,
      id: "d0000000-0000-4000-8000-000000000009",
      name: "Butter",
      conversions: [],
      packs: [],
      library: null,
    });
    backup.recipes.push({
      ...backup.recipes[0]!,
      id: "f0000000-0000-4000-8000-000000000009",
      parts: [{ id: "f2000000-0000-4000-8000-000000000009", name: "", ingredients: [], steps: [] }],
      notes: [],
    });
    expect(problemsOf(backup)).toEqual([
      'definitions[2]: ingredient name "Butter" is already used at definitions[0]',
      'recipes[1]: recipe slug "hollandaise" is already used at recipes[0]',
    ]);
  });
});

test("image paths", () => {
  expect(imagePath("recipe", "a.png")).toBe("images/a.png");
  expect(imagePath("step", null)).toBeNull();
  expect(imagePath("timeline", " ")).toBeNull();
  expect(imageFileOf("step", `images/steps/${IDS.step}.png`)).toBe(`${IDS.step}.png`);
  expect(imageFileOf("recipe", `images/steps/${IDS.step}.png`)).toBeNull();
  expect(imageFileOf("recipe", "images/../garnish.db")).toBeNull();
  const result = checkBackup(sampleBackup());
  expect(result.ok && imagePathsOf(result.backup)).toEqual([`images/${IDS.recipe}.png`, `images/steps/${IDS.step}.png`, `images/timeline/${IDS.event}.png`]);
});

test("backupFileName is the UTC moment", () => {
  expect(backupFileName(new Date("2026-10-07T09:15:03Z"))).toBe("garnish-backup-20261007-091503.zip");
  expect(backupFileName(new Date("0999-01-02T00:00:00Z"), "pre-restore", "db")).toBe("garnish-pre-restore-09990102-000000.db");
  expect(backupFileName(new Date("2026-12-31T23:59:59.678Z"), "before-mcp")).toBe("garnish-before-mcp-20261231-235959.zip");
});

test("a pre-migration copy is named for the step it was taken before", () => {
  expect(preMigrationFileName(38, 39, new Date("2026-12-05T01:02:03Z"))).toBe("garnish-pre-migrate-038-to-039-20261205-010203.db");
});

test("automaticBackupOf knows garnish's own automatic files, and nothing else", () => {
  expect(automaticBackupOf("garnish-pre-restore-20261007-103000.db")).toEqual({ kind: "pre-restore", order: "20261007-103000-0000" });
  expect(automaticBackupOf("garnish-pre-restore-20261007-103000-2-images")).toEqual({ kind: "pre-restore", order: "20261007-103000-0002" });
  expect(automaticBackupOf("garnish-before-mcp-20261007-103000.zip")).toEqual({ kind: "before-mcp", order: "20261007-103000-0000" });
  expect(automaticBackupOf("garnish-pre-migrate-038-to-039-20261205-010203.db")).toEqual({ kind: "pre-migrate", order: "20261205-010203-0000", from: 38 });
  // The household's own backups, and anything else put there, are never garnish's to prune.
  for (const name of [
    "garnish-backup-20261007-103000.zip",
    "garnish-pre-restore-20261007-103000.db.bak",
    "my-garnish-pre-restore-20261007-103000.db",
    "notes.txt",
  ])
    expect(automaticBackupOf(name)).toBeNull();
});

test("a planner rule type twice is refused: the type is the key (M54.6)", () => {
  const backup = sampleBackup();
  backup.planRules = [...backup.planRules, { ...backup.planRules[0]!, position: 9 }];
  const result = checkBackup(backup);
  expect(result.ok).toBe(false);
  if (result.ok) return;
  expect(result.problems.join("\n")).toContain("planRules[1]");
});
