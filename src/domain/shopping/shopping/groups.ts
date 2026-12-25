import { formatIngredient } from "../../recipes/ingredient";
import { convert, type Unit } from "../../recipes/reference";
import type { ShoppingItem, ShoppingItemSource } from "./schema";

// --- Meals ------------------------------------------------------------------
// Which dish asked for what. A dish is a recipe on a plan day — the same
// recipe on Monday and Thursday is two dishes — or, when the recipe came from
// its own page, the recipe alone.

/** The key of a source that names no dish. */
const NO_MEAL_KEY = "";

/** Which dish a source belongs to: the recipe (by id while it lives, by name after) on its plan day; "" for none. Pure. */
export function mealKey(source: Pick<ShoppingItemSource, "recipeId" | "recipeName" | "planDate">): string {
  if (source.recipeName.trim() === "") return NO_MEAL_KEY;
  return `${source.recipeId ?? `name:${source.recipeName}`}@${source.planDate ?? ""}`;
}

/**
 * What `sources` contributed to `item`, in one unit: their unit when they
 * share one, else the line's own through the definition's conversions. Null when it
 * cannot be said — an amount missing, or a unit with no way to the line's.
 */
export function shareOf(item: ShoppingItem, sources: readonly ShoppingItemSource[]): { quantity: number; unit: Unit | null } | null {
  const definition = item.definition;
  if (definition === null || sources.length === 0) return null;
  // A source written before it kept its unit, or one that arrived unitless, is in the line's own.
  const parts = sources.map((source) => ({ quantity: source.quantity, unit: source.unit ?? item.unit }));
  if (parts.some((part) => part.quantity === null)) return null;
  const first = parts[0]!.unit;
  if (parts.every((part) => (part.unit?.id ?? null) === (first?.id ?? null))) {
    return { quantity: parts.reduce((sum, part) => sum + part.quantity!, 0), unit: first };
  }
  const total = inLineUnit(item, sources);
  return total === null ? null : { quantity: total, unit: item.unit };
}

/** The sources' amounts added up in the line's own unit; null when one has no way to it. */
function inLineUnit(item: ShoppingItem, sources: readonly ShoppingItemSource[]): number | null {
  let total = 0;
  for (const source of sources) {
    const unit = source.unit ?? item.unit;
    if (source.quantity === null) return null;
    const same = (unit?.id ?? null) === (item.unit?.id ?? null);
    const amount = same
      ? source.quantity
      : unit === null || item.unit === null || item.definition === null
        ? null
        : convert(source.quantity, unit, item.definition, item.unit);
    if (amount === null) return null;
    total += amount;
  }
  return total;
}

/**
 * The line's amount once `gone` no longer ask for it: their share taken off.
 * Unchanged when that share cannot be said in the line's unit, since too much
 * is a better mistake than too little. Pure.
 */
export function quantityWithout(item: ShoppingItem, gone: readonly ShoppingItemSource[]): number | null {
  if (item.quantity === null) return null;
  const share = inLineUnit(item, gone);
  if (share === null) return item.quantity;
  // Six places: what adding and taking away the same thirds leaves behind is not an amount.
  return Math.max(0, Math.round((item.quantity - share) * 1e6) / 1e6);
}

/** A thousand of one unit is one of another: g to kg, ml to l. The only step the list takes, so 750 ml never becomes 3 cups. */
const STEP = 1000;

/**
 * A line's amount as the list says it (storage keeps the amount
 * the recipes need; this only words it). A count of the thing itself is
 * bought whole, so it rounds up: "0.75 onion" is 1 onion, "1.5 lemons" 2.
 * An amount that reaches a thousand of its unit is said in the unit a
 * thousand of it make, when the household has one linked to it: 1500 g is
 * 1.5 kg. Pure.
 */
export function shoppingAmount(quantity: number | null, unit: Unit | null, units: readonly Unit[] = []): { quantity: number | null; unit: Unit | null } {
  if (quantity === null || !(quantity > 0)) return { quantity, unit };
  if (unit === null) return { quantity: Math.ceil(quantity - 1e-9), unit };
  const larger = units.find((candidate) => candidate.standardUnitId === unit.id && candidate.standardQuantity === STEP);
  if (larger !== undefined && quantity >= STEP) return { quantity: quantity / STEP, unit: larger };
  return { quantity, unit };
}

/**
 * A line as one string: "400 g flour" for a definition line, the text verbatim for a
 * free-text one. Same rules as `formatIngredient`, minus the note, which a
 * list line does not carry, with the amount worded for buying
 * (`shoppingAmount`): `units` are the household's, for the step to kg or l.
 * Pure.
 */
export function shoppingItemLabel(item: Pick<ShoppingItem, "quantity" | "unit" | "definition" | "text">, units: readonly Unit[] = []): string {
  if (item.definition === null) return item.text.trim();
  const { quantity, unit } = shoppingAmount(item.quantity, item.unit, units);
  return formatIngredient({ quantity, unit, definition: item.definition, note: "", originalText: "" });
}
