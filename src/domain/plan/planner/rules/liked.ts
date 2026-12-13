import { z } from "zod";
import type { TieBreakRule } from "../rule";
import type { PlanRecipe } from "./recipe";

// Tie-breaks: between weeks equally due, the one with what is in season, what
// the household likes, and what shares fresh food with another night. None of
// them outweighs a dish being more overdue. Pure.

/** The Southern Hemisphere's season of a date: summer is December to February. */
export function seasonOf(date: string): "summer" | "autumn" | "winter" | "spring" {
  const month = Number(date.slice(5, 7));
  if (month === 12 || month <= 2) return "summer";
  if (month <= 5) return "autumn";
  if (month <= 8) return "winter";
  return "spring";
}

export const seasonParamsSchema = z.object({});
export const likedParamsSchema = z.object({});
export const sharedParamsSchema = z.object({});

/** In season: a recipe said for this season. */
export const seasonRule: TieBreakRule<PlanRecipe> = {
  id: "season",
  tier: "tiebreak",
  judge: (recipe, slot) => {
    const season = seasonOf(slot.date);
    return recipe.facets.season.includes(season) ? { points: 1, reason: `In season for ${season}` } : null;
  },
};

/** A favourite, or rated four stars or more. */
export const likedRule: TieBreakRule<PlanRecipe> = {
  id: "liked",
  tier: "tiebreak",
  judge: (recipe) => {
    if (recipe.favourite) return { points: 1, reason: "A favourite" };
    if (recipe.rating !== null && recipe.rating >= 4) return { points: 0.5, reason: `Rated ${recipe.rating}` };
    return null;
  },
};

/** A food in more than this share of the library is in everything (onion, garlic): sharing it says nothing. */
export const COMMON_FOOD_SHARE = 0.25;

const commonSeen = new WeakMap<object, Set<string>>();

/** The foods in more than a quarter of the library's recipes, read once a snapshot. */
function commonFoods(recipes: readonly PlanRecipe[]): Set<string> {
  let common = commonSeen.get(recipes);
  if (!common) {
    const counts = new Map<string, number>();
    for (const recipe of recipes) for (const food of new Set(recipe.foods)) counts.set(food, (counts.get(food) ?? 0) + 1);
    common = new Set([...counts].filter(([, n]) => n > recipes.length * COMMON_FOOD_SHARE).map(([food]) => food));
    commonSeen.set(recipes, common);
  }
  return common;
}

/**
 * Shares a fresh food with another night this week: the other half of the
 * bunch gets used. A food most recipes use (onion) counts for nothing, so
 * what is shared is the coriander, not what everything has.
 */
export const sharedRule: TieBreakRule<PlanRecipe> = {
  id: "shared",
  tier: "tiebreak",
  judge: (recipe, _slot, week) => {
    const common = commonFoods(week.snapshot.recipes);
    const own = recipe.foods.filter((food) => !common.has(food));
    if (own.length === 0) return null;
    const with_ = week.others
      .map((other) => ({ other, food: own.find((food) => other.recipe.foods.includes(food)) }))
      .filter((pair): pair is { other: (typeof week.others)[number]; food: string } => pair.food !== undefined);
    if (with_.length === 0) return null;
    const first = with_[0]!;
    return { points: with_.length, reason: `Shares the ${first.food} with ${first.other.recipe.name}` };
  },
};
