import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { Toggle } from "@sixthshift/design-system/toggle";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import type { RecipeSummary } from "../../../recipes/recipe";
import { dayParts } from "../../plan";
import type { NightOff } from "../../planner";
import { brokenLine, type ReasonView, reasonLine } from "./fill";

/**
 * The week the rules planned (decisions.md row 264): every open night in date
 * order with the recipe on it and why, Swap for its next best with the others
 * held, Night off to leave it empty; the template's own nights off as they
 * will be written. A night that breaks a rule says which, under it.
 */
export function WeekStep({
  dates,
  chosen,
  reasons,
  nightsOff,
  byId,
  busy = false,
  onSwap,
  onNightOff,
}: {
  dates: readonly string[];
  chosen: readonly (string | null)[];
  /** Each date's reasons, for the recipe on it now. */
  reasons: Readonly<Record<string, readonly ReasonView[]>>;
  nightsOff: readonly NightOff[];
  byId: ReadonlyMap<string, RecipeSummary>;
  busy?: boolean;
  onSwap: (index: number) => void;
  onNightOff: (index: number, off: boolean) => void;
}) {
  const rows: { date: string; index: number; off?: NightOff }[] = [
    ...dates.map((date, index) => ({ date, index })),
    ...nightsOff.map((off) => ({ date: off.date, index: -1, off })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <Card variant="elevated" className="p-0" aria-busy={busy}>
      <ul className="divide-y divide-border-subtle" aria-live="polite">
        {rows.map((row) => {
          const { weekday, day } = dayParts(row.date);
          if (row.off) {
            return (
              <li key={row.date} className="flex items-center gap-3 px-4 py-3">
                <span className="w-16 shrink-0">
                  <span className="block text-sm font-semibold">{weekday}</span>
                  <span className="block text-xs text-fg-subtle">{day}</span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-medium">{row.off.text || "Night off"}</span>
                  <span className="text-sm text-fg-subtle">A night off in your week</span>
                </span>
              </li>
            );
          }
          const id = chosen[row.index] ?? null;
          const recipe = id === null ? undefined : byId.get(id);
          const off = recipe === undefined;
          const why = reasons[row.date] ?? [];
          const broken = off ? null : brokenLine(why);
          return (
            <li key={row.date} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
              <span className="w-16 shrink-0">
                <span className="block text-sm font-semibold">{weekday}</span>
                <span className="block text-xs text-fg-subtle">{day}</span>
              </span>
              <span className="flex min-w-0 flex-[1_1_10rem] flex-col">
                {recipe ? (
                  <Link to="/recipes/$slug" params={{ slug: recipe.slug }} className="font-medium hover:underline">
                    {recipe.name}
                  </Link>
                ) : (
                  <span className={cn("font-medium text-fg-subtle")}>Night off</span>
                )}
                {!off && reasonLine(why) !== "" && <span className="text-sm text-fg-subtle">{reasonLine(why)}</span>}
                {broken && <span className="text-sm text-fg-warning">{`Gave way: ${broken}`}</span>}
              </span>
              <span className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  intent="neutral"
                  size="sm"
                  aria-label={`Swap ${weekday}`}
                  disabled={busy || off}
                  onClick={() => onSwap(row.index)}
                >
                  Swap
                </Button>
                <Toggle
                  variant="outline"
                  size="sm"
                  aria-label={`${weekday} night off`}
                  pressed={off}
                  disabled={busy}
                  onPressedChange={(pressed) => onNightOff(row.index, pressed)}
                >
                  Night off
                </Toggle>
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** What the step says when there is nothing to plan, or nothing to plan it from. */
export function WeekStepEmpty({ reason }: { reason: "full" | "library" }) {
  if (reason === "full") return <Muted as="p">Every night already has something on it.</Muted>;
  return (
    <Muted as="p">
      No recipe can be a dinner yet: a main, a soup or a salad.{" "}
      <Link to="/recipes/new" className="font-medium text-fg-brand underline underline-offset-2">
        Add one
      </Link>
      .
    </Muted>
  );
}
