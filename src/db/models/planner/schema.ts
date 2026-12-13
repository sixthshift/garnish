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
