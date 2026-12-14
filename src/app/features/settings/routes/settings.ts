import { createRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getAiStatus } from "../../../../api/rpc/ai";
import { listAisles } from "../../../../api/rpc/aisles";
import { listDiagnostics } from "../../../../api/rpc/diagnostics";
import { listFoodPacks, listFoods, listFoodUsage } from "../../../../api/rpc/foods";
import { listFoodLinks } from "../../../../api/rpc/library";
import { getMcpStatus, type McpStatus } from "../../../../api/rpc/mcp";
import { getAutoPlan, listPlanRules } from "../../../../api/rpc/planner";
import { listRecipes } from "../../../../api/rpc/recipes";
import { listStyleRules } from "../../../../api/rpc/style";
import { listTagUsage } from "../../../../api/rpc/tags";
import { listUnits } from "../../../../api/rpc/units";
import type { DiagnosticEvent } from "../../../../db/models/diagnostic/repo";
import type { FoodLink } from "../../../../domain/library/library";
import type { AutoPlan, StoredPlanRule } from "../../../../domain/plan/planner";
import type { RecipeSummary } from "../../../../domain/recipes/recipe";
import type { Aisle, FoodPack, FoodRow, TagUsage, Unit } from "../../../../domain/recipes/reference";
import type { StyleRule } from "../../../../domain/recipes/style";
import { lazyPage } from "../../../../lib/lazyPage";
import { Route as rootRoute } from "../../../../routes/root";
import type { AiStatus } from "../../../../server/ai/client";
import { SETTINGS_SECTIONS } from "../components/settingsSections";

export type SettingsData = {
  aisles: Aisle[];
  units: Unit[];
  foods: FoodRow[];
  /** Recipes per food id; a food no recipe uses is absent. */
  foodUsage: Record<string, number>;
  /** Every food's sizes, for the food sheet's "Sold in" (decisions.md row 184). */
  foodPacks: FoodPack[];
  /** The foods linked to the library by hand, for the food's "In the library" (decisions.md row 233). */
  foodLinks: FoodLink[];
  tags: TagUsage[];
  recipes: RecipeSummary[];
  styleRules: StyleRule[];
  /** The planner's rules, each its own or its default, in order (decisions.md rows 264 and 265). */
  planRules: StoredPlanRule[];
  /** Planning on its own (decisions.md row 272). */
  autoPlan: AutoPlan;
  ai: AiStatus;
  mcp: McpStatus;
  diagnostics: DiagnosticEvent[];
};

/**
 * Which place is open: on a phone its own screen over the grouped list, on a
 * desktop the menu's choice. An unknown name is the list, not an error.
 */
export const SettingsSearch = z.object({ section: z.enum(SETTINGS_SECTIONS).optional().catch(undefined) });

export const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "settings",
  validateSearch: SettingsSearch,
  loader: async (): Promise<SettingsData> => {
    const [aisles, units, foods, foodUsage, foodPacks, foodLinks, tags, recipes, styleRules, planRules, autoPlan, ai, mcp, diagnostics] = await Promise.all([
      listAisles({ data: {} }),
      listUnits({ data: {} }),
      listFoods({ data: {} }),
      listFoodUsage(),
      listFoodPacks(),
      listFoodLinks(),
      listTagUsage(),
      // For the food sheet's "Made by a recipe".
      listRecipes({ data: { sort: "name", dir: "asc" } }),
      listStyleRules(),
      listPlanRules(),
      getAutoPlan(),
      getAiStatus(),
      getMcpStatus(),
      listDiagnostics(),
    ]);
    return {
      aisles,
      units,
      foods,
      foodUsage: Object.fromEntries(foodUsage.map((row) => [row.foodId, row.recipes])),
      foodPacks,
      foodLinks,
      tags,
      recipes,
      styleRules,
      planRules,
      autoPlan,
      ai,
      mcp,
      diagnostics,
    };
  },
  component: lazyPage(() => import("../pages/SettingsPage"), "SettingsPage"),
});
