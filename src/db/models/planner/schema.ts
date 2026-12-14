import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { PLAN_RULE_TYPES } from "../../../domain/plan/planner";
import { nowUtc } from "../columns";

/**
 * One of the planner's rules (decisions.md rows 264 and 265): its type is its
 * key, `params` its settings as the type's schema reads them, `position` its
 * place among the must rules. A type with no row is its default.
 */
export const planRule = sqliteTable(
  "plan_rule",
  {
    type: text("type", { enum: PLAN_RULE_TYPES }).primaryKey(),
    position: integer("position").notNull(),
    params: text("params", { mode: "json" }).$type<unknown>().notNull(),
    enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
    updatedAt: text("updated_at").notNull().default(nowUtc),
  },
  (t) => [check("plan_rule_enabled_flag", sql`${t.enabled} IN (0, 1)`), check("plan_rule_params_json", sql`json_valid(${t.params})`)]
);

/** Planning on its own (decisions.md row 272): the one row of the household's setting, and the week it last planned. */
export const planAuto = sqliteTable(
  "plan_auto",
  {
    id: integer("id").primaryKey(),
    enabled: integer("enabled", { mode: "boolean" }).notNull().default(false),
    weekday: integer("weekday").notNull().default(6),
    hour: integer("hour").notNull().default(9),
    timeZone: text("time_zone").notNull().default("UTC"),
    lastMonday: text("last_monday"),
    updatedAt: text("updated_at").notNull().default(nowUtc),
    /** Added by 048, so last in the table. */
    minute: integer("minute").notNull().default(0),
  },
  (t) => [
    check("plan_auto_one_row", sql`${t.id} = 1`),
    check("plan_auto_enabled_flag", sql`${t.enabled} IN (0, 1)`),
    check("plan_auto_weekday", sql`${t.weekday} BETWEEN 1 AND 7`),
    check("plan_auto_hour", sql`${t.hour} BETWEEN 0 AND 23`),
    check("plan_auto_minute", sql`${t.minute} BETWEEN 0 AND 59`),
    check("plan_auto_last_monday", sql`${t.lastMonday} IS NULL OR ${t.lastMonday} GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'`),
  ]
);

/** A suggested night: a dinner by its recipe. */
export type SuggestedNight = { date: string; recipeId: string };
/** A night off's line, written when the week is added ("Leftovers"). */
export type SuggestedLine = { date: string; text: string };

/** A week planned on its own and not yet added (decisions.md row 272): kept apart from the plan, so it is never read as eaten. */
export const planSuggestion = sqliteTable(
  "plan_suggestion",
  {
    monday: text("monday").primaryKey(),
    nights: text("nights", { mode: "json" }).$type<SuggestedNight[]>().notNull(),
    lines: text("lines", { mode: "json" }).$type<SuggestedLine[]>().notNull(),
    createdAt: text("created_at").notNull().default(nowUtc),
  },
  (t) => [
    check("plan_suggestion_monday", sql`${t.monday} GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'`),
    check("plan_suggestion_nights_json", sql`json_valid(${t.nights})`),
    check("plan_suggestion_lines_json", sql`json_valid(${t.lines})`),
  ]
);
