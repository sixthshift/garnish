import { createRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getAiStatus } from "../../../../api/rpc/ai";
import { listAisles } from "../../../../api/rpc/aisles";
import { listDiagnostics } from "../../../../api/rpc/diagnostics";
import { listDefinitionPacks, listDefinitions, listDefinitionUsage } from "../../../../api/rpc/ingredientDefinitions";
import { listDefinitionLinks } from "../../../../api/rpc/library";
import { getMcpStatus, type McpStatus } from "../../../../api/rpc/mcp";
import { getAutoPlan, listPlanRules } from "../../../../api/rpc/planner";
import { listRecipes } from "../../../../api/rpc/recipes";
import { listTagUsage } from "../../../../api/rpc/tags";
import { listUnits } from "../../../../api/rpc/units";
import type { DiagnosticEvent } from "../../../../db/models/diagnostic/repo";
import type { DefinitionLink } from "../../../../domain/library/library";
import type { AutoPlan, StoredPlanRule } from "../../../../domain/plan/planner";
import type { RecipeSummary } from "../../../../domain/recipes/recipe";
import type { Aisle, DefinitionPack, IngredientDefinitionRow, TagUsage, Unit } from "../../../../domain/recipes/reference";
import { lazyPage } from "../../../../lib/lazyPage";
import { Route as rootRoute } from "../../../../routes/root";
import type { AiStatus } from "../../../../server/ai/client";
import { SETTINGS_SECTIONS } from "../components/settingsSections";

export type SettingsData = {
  aisles: Aisle[];
  units: Unit[];
  definitions: IngredientDefinitionRow[];
  /** Recipes per definition id; a definition no recipe uses is absent. */
  definitionUsage: Record<string, number>;
  /** Every definition's sizes, for the definition sheet's "Sold in". */
  definitionPacks: DefinitionPack[];
  /** The definitions linked to the library by hand, for the definition's "In the library". */
  definitionLinks: DefinitionLink[];
  tags: TagUsage[];
  recipes: RecipeSummary[];
  /** The planner's rules, each its own or its default, in order. */
  planRules: StoredPlanRule[];
  /** Planning on its own. */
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
    const [aisles, units, definitions, definitionUsage, definitionPacks, definitionLinks, tags, recipes, planRules, autoPlan, ai, mcp, diagnostics] =
      await Promise.all([
        listAisles({ data: {} }),
        listUnits({ data: {} }),
        listDefinitions({ data: {} }),
        listDefinitionUsage(),
        listDefinitionPacks(),
        listDefinitionLinks(),
        listTagUsage(),
        // For the definition sheet's "Made by a recipe".
        listRecipes({ data: { sort: "name", dir: "asc" } }),
        listPlanRules(),
        getAutoPlan(),
        getAiStatus(),
        getMcpStatus(),
        listDiagnostics(),
      ]);
    return {
      aisles,
      units,
      definitions,
      definitionUsage: Object.fromEntries(definitionUsage.map((row) => [row.definitionId, row.recipes])),
      definitionPacks,
      definitionLinks,
      tags,
      recipes,
      planRules,
      autoPlan,
      ai,
      mcp,
      diagnostics,
    };
  },
  component: lazyPage(() => import("../pages/SettingsPage"), "SettingsPage"),
});
