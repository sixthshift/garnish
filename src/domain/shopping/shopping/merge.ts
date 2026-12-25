// The list's merge rule: by definition and unit (or a convertible unit) into an unticked line, fixed amounts too; a definition assumed to be in the house arrives ticked and left out; definition-less additions never combine.

import { assumedAt, convert, type IngredientDefinition, type Unit } from "../../recipes/reference";
import type { ShoppingAdditionInput, ShoppingItem, ShoppingItemInput, ShoppingItemSourceInput } from "./schema";

/**
 * Where an addition came from, minus the amount and its unit — `mergeIntoList`
 * fills those in per source. `planDate` only from the meal plan.
 */
export type ShoppingAdditionSource = Omit<ShoppingItemSourceInput, "quantity" | "unitId" | "planDate"> & { planDate?: string | null };

/**
 * One line coming in: a recipe ingredient (scaled, with its definition and unit
 * resolved) or a plain line of text, plus where it came from. Shaped like
 * `Ingredient` (src/domain/recipes/recipe/recipe.ts) rather than importing it, so a caller
 * building additions from something other than a recipe isn't forced through
 * that type.
 */
export interface ShoppingAddition {
  quantity: number | null;
  unit: Unit | null;
  definition: IngredientDefinition | null;
  originalText: string;
  fixed: boolean;
  source: ShoppingAdditionSource;
}

/** An addition as the browser sends it to the server's merge: its definition and unit by id. Pure. */
export function additionInput(addition: ShoppingAddition): ShoppingAdditionInput {
  const { recipeId, recipeName, partName, servings, planDate } = addition.source;
  return {
    quantity: addition.quantity,
    unitId: addition.unit?.id ?? null,
    definitionId: addition.definition?.id ?? null,
    originalText: addition.originalText,
    fixed: addition.fixed,
    source: { recipeId, recipeName, partName, servings, planDate: planDate ?? null },
  };
}

/** An existing line absorbing one or more additions: its new total and the sources to append. */
export interface ShoppingListMerge {
  id: string;
  quantity: number | null;
  sources: ShoppingItemSourceInput[];
}

/** What `mergeIntoList` found to do with a batch of additions. */
export interface ShoppingMergePlan {
  merges: ShoppingListMerge[];
  additions: ShoppingItemInput[];
}

/** A source as stored: what it contributed, in the unit it arrived in. */
function sourceInput(source: ShoppingAdditionSource, quantity: number | null, unit: Unit | null): ShoppingItemSourceInput {
  return { ...source, planDate: source.planDate ?? null, quantity, unitId: unit?.id ?? null };
}

function sameUnit(a: Unit | null, b: Unit | null): boolean {
  return (a?.id ?? null) === (b?.id ?? null);
}

/** Same unit, or a definition conversion / unit standard link connects them. */
function unitsConvertible(a: Unit | null, b: Unit | null, definition: IngredientDefinition): boolean {
  if (sameUnit(a, b)) return true;
  if (a === null || b === null) return false;
  return convert(1, a, definition, b) !== null;
}

/**
 * Whether `unit` is the metric/base side relative to `other`, for this definition:
 * either `other`'s own `standard_*` link points at `unit`, or the definition has a
 * conversion row whose `toUnitId` is `unit` and whose `unitId` is `other`.
 * Only ever asked of one unit against the other it is merging with, so it
 * never needs a global "is this unit metric" answer.
 */
function isMetricRelativeTo(unit: Unit, other: Unit, definition: IngredientDefinition): boolean {
  if (other.standardUnitId === unit.id) return true;
  return definition.conversions.some((conversion) => conversion.unitId === other.id && conversion.toUnitId === unit.id);
}

/** Which of two convertible units a merged line should end up in: the metric
 * one when exactly one of them is; `existing`'s otherwise. */
function preferredUnit(existing: Unit, incoming: Unit, definition: IngredientDefinition): Unit {
  const existingMetric = isMetricRelativeTo(existing, incoming, definition);
  const incomingMetric = isMetricRelativeTo(incoming, existing, definition);
  if (existingMetric === incomingMetric) return existing; // neither or both: keep the existing line's unit
  return existingMetric ? existing : incoming;
}

/** A brand-new line not yet handed to the repository: its draft input, and the
 * `Unit` object it currently carries (the input only keeps the id). */
interface DraftLine {
  input: ShoppingItemInput;
  unit: Unit | null;
}

/**
 * Fold a batch of additions into an existing list. A null-quantity addition
 * never merges ("salt, to taste" has nothing to add up). A `fixed` one does:
 * fixed (Cooklang's `=`) only means the amount does not scale with the
 * servings, and three lasagnes that each want "1 tbsp butter, for the dish"
 * still want 3 tbsp of butter, as Cooklang's own shopping list sums them; a ticked line is never merged into, except by a
 * definition assumed to be in the house at `now` (`assumedAt`: its check-in has not
 * come round, or never does), which prefers an unticked line, then joins its
 * ticked one, and otherwise starts a new line ticked and `assumed`: kept with
 * its amount and its dishes, and left out of the list until the household
 * pulls it back. A convertible unit lands in the stored line's own unit,
 * and between two new lines the metric one wins. Pure; `items` is not mutated.
 */
export function mergeIntoList(items: readonly ShoppingItem[], additions: readonly ShoppingAddition[], now: Date): ShoppingMergePlan {
  const merges = new Map<string, ShoppingListMerge>();
  const newLines: DraftLine[] = [];
  const plannedAdditions: ShoppingItemInput[] = [];

  function existingTarget(definition: IngredientDefinition, unit: Unit | null) {
    const matches = (item: ShoppingItem) => item.definition !== null && item.definition.id === definition.id && unitsConvertible(item.unit, unit, definition);
    return items.find((item) => !item.ticked && matches(item)) ?? (assumedAt(definition, now) ? items.find(matches) : undefined);
  }

  for (const addition of additions) {
    const { quantity, unit, definition, originalText, source } = addition;

    const assumed = definition !== null && assumedAt(definition, now); // in the house already: kept, ticked, and left out of the list // on hand already: listed, but ticked off

    if (definition === null) {
      // Free text, or an ingredient the parser found no definition for: its own new
      // line every time, never merged with anything else.
      plannedAdditions.push({
        quantity: null,
        unitId: null,
        definitionId: null,
        text: originalText,
        ticked: false,
        sources: [sourceInput(source, null, null)],
      });
      continue;
    }

    const mergeable = quantity !== null;

    if (mergeable) {
      const existing = existingTarget(definition, unit);
      if (existing !== undefined) {
        // A merge can only change a stored line's quantity, never its unit,
        // so the amount always lands in the existing line's own unit.
        const inExistingUnit = sameUnit(existing.unit, unit) ? quantity : convert(quantity, unit!, definition, existing.unit!)!;
        const entry = merges.get(existing.id);
        if (entry === undefined) {
          merges.set(existing.id, {
            id: existing.id,
            quantity: (existing.quantity ?? 0) + inExistingUnit,
            sources: [sourceInput(source, quantity, unit)],
          });
        } else {
          entry.quantity = (entry.quantity ?? 0) + inExistingUnit;
          entry.sources.push(sourceInput(source, quantity, unit));
        }
        continue;
      }

      const line = newLines.find((draft) => draft.input.definitionId === definition.id && unitsConvertible(draft.unit, unit, definition));
      if (line === undefined) {
        const created: ShoppingItemInput = {
          quantity,
          unitId: unit?.id ?? null,
          definitionId: definition.id,
          text: "",
          ticked: assumed,
          assumed,
          sources: [sourceInput(source, quantity, unit)],
        };
        newLines.push({ input: created, unit });
        plannedAdditions.push(created);
      } else if (sameUnit(line.unit, unit)) {
        line.input.quantity = (line.input.quantity ?? 0) + quantity;
        line.input.sources!.push(sourceInput(source, quantity, unit));
      } else {
        // Different but convertible units: settle on the metric one, moving
        // the running total across if the draft's own unit loses.
        const winner = preferredUnit(line.unit!, unit!, definition);
        if (winner.id === line.unit!.id) {
          line.input.quantity = (line.input.quantity ?? 0) + convert(quantity, unit!, definition, winner)!;
        } else {
          const carriedOver = convert(line.input.quantity ?? 0, line.unit!, definition, winner)!;
          line.input.quantity = carriedOver + quantity;
          line.input.unitId = winner.id;
          line.unit = winner;
        }
        line.input.sources!.push(sourceInput(source, quantity, unit));
      }
      continue;
    }

    // No amount: its own line, since there is nothing to add to another.
    plannedAdditions.push({
      quantity,
      unitId: unit?.id ?? null,
      definitionId: definition.id,
      text: "",
      ticked: assumed,
      assumed,
      sources: [sourceInput(source, quantity, unit)],
    });
  }

  return { merges: [...merges.values()], additions: plannedAdditions };
}
