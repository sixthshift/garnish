// What to take off the shelf for a line: the line keeps
// the amount the recipes need, and this rounds it up to whole packs of the
// sizes its definition is sold in: 400 g of butter is "2 × 250 g", 24 cloves of
// garlic "3 heads".

import { formatAmount } from "../../recipes/ingredient";
import { convert, type DefinitionPack, type IngredientDefinition, type Unit } from "../../recipes/reference";

/** One size a definition is sold in, its unit resolved: `quantity` of `unit`, or of the definition itself when `unit` is null. */
export interface PackSize {
  quantity: number;
  unit: Unit | null;
  /** What a shop calls it, singular: "head", "bunch"; empty or absent says it by its amount. */
  name?: string;
}

/** How many of one size to take. */
export interface PackCount extends PackSize {
  count: number;
}

/** The packs to take, largest size first, and how much they leave over, in the line's own unit. */
export interface PackPlan {
  packs: PackCount[];
  over: number;
}

/** What a line needs: its amount, in its unit, of its definition. */
export type PackNeed = { quantity: number | null; unit: Unit | null; definition: IngredientDefinition | null };

/** More packs than this of the smallest size and the search keeps to the sizes that need fewer. */
const MAX_COUNT = 60;

/** `size` in the need's unit: the same unit (or both "each") as it is, another through the definition's conversions, else null. */
function inNeedUnit(size: PackSize, need: PackNeed, definition: IngredientDefinition): number | null {
  if ((size.unit?.id ?? null) === (need.unit?.id ?? null)) return size.quantity;
  if (size.unit === null || need.unit === null) return null;
  return convert(size.quantity, size.unit, definition, need.unit);
}

/**
 * The packs that cover what a line needs with the least left over, and among
 * those the fewest packs: 450 ml from 300 ml and 600 ml is one 600, 850 ml is
 * a 600 and a 300. A size the line's unit cannot reach (a 140 g tin against
 * "1 tbsp" with no conversion) is not offered, and with none left there is no
 * plan: null, as for a line with no definition or no amount. Pure.
 */
export function packsFor(need: PackNeed, sizes: readonly PackSize[]): PackPlan | null {
  const definition = need.definition;
  const wanted = need.quantity;
  if (definition === null || wanted === null || !(wanted > 0)) return null;

  let usable = sizes
    .map((size) => ({ size, amount: inNeedUnit(size, need, definition) }))
    .filter((entry): entry is { size: PackSize; amount: number } => entry.amount !== null && entry.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  if (usable.length === 0) return null;
  // A size that would take scores of packs is kept only if nothing larger is on offer.
  const sensible = usable.filter((entry) => wanted / entry.amount <= MAX_COUNT);
  usable = sensible.length > 0 ? sensible : usable.slice(0, 1);

  const epsilon = wanted * 1e-9;
  let best: { counts: number[]; over: number; total: number } | null = null;
  const counts = usable.map(() => 0);

  const consider = (covered: number) => {
    const over = covered - wanted;
    const total = counts.reduce((sum, count) => sum + count, 0);
    if (best === null || over < best.over - epsilon || (Math.abs(over - best.over) <= epsilon && total < best.total)) {
      best = { counts: [...counts], over, total };
    }
  };

  // Every count of each size in turn, the last size topping up whatever is still short.
  const search = (index: number, covered: number) => {
    const { amount } = usable[index]!;
    const short = Math.max(0, wanted - covered);
    const most = Math.ceil(short / amount - 1e-9);
    if (index === usable.length - 1) {
      counts[index] = most;
      consider(covered + most * amount);
      counts[index] = 0;
      return;
    }
    for (let count = most; count >= 0; count -= 1) {
      counts[index] = count;
      search(index + 1, covered + count * amount);
    }
    counts[index] = 0;
  };
  search(0, 0);

  const chosen = best as { counts: number[]; over: number } | null;
  if (chosen === null) return null;
  const packs = usable.flatMap((entry, i) => (chosen.counts[i]! > 0 ? [{ ...entry.size, count: chosen.counts[i]! }] : []));
  return { packs, over: Math.max(0, chosen.over) };
}

/** A size counted rather than measured: one of the definition ("each") or one of a unit said by name, a can or a bunch. */
function counted(pack: PackSize): boolean {
  return pack.quantity === 1 && (pack.unit === null || !pack.unit.useAbbreviation);
}

/** More than one of a size's name: "heads", "bunches", "boxes". Pure. */
function plural(name: string): string {
  return /(s|x|ch|sh)$/.test(name) ? `${name}es` : `${name}s`;
}

/**
 * The packs as the row says them: "2 × 250 g", "600 ml + 300 ml", "250 g" for
 * one. A size with a name is counted by it, "3 heads", and so is a counted
 * one, "2 cans" or "1". Pure.
 */
export function packsLabel(plan: PackPlan): string {
  return plan.packs
    .map((pack) => {
      if (pack.name) return `${pack.count} ${pack.count === 1 ? pack.name : plural(pack.name)}`;
      if (counted(pack)) return pack.unit === null ? String(pack.count) : formatAmount(pack.count, pack.unit);
      const size = formatAmount(pack.quantity, pack.unit);
      return pack.count === 1 ? size : `${pack.count} × ${size}`;
    })
    .join(" + ");
}

/** Every definition's sizes with their units resolved, by definition id: what the list reads per line. A size in an unknown unit is dropped. Pure. */
export function sizesByDefinition(packs: readonly DefinitionPack[], units: readonly Unit[]): Map<string, PackSize[]> {
  const unitsById = new Map(units.map((u) => [u.id, u]));
  const byDefinition = new Map<string, PackSize[]>();
  for (const pack of packs) {
    const unit = pack.unitId === null ? null : (unitsById.get(pack.unitId) ?? undefined);
    if (unit === undefined) continue;
    byDefinition.set(pack.definitionId, [...(byDefinition.get(pack.definitionId) ?? []), { quantity: pack.quantity, unit, name: pack.name }]);
  }
  return byDefinition;
}
