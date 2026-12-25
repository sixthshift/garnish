// The measures a recipe gives in two systems, and whether two figures are one
// amount said twice: what the printer drops an imperial half by, and what the
// number lookup (`style/facts.ts`) lets one go by.

const SIZES: Record<string, { kind: "length" | "weight" | "volume"; size: number }> = {
  mm: { kind: "length", size: 1 },
  cm: { kind: "length", size: 10 },
  in: { kind: "length", size: 25.4 },
  g: { kind: "weight", size: 1 },
  kg: { kind: "weight", size: 1000 },
  oz: { kind: "weight", size: 28.35 },
  lb: { kind: "weight", size: 453.6 },
  ml: { kind: "volume", size: 1 },
  l: { kind: "volume", size: 1000 },
  fl: { kind: "volume", size: 29.57 },
};

/**
 * Whether a metric figure and an imperial one are the same amount: within 10°C
 * for a heat, and within a fifth for anything else, since a recipe rounds (an
 * ounce is written 25 g or 30 g, a pound 450 g or 500 g). Units are written
 * "c", "f", "mm", "cm", "in", "g", "kg", "oz", "lb", "ml", "l" and "fl" for fluid ounces. Pure.
 */
export function sameMeasure(metric: number, metricUnit: string, imperial: number, imperialUnit: string): boolean {
  if (metricUnit === "c" && imperialUnit === "f") return Math.abs(metric - ((imperial - 32) * 5) / 9) <= 10;
  const to = SIZES[metricUnit];
  const from = SIZES[imperialUnit];
  if (to === undefined || from === undefined || to.kind !== from.kind) return false;
  return Math.abs((metric * to.size) / (imperial * from.size) - 1) <= 0.2;
}
