import type { Database } from "bun:sqlite";
import { type PlanRuleSettings, type PlanRuleType, rulesWithDefaults, type StoredPlanRule } from "../../../domain/plan/planner";
import { lazy } from "../../../lib/lazy";
import { getDb } from "../../../server/core/db";
import { orm } from "../../connection/client";
import { nowUtc } from "../columns";
import { planRule } from "./schema";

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

  return { planRules };
}

export type PlannerRepository = ReturnType<typeof plannerRepository>;

/** The repository over the application database. Tests build their own with `plannerRepository(db)`. */
export default lazy(getDb, plannerRepository);
