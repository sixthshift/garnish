import type { PlanDay } from "../../plan/plan";
import type { RecipeSummary } from "../../recipes/recipe";
import type { DefinitionPack, Unit } from "../../recipes/reference";
import type { ShoppingItem } from "../../shopping/shopping";

/** What Home draws from, as its loader returns it, on a phone and on a desktop. */
export type HomeData = {
  today: string;
  monday: string;
  days: PlanDay[];
  nextDays: PlanDay[];
  /** Lines still to buy, or null when the list could not be read: Home still draws the day. */
  toBuy: number | null;
  /** The list's lines in list order, for a desktop's shopping tile; null as `toBuy` is. */
  items: ShoppingItem[] | null;
  /** Every definition's sizes and every unit, for the tile to say what to buy as the list does. Absent says the recipes' amounts. */
  packs?: DefinitionPack[];
  units?: Unit[];
  /** Every recipe, newest first: tonight's time comes from here, and the ones to try. */
  recipes: RecipeSummary[];
  /** Dinners suggested for next week and not yet added; 0 when none. Absent reads as none. */
  suggested?: number;
};
