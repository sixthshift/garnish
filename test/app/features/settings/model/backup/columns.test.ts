// A backup carries every column of every table it holds. A column is either a
// key of its table's place in the backup format (`schema.ts`, snake_case read
// as camelCase), carried another way (where a row sits in its parent, or under
// another key), or on the list of what a backup leaves out, with why. A column
// in none of these fails here, so a migration that adds one is not lost by
// every restore without a word. Read from a freshly migrated database, so a
// column a migration adds is seen whatever the Drizzle schema says. The tables
// a backup leaves out whole are docs/reference/backup.md's "What a backup
// leaves out"; a new table must be placed in one list or the other.
import { Database } from "bun:sqlite";
import { expect, test } from "vitest";
import type { z } from "zod";
import {
  backupAisleSchema,
  backupAlternativeSchema,
  backupConversionSchema,
  backupDefinitionSchema,
  backupIngredientSchema,
  backupNoteSchema,
  backupPackSchema,
  backupPartSchema,
  backupPlanEntrySchema,
  backupPlanRuleSchema,
  backupRecipeSchema,
  backupShoppingItemSchema,
  backupShoppingSourceSchema,
  backupStepSchema,
  backupTagSchema,
  backupTimelineEventSchema,
  backupUnitSchema,
} from "../../../../../../src/app/features/settings/model/backup/schema";
import { migrate } from "../../../../../../src/db/migrations/migrate";

/** Where a row sits in its parent's list says which parent and in what order. */
const NESTED = "carried by where the row sits in its parent";

type Placement = {
  /** The format's object for one row of this table; null when the whole table is carried under another key. */
  schema: z.ZodObject | null;
  /** Columns carried some other way than their own key: by nesting, or under another key. */
  carried?: Record<string, string>;
  /** Columns a backup leaves out on purpose, with why. */
  leftOut?: Record<string, string>;
};

/** Every table a backup holds, and how each of its columns gets there. */
const HELD: Record<string, Placement> = {
  aisle: { schema: backupAisleSchema },
  unit: { schema: backupUnitSchema },
  tag: { schema: backupTagSchema },
  ingredient_definition: { schema: backupDefinitionSchema },
  definition_conversion: { schema: backupConversionSchema, carried: { definition_id: NESTED } },
  definition_pack: { schema: backupPackSchema, carried: { definition_id: NESTED } },
  definition_library: { schema: null, carried: { definition_id: NESTED, entry: "definitions[].library.entry" } },
  recipe: {
    schema: backupRecipeSchema,
    carried: {
      servings: "recipeServings",
      yield_quantity: "recipeYieldQuantity",
      yield_text: "recipeYield",
      prep_minutes: "prepTime",
      cook_minutes: "performTime",
    },
    leftOut: {
      last_made: "derived again from the timeline on restore",
      restyled_at: "a restyled recipe's original is not backed up (reference/backup.md)",
      source_parts: "a restyled recipe's original is not backed up (reference/backup.md)",
      source_lists: "a restyled recipe's original is not backed up (reference/backup.md)",
    },
  },
  recipe_facet: { schema: null, carried: { recipe_id: NESTED, layer: "recipes[].facets", value: "recipes[].facets" } },
  recipe_note: {
    schema: null,
    carried: { recipe_id: NESTED, position: NESTED, id: "recipes[].notes[].id", title: "recipes[].notes[].title", text: "recipes[].notes[].text" },
  },
  recipe_tag: { schema: null, carried: { recipe_id: NESTED, tag_id: "recipes[].tagIds" } },
  part: { schema: backupPartSchema, carried: { recipe_id: NESTED, position: NESTED } },
  ingredient: { schema: backupIngredientSchema, carried: { part_id: NESTED, position: NESTED } },
  alternative: {
    schema: backupAlternativeSchema,
    carried: { ingredient_id: NESTED, position: NESTED },
    leftOut: { id: "nothing points at an alternative, so a restore mints its own" },
  },
  alternative_item: {
    schema: backupAlternativeSchema.shape.items.element,
    carried: { alternative_id: NESTED, position: NESTED },
    leftOut: { id: "nothing points at an item, so a restore mints its own" },
  },
  step: { schema: backupStepSchema, carried: { part_id: NESTED, position: NESTED } },
  step_ingredient: { schema: null, carried: { step_id: NESTED, position: NESTED, ingredient_id: "steps[].ingredientIds" } },
  timeline_event: { schema: backupTimelineEventSchema },
  meal_plan_entry: { schema: backupPlanEntrySchema },
  shopping_item: { schema: backupShoppingItemSchema },
  shopping_item_source: { schema: backupShoppingSourceSchema, carried: { item_id: NESTED } },
  notebook_note: { schema: backupNoteSchema },
  plan_rule: { schema: backupPlanRuleSchema, leftOut: { updated_at: "when a rule was last changed: stamped afresh by the restore" } },
};

/** The tables a backup leaves out whole (reference/backup.md, What a backup leaves out). */
const LEFT_OUT = [
  "cook_session",
  "plan_suggestion",
  "plan_auto",
  "oauth_client",
  "oauth_grant",
  "oauth_token",
  "mcp_pairing",
  "push_subscription",
  "push_vapid",
  "timer_alarm",
  "ai_setting",
  "ai_connection",
  "diagnostic_event",
  "restore_generation",
  "migration",
  "seed_batch",
];

const camel = (column: string) => column.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());

/** Every table and its columns, as the migrations leave them. */
function migratedColumns(): Map<string, string[]> {
  const db = new Database(":memory:");
  migrate(db);
  const tables = db.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all() as { name: string }[];
  const columns = new Map(tables.map(({ name }) => [name, (db.query(`PRAGMA table_info("${name}")`).all() as { name: string }[]).map((c) => c.name)]));
  db.close();
  return columns;
}

/** What is wrong with how a backup holds `columns`: each column that is neither a key, carried nor left out. Pure. */
export function unplaced(columns: Map<string, string[]>): string[] {
  const problems: string[] = [];
  for (const [table, names] of columns) {
    if (LEFT_OUT.includes(table)) continue;
    const placement = HELD[table];
    if (placement === undefined) {
      problems.push(`${table}: a table in neither the backup nor the list of what it leaves out`);
      continue;
    }
    const keys = new Set(placement.schema === null ? [] : Object.keys(placement.schema.shape));
    for (const column of names) {
      if (keys.has(camel(column)) || placement.carried?.[column] || placement.leftOut?.[column]) continue;
      problems.push(`${table}.${column}: not in the backup format, nor carried another way, nor left out on purpose`);
    }
  }
  return problems;
}

test("every column of every table a backup holds is in the format, carried, or left out on purpose", () => {
  expect(unplaced(migratedColumns())).toEqual([]);
});

test("a column a migration adds and the format does not name fails", () => {
  const columns = migratedColumns();
  columns.set("recipe", [...columns.get("recipe")!, "spiciness"]);
  columns.set("pantry_item", ["id", "definition_id"]);
  expect(unplaced(columns)).toEqual([
    "recipe.spiciness: not in the backup format, nor carried another way, nor left out on purpose",
    "pantry_item: a table in neither the backup nor the list of what it leaves out",
  ]);
});

test("every table the lists name exists, so a dropped or renamed table is noticed too", () => {
  const tables = new Set(migratedColumns().keys());
  expect([...Object.keys(HELD), ...LEFT_OUT].filter((table) => !tables.has(table))).toEqual([]);
});
