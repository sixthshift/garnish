import { z } from "zod";
import type { ScoreRule } from "../rule";
import { penaltySchema, pointsSchema } from "./penalty";
import type { PlanRecipe } from "./recipe";

// The extras: points for what is in season, what the household likes, and what
// shares fresh definition with another night, added to how overdue a dish is in one
// total. Each is small by default, a nudge between dishes about as due, so
// none of them keeps a well-liked dish ahead of one long overdue; the
// household sets how much each is worth. Pure.

/** The Southern Hemisphere's season of a date: summer is December to February. */
export function seasonOf(date: string): "summer" | "autumn" | "winter" | "spring" {
  const month = Number(date.slice(5, 7));
  if (month === 12 || month <= 2) return "summer";
  if (month <= 5) return "autumn";
  if (month <= 8) return "winter";
  return "spring";
}

export const seasonParamsSchema = z.object({ points: pointsSchema });
export const likedParamsSchema = z.object({ favourite: pointsSchema, rated: pointsSchema });
export const sharedParamsSchema = z.object({ points: pointsSchema });
export type SeasonParams = z.infer<typeof seasonParamsSchema>;
export type LikedParams = z.infer<typeof likedParamsSchema>;
export type SharedParams = z.infer<typeof sharedParamsSchema>;

export const DEFAULT_SEASON: SeasonParams = { points: 25 };
export const DEFAULT_LIKED: LikedParams = { favourite: 50, rated: 25 };
export const DEFAULT_SHARED: SharedParams = { points: 25 };

/** Rated two or less: points taken off, so a dish the household did not like comes back less often, never barred. */
export const dislikedParamsSchema = z.object({ points: penaltySchema(-100) });
export type DislikedParams = z.infer<typeof dislikedParamsSchema>;
export const DEFAULT_DISLIKED: DislikedParams = { points: -100 };

/** In season: a recipe said for this season. */
export function seasonRule(params: SeasonParams): ScoreRule<PlanRecipe> {
  return {
    id: "season",
    tier: "score",
    judge: (recipe, slot) => {
      const season = seasonOf(slot.date);
      return params.points > 0 && recipe.facets.season.includes(season) ? { points: params.points, reason: `In season for ${season}` } : null;
    },
  };
}

/** A favourite, or rated four stars or more. */
export function likedRule(params: LikedParams): ScoreRule<PlanRecipe> {
  return {
    id: "liked",
    tier: "score",
    judge: (recipe) => {
      if (recipe.favourite && params.favourite > 0) return { points: params.favourite, reason: "A favourite" };
      if (!recipe.favourite && recipe.rating !== null && recipe.rating >= 4 && params.rated > 0)
        return { points: params.rated, reason: `Rated ${recipe.rating}` };
      return null;
    },
  };
}

/** Rated one or two stars: its points, negative, on every night it could go on. A rating of none is no rating. */
export function dislikedRule(params: DislikedParams): ScoreRule<PlanRecipe> {
  return {
    id: "disliked",
    tier: "score",
    judge: (recipe) =>
      params.points !== 0 && recipe.rating !== null && recipe.rating > 0 && recipe.rating <= 2
        ? { points: params.points, reason: `Rated ${recipe.rating}` }
        : null,
  };
}

/** A definition in more than this share of the library is in everything (onion, garlic): sharing it says nothing. */
export const COMMON_DEFINITION_SHARE = 0.25;

const commonSeen = new WeakMap<object, Set<string>>();

/** The definitions in more than a quarter of the library's recipes, read once a snapshot. */
function commonDefinitions(recipes: readonly PlanRecipe[]): Set<string> {
  let common = commonSeen.get(recipes);
  if (!common) {
    const counts = new Map<string, number>();
    for (const recipe of recipes) for (const definition of new Set(recipe.definitions)) counts.set(definition, (counts.get(definition) ?? 0) + 1);
    common = new Set([...counts].filter(([, n]) => n > recipes.length * COMMON_DEFINITION_SHARE).map(([definition]) => definition));
    commonSeen.set(recipes, common);
  }
  return common;
}

/** Each recipe's definitions worth sharing: its own, less those in everything. */
function ownDefinitions(recipe: PlanRecipe, recipes: readonly PlanRecipe[]): string[] {
  const common = commonDefinitions(recipes);
  return recipe.definitions.filter((definition) => !common.has(definition));
}

const sharersSeen = new WeakMap<object, Set<string>>();

/** The recipes that share a definition worth sharing with some other recipe in the library, read once a snapshot: the only ones the rule could ever give points. */
function sharers(recipes: readonly PlanRecipe[]): Set<string> {
  let ids = sharersSeen.get(recipes);
  if (!ids) {
    const byDefinition = new Map<string, number>();
    for (const recipe of recipes)
      for (const definition of new Set(ownDefinitions(recipe, recipes))) byDefinition.set(definition, (byDefinition.get(definition) ?? 0) + 1);
    ids = new Set(
      recipes.filter((recipe) => ownDefinitions(recipe, recipes).some((definition) => (byDefinition.get(definition) ?? 0) > 1)).map((recipe) => recipe.id)
    );
    sharersSeen.set(recipes, ids);
  }
  return ids;
}

/**
 * Shares a fresh definition with another night this week: the other half of the
 * bunch gets used. Another recipe's night, never the same recipe's. A definition most recipes use (onion) counts for nothing, so
 * what is shared is the coriander, not what everything has. Worth its points
 * once, however many nights it shares with. It reads the other nights, so it
 * says the most it could give: its points, for a recipe that shares a definition
 * with anything in the library.
 */
export function sharedRule(params: SharedParams): ScoreRule<PlanRecipe> {
  return {
    id: "shared",
    tier: "score",
    judge: (recipe, _slot, week) => {
      if (params.points === 0) return null;
      const own = ownDefinitions(recipe, week.snapshot.recipes);
      if (own.length === 0) return null;
      for (const other of week.others) {
        // The same dish on another night (once a week giving way) shares nothing: it is not another use for the bunch.
        if (other.recipe.id === recipe.id) continue;
        const definition = own.find((f) => other.recipe.definitions.includes(f));
        if (definition) return { points: params.points, reason: `Shares the ${definition} with ${other.recipe.name}` };
      }
      return null;
    },
    most: (recipe, _slot, snapshot) => (sharers(snapshot.recipes).has(recipe.id) ? params.points : 0),
  };
}
