// The proposal read (M39.4): the restyle's shape over the planner's pure half.
// `proposalInput` gathers the week — the library, the open slots, what was
// eaten lately and the statements that are on — and `runProposal` asks the
// model once and hands back the checked week. Nothing is written here; the
// household accepts a proposal before `applyPlanProposal` (src/api/rpc/planner.ts)
// writes a single row.

import plan, { type PlanRepository } from "../../db/models/plan/repo";
import planner, { type PlannerRepository } from "../../db/models/planner/repo";
import recipes, { type RecipeRepository } from "../../db/models/recipe/repo";
import timeline, { type TimelineRepository } from "../../db/models/timeline/repo";
import { addDays, entryLabel, type PlanDay, type PlanRecipe, todayIso } from "../../domain/plan/plan";
import {
  checkProposal,
  type DroppedEntry,
  enabledRules,
  type LibraryRecipe,
  type Meal,
  type PlannedMeal,
  PROPOSAL_JSON_SCHEMA,
  type ProposalCheck,
  type ProposalEntry,
  ProposalError,
  type ProposalInput,
  type ProposalSlot,
  parseProposalAnswer,
  proposalPrompt,
  type RecentMeal,
  type UnfilledSlot,
} from "../../domain/plan/planner";
import type { RecipeSummary } from "../../domain/recipes/recipe";
import { AI_TIMEOUT_MS, type AiClient, AiError } from "./client";
import serverAi from "./provider";

/** How far back "what we just ate" reaches: four weeks of plan and of logged cooks before the week being planned. */
export const RECENT_DAYS = 28;

/**
 * One proposal: one prompt, one answer, parsed and checked against the slots
 * and the library it was built from. The result is returned whether or not
 * lines were dropped, because a proposal with one bad line is still a proposal
 * (`checkProposal`); only an answer that is not a week at all fails, and it
 * fails as `AiError("malformed")` so the screen reads it the way it reads the
 * import's and the restyle's failures. Nothing is written.
 */
export async function runProposal(input: ProposalInput, options: { ai?: AiClient; model?: string } = {}): Promise<ProposalCheck> {
  const { ai = serverAi, model = ai.model("planner") } = options;
  // A week with nothing open has nothing to propose, and the model is not called.
  if (!input.slots.some((slot) => slot.taken === null)) return { entries: [], dropped: [], unfilled: [] };

  let content: string;
  try {
    content = await ai.ask({ prompt: proposalPrompt(input), schema: PROPOSAL_JSON_SCHEMA, schemaName: "proposal", model, timeoutMs: AI_TIMEOUT_MS });
  } catch (cause) {
    if (cause instanceof AiError) throw cause;
    throw new AiError("failed", `The model could not be reached: ${cause instanceof Error ? cause.message : String(cause)}`);
  }

  try {
    const answer = parseProposalAnswer(content);
    return checkProposal(answer, { slots: input.slots, libraryIds: input.library.map((recipe) => recipe.id) });
  } catch (cause) {
    // The domain's own failure, carried across the boundary as the client's, the way the importer carries its errors.
    if (cause instanceof ProposalError) throw new AiError(cause.kind, cause.message);
    throw cause;
  }
}

// --- The gathering ---------------------------------------------------------

/** A summary as the prompt shows it: tags by name, and `last_made` as the calendar day rather than the timestamp. Pure. */
export function libraryRecipe(summary: RecipeSummary): LibraryRecipe {
  return {
    id: summary.id,
    name: summary.name,
    tags: summary.tags.map((tag) => tag.name),
    totalMinutes: summary.totalTime,
    rating: summary.rating,
    favourite: summary.favourite,
    facets: summary.facets,
    lastMade: summary.lastMade === null ? null : summary.lastMade.slice(0, 10),
  };
}

/**
 * The week's slots: every `(date, meal)` pair of the days being planned and
 * the meals the run was asked for. A slot is taken when the day already holds an entry
 * of that meal — an untyped entry blocks nothing, because a day holding a
 * snack or a side is not a day with its dinner decided. Pure.
 */
export function weekSlots(days: readonly PlanDay[], dates: readonly string[], meals: readonly Meal[]): ProposalSlot[] {
  const byDate = new Map(days.map((day) => [day.date, day]));
  const slots: ProposalSlot[] = [];
  for (const date of dates) {
    const entries = byDate.get(date)?.entries ?? [];
    for (const meal of meals) {
      const already = entries.find((entry) => entry.meal === meal);
      slots.push({ date, meal, taken: already === undefined ? null : entryLabel(already) || "something" });
    }
  }
  return slots;
}

/** Plan entries and logged cooks merged, newest first, one line per date and name. Pure. */
export function mergeRecent(planned: readonly RecentMeal[], cooked: readonly RecentMeal[]): RecentMeal[] {
  const seen = new Set<string>();
  return [...planned, ...cooked]
    .filter((meal) => {
      const key = `${meal.date} ${meal.name}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** The repositories a proposal is gathered from: the app's by default, a CLI's own over its own handle. */
type ProposalRepos = {
  plan: Pick<PlanRepository, "week">;
  planner: Pick<PlannerRepository, "rules">;
  recipes: Pick<RecipeRepository, "query">;
  timeline: Pick<TimelineRepository, "recent">;
};

/**
 * Everything a proposal is built from: the days and the meals the run was
 * asked for (both chosen on the sheet, decisions.md row 194), and off the
 * database the library, the week's open and taken slots, what is already
 * planned from today to the end of the week (the week's own entries, of any
 * meal, and the days still to come before it), what was eaten in the four
 * weeks before, the statements that are on, and today. "Eaten" is only a day
 * gone by: a dinner planned for later this week has not been eaten, and is
 * read as planned instead. The four weeks come from four `week` reads rather
 * than a range query, because the week is the plan's unit and four of them is
 * the whole of "recently".
 */
export function proposalInput(
  {
    monday,
    dates,
    meals,
    vegetarianNights = 0,
    rules,
    today = todayIso(),
  }: {
    monday: string;
    dates: string[];
    meals: Meal[];
    vegetarianNights?: number;
    /** The statements to plan by; the guide's that are on unless given (the lab's `--rules`). */
    rules?: string[];
    /** Today, `YYYY-MM-DD`; the clock's unless given (tests). */
    today?: string;
  },
  repos: ProposalRepos = { plan, planner, recipes, timeline }
): ProposalInput {
  const statements = rules ?? enabledRules(repos.planner.rules.list()).map((rule) => rule.text);
  const library = repos.recipes.query().map(libraryRecipe);
  const week = repos.plan.week(monday);
  const slots = weekSlots(week, dates, meals);

  const since = addDays(monday, -RECENT_DAYS);
  const eaten: RecentMeal[] = [];
  const planned: PlannedMeal[] = [];
  const read = (days: readonly PlanDay[]) => {
    for (const day of days) {
      for (const entry of day.entries) {
        if (day.date < today) {
          if (entry.recipe !== null) eaten.push({ date: day.date, name: entry.recipe.name });
        } else {
          const name = entryLabel(entry);
          if (name !== "") planned.push({ date: day.date, meal: entry.meal, name });
        }
      }
    }
  };
  for (let back = RECENT_DAYS; back > 0; back -= 7) read(repos.plan.week(addDays(monday, -back)));
  read(week);

  return {
    today,
    week: { monday, dates },
    meals,
    slots,
    rules: statements,
    library,
    recent: mergeRecent(
      eaten,
      repos.timeline.recent(since).filter((meal) => meal.date < today)
    ),
    planned,
    vegetarianNights,
  };
}

// --- The proposal as the sheet reads it (M39.5) ----------------------------

/** A proposed entry with the recipe to draw: the check answers in ids, and a row needs a picture and a name. */
export type ProposedEntry = ProposalEntry & { recipe: PlanRecipe };

/** A slot the week already had. Listed as taken rather than proposed, so a day that looks skipped says why. */
export type TakenSlot = { date: string; meal: Meal; name: string };

/** The whole answer the sheet renders: the rows to tick, the lines refused, the slots left empty, and the ones already taken. */
export type ProposedWeek = { entries: ProposedEntry[]; dropped: DroppedEntry[]; unfilled: UnfilledSlot[]; taken: TakenSlot[] };

/** A summary as the plan draws a recipe. Pure. */
export function planRecipe(summary: RecipeSummary): PlanRecipe {
  return { id: summary.id, slug: summary.slug, name: summary.name, image: summary.image };
}

/**
 * The check dressed for the sheet: each kept entry carries its recipe, and the
 * slots that were already taken come through as their own list. An entry whose
 * recipe is not in `library` is left out — `checkProposal` has already dropped
 * every id that was not in the library it was given, so this only fires if the
 * recipe went away between the two reads. Pure.
 */
export function resolveProposal(check: ProposalCheck, slots: readonly ProposalSlot[], library: readonly PlanRecipe[]): ProposedWeek {
  const byId = new Map(library.map((recipe) => [recipe.id, recipe]));
  return {
    entries: check.entries.flatMap((entry) => {
      const recipe = byId.get(entry.recipeId);
      return recipe === undefined ? [] : [{ ...entry, recipe }];
    }),
    dropped: check.dropped,
    unfilled: check.unfilled,
    taken: slots.flatMap((slot) => (slot.taken === null ? [] : [{ date: slot.date, meal: slot.meal, name: slot.taken }])),
  };
}

/** Gather, ask, check, and resolve: the whole proposal behind one call, for the server function and its tests. Nothing is written. */
export async function proposeWeek(
  week: { monday: string; dates: string[]; meals: Meal[]; vegetarianNights?: number },
  options: { ai?: AiClient } = {}
): Promise<ProposedWeek> {
  const input = proposalInput(week);
  const check = await runProposal(input, options);
  // The library is only re-read when there is something to name.
  const library = check.entries.length === 0 ? [] : recipes.query().map(planRecipe);
  return resolveProposal(check, input.slots, library);
}
