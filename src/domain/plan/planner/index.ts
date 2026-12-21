export type { AutoPlan } from "./auto";
export { autoPlanSchema, DEFAULT_AUTO_PLAN, dueWeek, localTime, mondayAfter, nextRun, previousRun } from "./auto";
export type { Broken, ChooseOptions, ChooseResult, ChosenNight, ChosenWeek, Reason } from "./choose";
export { chooseWeek, compareWeeks, dinnerSetKey, judgeWeek, swapChoices } from "./choose";
export type { LoggedCook, PlannedEntry } from "./history";
export { daysBetween, eatenFrom, lastEaten, shiftDate, weekday } from "./history";
export type { Meal } from "./meals";
export { MEALS, mealName } from "./meals";
export type { Readiness } from "./readiness";
export { readiness } from "./readiness";
export type { ChoosableRecipe, Eaten, MustRule, MustVerdict, Night, Points, Rule, ScoreRule, Slot, Snapshot, Standing, WeekView } from "./rule";
export type { PlanRuleSettings, PlanRuleType, StoredPlanRule } from "./rules";
export {
  DEFAULT_PLAN_RULES,
  describeRule,
  dinnersPerWeek,
  PLAN_RULE_TYPES,
  planRuleSchema,
  RULE_NAMES,
  ruleNameIn,
  rulesFrom,
  rulesWithDefaults,
} from "./rules";
export { DEFAULT_DISLIKED, DEFAULT_LIKED } from "./rules/liked";
export type { OverdueParams } from "./rules/overdue";
export { autoWeeks, rhythmOf } from "./rules/overdue";
export { MAX_POINTS } from "./rules/penalty";
export type { PlanRecipe } from "./rules/recipe";
export type { DayTemplate, TemplateParams } from "./rules/template";
export { DEFAULT_TEMPLATE, layerWord, WEEKDAY_NAMES } from "./rules/template";
export type { Limit } from "./rules/variety";
export { DEFAULT_LIMIT, describeLimit } from "./rules/variety";
export type { SimulationInput, SimulationReport } from "./simulate";
export { simulate, simulationLines } from "./simulate";
export type { ChosenNightFact, NightChoice, NightOff, PlanEntryFact, PlanInput, PlannedWeek } from "./week";
export { HISTORY_DAYS, judgePlannedWeek, nightChoices, openingsFor, openNights, planWeek, swapPlannedNight } from "./week";
