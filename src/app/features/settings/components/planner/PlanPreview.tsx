import { Muted } from "@sixthshift/design-system/muted";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { type PlanTheWeek, planTheWeek } from "../../../../../api/rpc/planner";
import { addDays, dayParts, todayIso, weekMonday } from "../../../../../domain/plan/plan";
import type { RecipeSummary } from "../../../../../domain/recipes/recipe";

/** Points as the preview writes them: at most two places, no trailing zeros. Pure. */
function pointsText(points: number): string {
  return String(Math.round(points * 100) / 100);
}

/** One day of the preview: the dinner the rules would plan, a night off, or a day already on the plan. */
export type PreviewDay = { date: string; dish: string | null; note: string | null; points: number | null; gaveWay: string | null };

/** The seven days of a planned week as the preview lists them. Pure. */
export function previewDays(monday: string, planned: PlanTheWeek, name: (id: string) => string): PreviewDay[] {
  const best = planned.weeks[0];
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    const night = best?.nights.find((n) => n.date === date);
    if (night) {
      const points = night.reasons.reduce((sum, reason) => sum + (reason.points ?? 0), 0);
      const broken = night.reasons.filter((reason) => reason.broken).map((reason) => reason.text);
      return { date, dish: name(night.recipeId), note: null, points, gaveWay: broken.length > 0 ? broken.join(" · ") : null };
    }
    const off = planned.nightsOff.find((n) => n.date === date);
    if (off) return { date, dish: null, note: off.text || "Night off", points: null, gaveWay: null };
    if (planned.dates.includes(date)) return { date, dish: null, note: "Nothing fits", points: null, gaveWay: null };
    return { date, dish: null, note: "Already on the plan", points: null, gaveWay: null };
  });
}

/**
 * Next week as the rules plan it now (decisions.md row 264), planned again
 * whenever a setting changes (`version`), so the household sees what a change
 * does before it plans. Nothing is written; "Plan this week" opens Plan the
 * week on it.
 */
export function PlanPreview({ version, recipes }: { version: string; recipes: readonly RecipeSummary[] }) {
  const [today] = useState(() => todayIso());
  const monday = weekMonday(addDays(today, 7), today);
  const [planned, setPlanned] = useState<PlanTheWeek | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `version` stands for the rules, which the server reads itself
  useEffect(() => {
    let live = true;
    setLoading(true);
    planTheWeek({ data: { monday, today } })
      .then((next) => {
        if (!live) return;
        setPlanned(next);
        setFailed(false);
      })
      .catch(() => live && setFailed(true))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [version, monday, today]);

  const byId = new Map(recipes.map((recipe) => [recipe.id, recipe.name]));
  const days = planned ? previewDays(monday, planned, (id) => byId.get(id) ?? "A recipe") : [];
  const total = days.reduce((sum, day) => sum + (day.points ?? 0), 0);
  const weekBroken = (planned?.weeks[0]?.broken ?? []).filter((b) => b.date === null).map((b) => b.reason);

  return (
    <div className="flex flex-col gap-3" aria-busy={loading}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold">Next week, as planned now</h3>
        <span role="status" className="text-xs text-fg-subtle">
          {loading ? "Planning…" : ""}
        </span>
      </div>
      {failed && planned === null ? (
        <Muted as="p" className="text-sm">
          Couldn't plan the week just now.
        </Muted>
      ) : planned === null ? (
        <Muted as="p" className="text-sm">
          Planning…
        </Muted>
      ) : (
        <>
          <ol className={cn("flex flex-col divide-y divide-border-subtle text-sm transition-opacity", loading && "opacity-60")}>
            {days.map((day) => {
              const { weekday } = dayParts(day.date);
              return (
                <li key={day.date} className="flex items-start gap-3 py-2">
                  <span className="w-9 shrink-0 font-semibold">{weekday}</span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className={cn(day.dish === null && "text-fg-subtle")}>{day.dish ?? day.note}</span>
                    {day.gaveWay && <span className="text-xs text-fg-warning">{`Gave way: ${day.gaveWay}`}</span>}
                  </span>
                  {day.points !== null && <span className="shrink-0 tabular-nums text-fg-subtle">{pointsText(day.points)}</span>}
                </li>
              );
            })}
          </ol>
          {weekBroken.map((reason) => (
            <p key={reason} className="text-xs text-fg-warning">{`Gave way: ${reason}`}</p>
          ))}
          <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-2 text-sm">
            <span className="font-semibold">Total</span>
            <span className="font-semibold tabular-nums">{pointsText(total)}</span>
          </div>
          <Link to="/plan/fill" search={{ week: monday }} className="text-sm font-medium text-fg-brand underline underline-offset-2">
            Plan this week
          </Link>
        </>
      )}
    </div>
  );
}
