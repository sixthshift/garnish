import { z } from "zod";
import { MEALS, PLAN_RULE_TYPES } from "../../../../../domain/plan/planner";
import { stepActionSchema } from "../../../../../domain/recipes/form";
import { facetsSchema, noFacets } from "../../../../../domain/recipes/recipe";
import { checkInSchema } from "../../../../../domain/recipes/reference";
import { imageContentType } from "../../../../../lib/imageFile";

// The backup's `garnish.json`, as docs/reference/backup.md draws
// it. Normalised: a row names a definition, unit, aisle, tag or
// recipe by id and the top-level list holds the one copy. Ids are the
// database's own, so a restore puts every link back as it was.

/** What `garnish.format` says. Anything else is not a garnish backup. */
export const BACKUP_FORMAT = "garnish-backup";

/** Bumped only when a reader of the old shape would misread the new one. */
export const BACKUP_VERSION = 1;

/** The name of the JSON inside the zip. */
export const BACKUP_JSON = "garnish.json";

const id = z.uuid();
const timestamp = z.iso.datetime();
const date = z.iso.date();
const nonEmpty = z.string().trim().min(1);
const text = z.string().default("");
const quantity = z.number().nonnegative().nullable().default(null);
const minutes = z.number().int().nonnegative().nullable().default(null);
const position = z.number().int().nonnegative();

// --- Images -----------------------------------------------------------------

/** Where each kind of image sits, in the zip and under `DATA_DIR/images/` alike. */
export const IMAGE_FOLDERS = { recipe: "images/", step: "images/steps/", timeline: "images/timeline/", definition: "images/ingredients/" } as const;
export type ImageKind = keyof typeof IMAGE_FOLDERS;

/** A stored file name as its path in the backup. Null stays null. Pure. */
export function imagePath(kind: ImageKind, file: string | null): string | null {
  const name = file?.trim() ?? "";
  return name === "" ? null : `${IMAGE_FOLDERS[kind]}${name}`;
}

/** The stored file name a backup path names, or null when it is not one of `kind`'s. Pure. */
export function imageFileOf(kind: ImageKind, path: string): string | null {
  const folder = IMAGE_FOLDERS[kind];
  if (!path.startsWith(folder)) return null;
  const file = path.slice(folder.length);
  return imageContentType(file) ? file : null;
}

const image = (kind: ImageKind) =>
  z
    .string()
    .refine((path) => imageFileOf(kind, path) !== null, `not a ${kind} image path (${IMAGE_FOLDERS[kind]}<uuid>.<ext>)`)
    .nullable()
    .default(null);

// --- Reference lists --------------------------------------------------------

export const backupAisleSchema = z.object({ id, name: nonEmpty, position });

export const backupUnitSchema = z.object({
  id,
  name: nonEmpty,
  pluralName: z.string().nullable().default(null),
  abbreviation: text,
  useAbbreviation: z.boolean().default(false),
  fraction: z.boolean().default(true),
  portion: z.boolean().default(false),
  standardQuantity: z.number().nonnegative().nullable().default(null),
  standardUnitId: id.nullable().default(null),
});

export const backupTagSchema = z.object({ id, name: nonEmpty, slug: nonEmpty });

export const backupConversionSchema = z.object({
  id,
  unitId: id,
  quantity: z.number().positive(),
  toUnitId: id,
  toQuantity: z.number().positive(),
});

/** A size the definition is sold in; a null unit is "each". */
export const backupPackSchema = z.object({
  id,
  quantity: z.number().positive(),
  unitId: id.nullable().default(null),
  name: text,
});

/**
 * A line's alternative. No id: nothing points at one,
 * so a restore mints its own.
 */
export const backupAlternativeSchema = z.object({
  basisQuantity: z.number().positive().nullable().default(null),
  basisUnitId: id.nullable().default(null),
  note: text,
  planPicks: z.boolean().default(false),
  items: z
    .array(
      z.object({
        definitionId: id,
        quantity,
        unitId: id.nullable().default(null),
      })
    )
    .min(1, "an alternative needs something to put in"),
});

/**
 * A definition as a backup carries it. `skipShopping` is how a backup written before
 * check-ins said "on hand": a restore reads it as the `never` check-in
 * (src/db/models/backup/repo.ts) and nothing writes it again.
 */
export const backupDefinitionSchema = z.object({
  id,
  name: nonEmpty,
  pluralName: z.string().nullable().default(null),
  aliases: z.array(z.string()).default([]),
  aisleId: id.nullable().default(null),
  recipeId: id.nullable().default(null),
  checkIn: checkInSchema.nullable().default(null),
  lastGotAt: z.iso.datetime().nullable().default(null),
  image: image("definition"),
  skipShopping: z.boolean().optional(),
  conversions: z.array(backupConversionSchema).default([]),
  packs: z.array(backupPackSchema).default([]),
  /**
   * The household's link to the library: null for none
   * made, matched by its names; `{ entry: null }` for nothing in the library.
   */
  library: z.object({ entry: z.string().nullable() }).nullable().default(null),
});

// --- Recipes ----------------------------------------------------------------

export const backupIngredientSchema = z
  .object({
    id,
    quantity,
    // A range's upper bound. Absent from a backup made before ranges existed.
    quantityMax: z.number().positive().nullable().default(null),
    unitId: id.nullable().default(null),
    definitionId: id.nullable().default(null),
    note: text,
    originalText: text,
    fixed: z.boolean().default(false),
    // Absent from a backup made before alternatives existed.
    alternatives: z.array(backupAlternativeSchema).default([]),
    // The recipe's notes it points at. Absent when it points at none, and from a backup made before links.
    noteIds: z.array(id).optional(),
  })
  .refine((row) => row.quantityMax === null || (row.quantity !== null && row.quantityMax > row.quantity), {
    message: "a range's upper amount is above its lower one",
    path: ["quantityMax"],
  });

export const backupStepSchema = z.object({
  id,
  title: text,
  text,
  summary: text,
  ingredientIds: z.array(id).default([]),
  image: image("step"),
  /**
   * The step as a form; null for one in words, and absent from a backup made
   * before forms. `text` and `summary` are then what it printed, there for a
   * person reading the file and for an older garnish; a restore takes the actions.
   */
  actions: z.array(stepActionSchema).nullable().default(null),
});

export const backupPartSchema = z.object({
  id,
  name: text,
  ingredients: z.array(backupIngredientSchema).default([]),
  steps: z.array(backupStepSchema).default([]),
});

export const backupRecipeSchema = z.object({
  id,
  slug: nonEmpty,
  name: nonEmpty,
  description: text,
  image: image("recipe"),
  rating: z.number().min(0).max(5).nullable().default(null),
  favourite: z.boolean().default(false),
  // Absent from a backup made before them: such a recipe has none said.
  facets: facetsSchema.default(noFacets),
  // Absent from a backup made before them.
  equipment: z.array(z.string()).default([]),
  keeping: z.array(z.string()).default([]),
  recipeServings: z.number().nonnegative().default(0),
  recipeYieldQuantity: z.number().nonnegative().default(0),
  yieldUnitId: id.nullable().default(null),
  recipeYield: text,
  prepTime: minutes,
  performTime: minutes,
  sourceUrl: z.string().nullable().default(null),
  tagIds: z.array(id).default([]),
  notes: z.array(z.object({ id, title: text, text })).default([]),
  parts: z.array(backupPartSchema).min(1, "a recipe needs at least one part"),
  createdAt: timestamp,
  updatedAt: timestamp,
});

// --- Around the recipe ------------------------------------------------------

export const backupTimelineEventSchema = z.object({
  id,
  recipeId: id,
  occurredOn: date,
  message: text,
  image: image("timeline"),
  servings: z.number().positive().nullable().default(null),
  createdAt: timestamp,
});

export const backupPlanEntrySchema = z.object({
  id,
  date,
  position,
  meal: z.enum(MEALS).nullable().default(null),
  recipeId: id.nullable().default(null),
  text,
  servings: z.number().positive().nullable().default(null),
  // Which option each row takes; absent from older backups.
  choices: z.record(id, id).default({}),
  // When its ingredients went on the shopping list; absent from older backups.
  addedToListAt: z.string().nullable().default(null),
});

export const backupShoppingSourceSchema = z.object({
  id,
  recipeId: id.nullable().default(null),
  recipeName: text,
  partName: text,
  servings: z.number().nonnegative().nullable().default(null),
  quantity: z.number().nonnegative().nullable().default(null),
  unitId: id.nullable().default(null),
  planDate: z.iso.date().nullable().default(null),
});

export const backupShoppingItemSchema = z.object({
  id,
  position,
  quantity,
  unitId: id.nullable().default(null),
  definitionId: id.nullable().default(null),
  text,
  ticked: z.boolean().default(false),
  assumed: z.boolean().default(false),
  /** A tick's undo: the definition's `lastGotAt` before this line's tick, '' for none; null when the tick stamped nothing. */
  gotBefore: z.string().nullable().default(null),
  wanted: z.boolean().default(false),
  createdAt: timestamp,
  updatedAt: timestamp,
  sources: z.array(backupShoppingSourceSchema).default([]),
});

/** A note in the notebook. */
export const backupNoteSchema = z.object({
  id,
  text: nonEmpty,
  createdAt: timestamp,
  updatedAt: timestamp,
});

/** One of the planner's rules: its settings are read by the type's own schema on restore. */
export const backupPlanRuleSchema = z.object({
  type: z.enum(PLAN_RULE_TYPES),
  position: z.number().int(),
  params: z.unknown(),
  enabled: z.boolean(),
});

// --- The file ---------------------------------------------------------------

/** The envelope alone, read first so a newer version is named rather than failed field by field. */
export const backupEnvelopeSchema = z.object({
  garnish: z.object({
    format: z.literal(BACKUP_FORMAT),
    version: z.number().int().positive(),
    createdAt: timestamp,
    appVersion: z.string().default(""),
  }),
});

export const backupSchema = z.object({
  garnish: z.object({
    format: z.literal(BACKUP_FORMAT),
    version: z.literal(BACKUP_VERSION),
    createdAt: timestamp,
    appVersion: z.string().default(""),
  }),
  aisles: z.array(backupAisleSchema).default([]),
  units: z.array(backupUnitSchema).default([]),
  tags: z.array(backupTagSchema).default([]),
  definitions: z.array(backupDefinitionSchema).default([]),
  recipes: z.array(backupRecipeSchema).default([]),
  timeline: z.array(backupTimelineEventSchema).default([]),
  plan: z.array(backupPlanEntrySchema).default([]),
  shopping: z.array(backupShoppingItemSchema).default([]),
  // `styleRules`, the house style's statements, went when the method became a form that code prints: an older
  // backup's are not read, only counted for the restore sheet (`unusedStatements`).
  // `plannerRules`, the planner guide's statements, went with the model's planner: an older backup's are not read.
  // `aiModels`, the models chosen in Settings › AI model, are server settings, not the household's data: an older
  // backup's are not read, and a restore keeps this server's choices.
  // The notebook; absent from older backups, which restore it empty.
  notebook: z.array(backupNoteSchema).default([]),
  // The planner's rules; absent from older backups, which restore every rule to its default.
  planRules: z.array(backupPlanRuleSchema).default([]),
});

export type Backup = z.infer<typeof backupSchema>;
export type BackupRecipe = z.infer<typeof backupRecipeSchema>;

/** How many of each thing a backup holds: what the restore sheet and the CLIs report. */
export type BackupCounts = {
  recipes: number;
  definitions: number;
  units: number;
  aisles: number;
  tags: number;
  timeline: number;
  plan: number;
  shopping: number;
  planRules: number;
  notebook: number;
  images: number;
};

/** How many house style statements a backup's JSON carries, from when garnish had them: a restore leaves them out, and the sheet says so. Pure. */
export function unusedStatements(json: unknown): number {
  const rows = (json as { styleRules?: unknown } | null)?.styleRules;
  return Array.isArray(rows) ? rows.length : 0;
}

/** Every image path a backup names, in list order. Pure. */
export function imagePathsOf(backup: Backup): string[] {
  const paths: string[] = [];
  for (const recipe of backup.recipes) {
    if (recipe.image) paths.push(recipe.image);
    for (const part of recipe.parts) for (const step of part.steps) if (step.image) paths.push(step.image);
  }
  for (const event of backup.timeline) if (event.image) paths.push(event.image);
  for (const definition of backup.definitions) if (definition.image) paths.push(definition.image);
  return paths;
}

/** The counts of a backup. Pure. */
export function countsOf(backup: Backup): BackupCounts {
  return {
    recipes: backup.recipes.length,
    definitions: backup.definitions.length,
    units: backup.units.length,
    aisles: backup.aisles.length,
    tags: backup.tags.length,
    timeline: backup.timeline.length,
    plan: backup.plan.length,
    shopping: backup.shopping.length,
    planRules: backup.planRules.length,
    notebook: backup.notebook.length,
    images: imagePathsOf(backup).length,
  };
}

const pad = (n: number, width = 2) => String(n).padStart(width, "0");

/**
 * `garnish-<kind>-YYYYMMDD-HHmmss.<ext>`, UTC: digits and dashes only, safe on
 * every filesystem. The household's own backups are `backup`, the net under an
 * MCP delete `before-mcp`, the database a restore replaced `pre-restore` (.db). Pure.
 */
export function backupFileName(now: Date, kind: "backup" | "before-mcp" | "pre-restore" = "backup", ext: "zip" | "db" = "zip"): string {
  return `garnish-${kind}-${stampOf(now)}.${ext}`;
}

const stampOf = (now: Date): string =>
  `${pad(now.getUTCFullYear(), 4)}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}-${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}`;

/** The copy of the database taken before migrating it from `from` to `to`: `garnish-pre-migrate-037-to-038-YYYYMMDD-HHmmss.db`. Pure. */
export function preMigrationFileName(from: number, to: number, now: Date): string {
  return `garnish-pre-migrate-${pad(from, 3)}-to-${pad(to, 3)}-${stampOf(now)}.db`;
}

/** The kinds of file garnish writes into `backups/` by itself, and how many of each it keeps. */
export const AUTOMATIC_BACKUPS = { "pre-restore": 10, "before-mcp": 10, "pre-migrate": 5 } as const;
export type AutomaticBackupKind = keyof typeof AUTOMATIC_BACKUPS;

/**
 * One of garnish's own automatic files, by name: its kind, a key that sorts
 * it by when it was taken (the stamp, then the counter a same-second twin
 * was given), and for a pre-migration copy the migration it was taken at.
 * Null for anything else: the household's own backups, and whatever was put
 * there by hand. A restore's snapshot is a `.db` and its `-images` folder. Pure.
 */
export function automaticBackupOf(name: string): { kind: AutomaticBackupKind; order: string; from?: number } | null {
  const m = /^garnish-(pre-restore|before-mcp|pre-migrate-(\d{3,})-to-\d{3,})-(\d{8}-\d{6})(?:-(\d{1,4}))?(\.db|\.zip|-images)$/.exec(name);
  if (!m) return null;
  const ending = m[5];
  const order = `${m[3]}-${(m[4] ?? "0").padStart(4, "0")}`;
  if (m[2] !== undefined) return ending === ".db" ? { kind: "pre-migrate", order, from: Number(m[2]) } : null;
  if (m[1] === "pre-restore") return ending === ".zip" ? null : { kind: "pre-restore", order };
  return ending === ".zip" ? { kind: "before-mcp", order } : null;
}
