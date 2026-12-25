// The list as the page draws it: one entry a definition, sorted into what is to buy, what is probably in the cupboard, what was left out and what is in the trolley.

import { formatAmount } from "../../recipes/ingredient";
import type { IngredientDefinition, Unit } from "../../recipes/reference";
import { mealKey, shareOf, shoppingAmount, shoppingItemLabel } from "./groups";
import { type PackSize, packsFor, packsLabel } from "./packs";
import type { ShoppingItem, ShoppingItemSource } from "./schema";

/**
 * One definition to buy, however many lines ask for it: "2 tbsp parsley" and "2
 * bunches parsley" do not add up, and are still one thing to pick up. A typed
 * line is an entry of its own.
 */
export interface ShoppingEntry {
  /** The definition's id, or the typed line's. */
  key: string;
  definition: IngredientDefinition | null;
  items: ShoppingItem[];
}

export interface ShoppingState {
  /** To pick up. */
  buy: ShoppingEntry[];
  /** Definitions with a check-in that is due, or that has not started: probably in the house, for the household to say. */
  cupboard: ShoppingEntry[];
  /** Left out: definitions assumed to be in the house. */
  assumed: ShoppingEntry[];
  /** Ticked, the latest first. */
  trolley: ShoppingEntry[];
}

/** Whether a line waits in the cupboard card: its definition has a length, and nobody has said yet whether they are out of it. Pure. */
export function probablyInCupboard(item: Pick<ShoppingItem, "ticked" | "wanted" | "definition">): boolean {
  const checkIn = item.definition?.checkIn ?? null;
  return !item.ticked && !item.wanted && checkIn !== null && checkIn !== "never";
}

/** Lines gathered by definition, in the order the definitions first come. Pure. */
export function entriesOf(items: readonly ShoppingItem[]): ShoppingEntry[] {
  const byKey = new Map<string, ShoppingEntry>();
  for (const item of items) {
    const key = item.definition?.id ?? item.id;
    const entry = byKey.get(key);
    if (entry === undefined) byKey.set(key, { key, definition: item.definition, items: [item] });
    else entry.items.push(item);
  }
  return [...byKey.values()];
}

const byName = (a: ShoppingEntry, b: ShoppingEntry) => entryName(a).localeCompare(entryName(b), "en-AU", { sensitivity: "base" });

/** The whole list, each line in the one place it is drawn. Pure. */
export function shoppingState(items: readonly ShoppingItem[]): ShoppingState {
  const inTrolley = items.filter((item) => item.ticked && !item.assumed).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return {
    buy: entriesOf(items.filter((item) => !item.ticked && !probablyInCupboard(item))),
    cupboard: entriesOf(items.filter(probablyInCupboard)).sort(byName),
    assumed: entriesOf(items.filter((item) => item.assumed)).sort(byName),
    trolley: entriesOf(inTrolley),
  };
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** What the row calls it, the amount said apart: "Garlic", "Lemons", "Swiss brown mushrooms"; a typed line as it was typed. Pure. */
export function entryName(entry: ShoppingEntry): string {
  const definition = entry.definition;
  if (definition === null) return entry.items[0]?.text.trim() ?? "";
  const amounts = entry.items.filter((item) => item.quantity !== null);
  const one = amounts.length === 0 || (amounts.length === 1 && amounts[0]!.unit === null && Math.ceil(amounts[0]!.quantity! - 1e-9) <= 1);
  return capital(one ? definition.name : (definition.pluralName ?? definition.name));
}

/** The entry in one string, amounts included, for a checkbox's name: "2 turnips", "2 tbsp parsley + 2 bunches parsley". Pure. */
export function entryLabel(entry: ShoppingEntry, units: readonly Unit[] = []): string {
  return entry.items.map((item) => shoppingItemLabel(item, units)).join(" + ");
}

/** Up to the next `step`, forgiving what floating point adds. */
const upTo = (quantity: number, step: number) => Math.ceil(quantity / step - 1e-6) * step;

/** An amount nobody sells by, said as one would ask for it: 93.33 g is "100 g", 458 ml "500 ml", 0.88 kg "900 g". Always up. */
function roundedAmount(item: ShoppingItem, units: readonly Unit[]): string {
  const { quantity, unit } = item;
  if (quantity === null) return "";
  if (unit?.useAbbreviation && (unit.abbreviation === "g" || unit.abbreviation === "ml")) {
    const said = shoppingAmount(upTo(quantity, quantity < 100 ? 10 : 50), unit, units);
    return formatAmount(said.quantity, said.unit);
  }
  const smaller = unit !== null && unit.standardQuantity === 1000 ? units.find((candidate) => candidate.id === unit.standardUnitId) : undefined;
  if (smaller !== undefined) return roundedAmount({ ...item, quantity: quantity * 1000, unit: smaller }, units);
  const said = shoppingAmount(quantity, unit, units);
  return formatAmount(said.quantity, said.unit);
}

/**
 * What to take off the shelf: whole packs of the sizes the definition is sold in,
 * or the amount rounded up. Lines that come to the same named size are added
 * before rounding, so "2 tbsp parsley" and "2⅔ bunches" is 3 bunches rather
 * than 1 and 3. "" when no line says an amount. Pure.
 */
export function entryAmount(entry: ShoppingEntry, sizes: readonly PackSize[] = [], units: readonly Unit[] = []): string {
  const named = new Map<string, { size: PackSize; count: number }>();
  const said: string[] = [];
  for (const item of entry.items) {
    const plan = packsFor(item, sizes);
    if (plan === null) {
      said.push(roundedAmount(item, units));
      continue;
    }
    const [only] = plan.packs;
    if (plan.packs.length !== 1 || only === undefined || !only.name) {
      said.push(packsLabel(plan));
      continue;
    }
    const needed = item.quantity ?? 0;
    const before = named.get(only.name)?.count ?? 0;
    named.set(only.name, { size: only, count: before + (only.count * needed) / (needed + plan.over) });
  }
  const counted = [...named.values()].map(({ size, count }) => packsLabel({ packs: [{ ...size, count: Math.ceil(count - 1e-6) }], over: 0 }));
  return [...counted, ...said].filter((amount) => amount !== "").join(" + ");
}

/** One dish that asked for an entry. */
export interface EntryMeal {
  key: string;
  name: string;
  /** The plan day, YYYY-MM-DD; null for a recipe added from its own page. */
  date: string | null;
  /** The live recipe's slug, for a link; null once it is gone. */
  slug: string | null;
  /** What it asked for, as the recipe says it: "4 cloves"; "" when it gave no amount. */
  amount: string;
}

/** Below this much of a whole thing, the amount is noise: a stock's ⅛ of a carrot. */
const LITTLE = 0.2;
/** The parts of a whole a cook says. */
const PARTS = [0, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4, 1];
/** How a count of the thing itself is written: as a cup is, with "½" rather than "0.5". */
const COUNT = { name: "", pluralName: null, abbreviation: "", useAbbreviation: false, fraction: true, portion: false };

/** A dish's share as a recipe would say it: "½", "130 g" rather than "0.13 kg", "a little" for a sliver. */
function saidShare(item: ShoppingItem, sources: readonly ShoppingItemSource[], units: readonly Unit[]): string {
  const share = shareOf(item, sources);
  if (share === null) return "";
  const { quantity, unit } = share;
  if (unit === null) {
    if (quantity > 0 && quantity < LITTLE) return "a little";
    const whole = Math.floor(quantity);
    const part = PARTS.reduce((near, candidate) => (Math.abs(candidate - (quantity - whole)) < Math.abs(near - (quantity - whole)) ? candidate : near));
    return formatAmount(whole + part, COUNT);
  }
  const smaller = quantity < 1 && unit.standardQuantity === 1000 ? units.find((candidate) => candidate.id === unit.standardUnitId) : undefined;
  if (smaller !== undefined) return formatAmount(Math.round(quantity * 100) * 10, smaller);
  // A gram or a millilitre has no decimals worth reading.
  return formatAmount(unit.abbreviation === "g" || unit.abbreviation === "ml" ? Math.round(quantity) : quantity, unit);
}

/** The dishes behind an entry, by day, each once with its own amount; those with no day last. A typed line has none. Pure. */
export function entryMeals(entry: ShoppingEntry, units: readonly Unit[] = []): EntryMeal[] {
  const meals = new Map<string, EntryMeal>();
  for (const item of entry.items) {
    const keys = new Set(item.sources.map(mealKey));
    for (const key of keys) {
      if (key === "") continue;
      const sources = item.sources.filter((source) => mealKey(source) === key);
      const amount = saidShare(item, sources, units);
      const meal = meals.get(key);
      if (meal !== undefined) {
        meal.amount = [meal.amount, amount].filter((part) => part !== "").join(" + ");
        continue;
      }
      const first = sources[0]!;
      meals.set(key, {
        key,
        name: first.recipeName.trim(),
        date: first.planDate,
        slug: sources.find((s) => s.recipeSlug !== null)?.recipeSlug ?? null,
        amount,
      });
    }
  }
  return [...meals.values()].sort(byDate);
}

/** Days in order, no day last. */
function byDate(a: { date: string | null }, b: { date: string | null }): number {
  if (a.date === b.date) return 0;
  if (a.date === null) return 1;
  if (b.date === null) return -1;
  return a.date.localeCompare(b.date);
}

// --- Slices -----------------------------------------------------------------
// The same entries, gathered to answer three questions: what do I pick up
// next (aisle), what does this dinner still need (meal), what is needed soon
// (day).

/** One aisle's entries, in the shop's order; `name` is null for what has no aisle. */
export interface AisleSlice {
  key: string;
  name: string | null;
  entries: ShoppingEntry[];
}

/** Aisles in `position` order, ties by name; entries with none last. Pure. */
export function byAisle(entries: readonly ShoppingEntry[]): AisleSlice[] {
  const slices = new Map<string, AisleSlice & { position: number }>();
  for (const entry of entries) {
    const aisle = entry.definition?.aisle ?? null;
    const key = aisle?.id ?? "unassigned";
    const slice = slices.get(key);
    if (slice === undefined) slices.set(key, { key, name: aisle?.name ?? null, position: aisle?.position ?? Number.POSITIVE_INFINITY, entries: [entry] });
    else slice.entries.push(entry);
  }
  return [...slices.values()]
    .sort((a, b) => (a.position === b.position ? (a.name ?? "").localeCompare(b.name ?? "", "en-AU", { sensitivity: "base" }) : a.position - b.position))
    .map(({ position: _, ...slice }) => slice);
}

/** One dinner: what it still wants bought, and what of its is probably in the cupboard. */
export interface MealSlice extends Omit<EntryMeal, "amount"> {
  entries: { entry: ShoppingEntry; amount: string }[];
  cupboard: ShoppingEntry[];
}

/**
 * Every dinner on the list by day, one all bought included, each with its own
 * share of the definitions it asked for; a definition two dinners share is under both. The
 * entries no dinner asked for come apart. Pure.
 */
export function byMeal(state: ShoppingState, units: readonly Unit[] = []): { meals: MealSlice[]; others: ShoppingEntry[] } {
  const meals = new Map<string, MealSlice>();
  const at = ({ amount: _, ...meal }: EntryMeal): MealSlice => {
    let slice = meals.get(meal.key);
    if (slice === undefined) {
      slice = { ...meal, entries: [], cupboard: [] };
      meals.set(meal.key, slice);
    }
    return slice;
  };
  const others: ShoppingEntry[] = [];
  for (const entry of state.buy) {
    const asked = entryMeals(entry, units);
    if (asked.length === 0) others.push(entry);
    for (const meal of asked) at(meal).entries.push({ entry, amount: meal.amount });
  }
  for (const entry of state.cupboard) for (const meal of entryMeals(entry)) at(meal).cupboard.push(entry);
  for (const entry of state.trolley) for (const meal of entryMeals(entry)) at(meal);
  return { meals: [...meals.values()].sort(byDate), others };
}

/** One day's entries: a date, `past` for days gone, `any` for what has no day. */
export interface DaySlice {
  key: string;
  entries: ShoppingEntry[];
}

/** Each entry once, under the first day it is needed, with all of it: days gone first, no day last. Pure. */
export function byDay(entries: readonly ShoppingEntry[], today: string): DaySlice[] {
  const slices = new Map<string, ShoppingEntry[]>();
  for (const entry of entries) {
    const first = entryMeals(entry)[0]?.date ?? null;
    const key = first === null ? "any" : first < today ? "past" : first;
    slices.set(key, [...(slices.get(key) ?? []), entry]);
  }
  const rank = (key: string) => (key === "past" ? "0" : key === "any" ? "9999" : key);
  return [...slices.entries()].map(([key, list]) => ({ key, entries: list })).sort((a, b) => rank(a.key).localeCompare(rank(b.key)));
}

/** The dinners whose day has gone with something still not in the trolley, for the offer to take them off. Pure. */
export function pastMeals(state: ShoppingState, today: string): EntryMeal[] {
  const open = [...state.buy, ...state.cupboard].flatMap((entry) => entryMeals(entry)).filter((meal) => meal.date !== null && meal.date < today);
  return [...new Map(open.map((meal) => [meal.key, meal])).values()].sort(byDate);
}
