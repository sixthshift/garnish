import type { Database } from "bun:sqlite";
import { eq, lt } from "drizzle-orm";
import {
  type AutoPlan,
  DEFAULT_AUTO_PLAN,
  type PlanRuleSettings,
  type PlanRuleType,
  rulesWithDefaults,
  type StoredPlanRule,
} from "../../../domain/plan/planner";
import { lazy } from "../../../lib/lazy";
import { getDb } from "../../../server/core/db";
import { orm } from "../../connection/client";
import { nowUtc } from "../columns";
import { planAuto, planRule, planSuggestion, type SuggestedLine, type SuggestedNight } from "./schema";

/**
 * The planner's rules (decisions.md rows 264 and 265): one row a type, a type
 * with no row its default. The planner guide's statements that lived here went
 * with the model's planner.
 */
export function plannerRepository(db: Database) {
  const dz = orm(db);

  // --- The rules (decisions.md rows 264 and 265) -----------------------------

  const planRules = {
    /** Every type's rule, its row or its default, in order. */
    list: (): StoredPlanRule[] => rulesWithDefaults(dz.select().from(planRule).all()),

    /** Set one rule's settings or switch, writing its row (and its place as listed now) if it had none. */
    update(type: PlanRuleType, patch: { params?: PlanRuleSettings["params"]; enabled?: boolean }): StoredPlanRule[] {
      const current = planRules.list().find((rule) => rule.type === type)!;
      const params = patch.params ?? current.params;
      const enabled = patch.enabled ?? current.enabled;
      dz.insert(planRule)
        .values({ type, position: current.position, params, enabled })
        .onConflictDoUpdate({ target: planRule.type, set: { params, enabled, updatedAt: nowUtc } })
        .run();
      return planRules.list();
    },

    /** Every rule's place from its index in `types`, the full order; types left out keep their places after them. */
    reorder(types: readonly PlanRuleType[]): StoredPlanRule[] {
      const current = planRules.list();
      const order = [...types, ...current.map((rule) => rule.type).filter((type) => !types.includes(type))];
      dz.transaction((tx) => {
        order.forEach((type, position) => {
          const rule = current.find((r) => r.type === type)!;
          tx.insert(planRule)
            .values({ type, position, params: rule.params, enabled: rule.enabled })
            .onConflictDoUpdate({ target: planRule.type, set: { position, updatedAt: nowUtc } })
            .run();
        });
      });
      return planRules.list();
    },

    /** Every rule back to its default. */
    reset(): StoredPlanRule[] {
      dz.delete(planRule).run();
      return planRules.list();
    },
  };

  // --- Planning on its own (decisions.md row 272) ---------------------------

  const auto = {
    /** The setting, or the default before it was ever saved, with the week the last run planned. */
    get(): AutoPlan & { lastMonday: string | null } {
      const row = dz.select().from(planAuto).where(eq(planAuto.id, 1)).get();
      if (!row) return { ...DEFAULT_AUTO_PLAN, lastMonday: null };
      return { enabled: row.enabled, weekday: row.weekday, hour: row.hour, minute: row.minute, timeZone: row.timeZone, lastMonday: row.lastMonday };
    },

    /** Save the setting; the week last planned is kept. */
    set(next: AutoPlan): AutoPlan & { lastMonday: string | null } {
      dz.insert(planAuto)
        .values({ id: 1, ...next })
        .onConflictDoUpdate({ target: planAuto.id, set: { ...next, updatedAt: nowUtc } })
        .run();
      return auto.get();
    },

    /** Note the week a run planned, so it is not planned again. */
    planned(monday: string): void {
      const current = auto.get();
      dz.insert(planAuto)
        .values({
          id: 1,
          enabled: current.enabled,
          weekday: current.weekday,
          hour: current.hour,
          minute: current.minute,
          timeZone: current.timeZone,
          lastMonday: monday,
        })
        .onConflictDoUpdate({ target: planAuto.id, set: { lastMonday: monday, updatedAt: nowUtc } })
        .run();
    },
  };

  const suggestions = {
    /** The week suggested for `monday`, or null. */
    get(monday: string): { monday: string; nights: SuggestedNight[]; lines: SuggestedLine[] } | null {
      const row = dz.select().from(planSuggestion).where(eq(planSuggestion.monday, monday)).get();
      return row ? { monday: row.monday, nights: row.nights, lines: row.lines } : null;
    },

    /** Keep a suggested week, replacing one for the same week. */
    put(monday: string, nights: SuggestedNight[], lines: SuggestedLine[]): void {
      dz.insert(planSuggestion)
        .values({ monday, nights, lines })
        .onConflictDoUpdate({ target: planSuggestion.monday, set: { nights, lines, createdAt: nowUtc } })
        .run();
    },

    /** Forget the week suggested for `monday`: added, or put aside. */
    remove(monday: string): void {
      dz.delete(planSuggestion).where(eq(planSuggestion.monday, monday)).run();
    },

    /** Forget every week whose Monday is before `date`: a suggestion lapses once its week has begun. */
    removeBefore(date: string): void {
      dz.delete(planSuggestion).where(lt(planSuggestion.monday, date)).run();
    },
  };

  return { planRules, auto, suggestions };
}

export type PlannerRepository = ReturnType<typeof plannerRepository>;

/** The repository over the application database. Tests build their own with `plannerRepository(db)`. */
export default lazy(getDb, plannerRepository);
