// An ingredient row as the house style has it: its amount in metric. The arithmetic is code's; that the row is so many
// ounces was settled when it was read. The record writes the same amounts when a restyle is applied, and keeps the author's.

import { metricAmount } from "../form";
import { DEFAULT_UNITS, type Unit } from "../reference";

type Measured = {
  quantity: number | null;
  quantityMax?: number | null;
  unit: Pick<Unit, "name" | "pluralName" | "abbreviation" | "useAbbreviation" | "fraction" | "portion"> | null;
};

/** The row with an amount in ounces, pounds or another imperial unit in metric; any other row as it is. For showing: the unit has no id. Pure. */
export function inHouseUnits<R extends Measured>(row: R): Omit<R, "quantity" | "quantityMax" | "unit"> & Measured {
  const metric = metricAmount(row.quantity, row.quantityMax ?? null, row.unit?.name ?? "");
  const unit = metric && DEFAULT_UNITS.find(({ name }) => name === metric.unit);
  if (!metric || !unit) return row;
  const shown = { pluralName: null, abbreviation: "", useAbbreviation: false, fraction: false, portion: false, ...unit };
  return { ...row, quantity: metric.quantity, quantityMax: metric.quantityMax, unit: shown };
}
