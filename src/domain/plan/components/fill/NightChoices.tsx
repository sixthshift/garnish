import { Button } from "@sixthshift/design-system/button";
import { Muted } from "@sixthshift/design-system/muted";
import { cn } from "@sixthshift/design-system/utils";
import { useState } from "react";
import { dayParts } from "../../plan";
import type { NightChoice } from "../../planner";
import { pointsText } from "./fill";

/** How many choices show before Show all. */
const FIRST = 5;

/**
 * Every recipe for one night, the others held, in the order the planner ranks
 * them (decisions.md row 264): the rules first, then the due points, then the
 * rest, so the list shows Due beside the Total to make its order plain. The
 * recipe there now is marked; one on another night or that would break a rule
 * says so. Pressing one puts it on the night.
 */
export function NightChoices({
  choices,
  name,
  busy = false,
  onPick,
}: {
  /** Null while they load. */
  choices: readonly NightChoice[] | null;
  name: (recipeId: string) => string;
  busy?: boolean;
  onPick: (recipeId: string) => void;
}) {
  const [all, setAll] = useState(false);
  if (choices === null) return <Muted as="p">Weighing the others…</Muted>;
  if (choices.length <= 1) return null;
  const at = choices.findIndex((choice) => choice.current);
  // The first few, and the one there now wherever it ranks, so it is always there to compare.
  const shown = all ? choices : choices.filter((_, i) => i < FIRST || i === at);
  return (
    <section aria-labelledby="also-considered" className="flex flex-col gap-2">
      <h3 id="also-considered" className="text-sm font-semibold">
        How they stack up
      </h3>
      <table className="w-full text-sm">
        <caption className="sr-only">Every recipe for this night, best first, with its due points and total</caption>
        <thead>
          <tr className="text-xs text-fg-subtle">
            <th scope="col" className="pb-1 text-left font-normal">
              <span className="sr-only">Recipe</span>
            </th>
            <th scope="col" className="pb-1 pl-3 text-right font-normal">
              Due
            </th>
            <th scope="col" className="pb-1 pl-3 text-right font-normal">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {shown.map((choice) => {
            const why = choice.current
              ? "On the plan"
              : choice.elsewhere
                ? `On ${dayParts(choice.elsewhere).weekday}`
                : choice.breaks.length > 0
                  ? choice.breaks.join(" · ")
                  : null;
            const pickable = !choice.current && choice.elsewhere === null;
            return (
              <tr key={choice.recipeId} className={cn("border-t border-border-subtle align-top", choice.current && "bg-bg-subtle")}>
                <th scope="row" className="py-1.5 text-left font-normal">
                  {pickable ? (
                    <button
                      type="button"
                      disabled={busy}
                      className="text-left font-medium hover:underline disabled:opacity-50"
                      aria-label={`Put ${name(choice.recipeId)} on this night`}
                      onClick={() => onPick(choice.recipeId)}
                    >
                      {name(choice.recipeId)}
                    </button>
                  ) : (
                    <span className="font-medium">{name(choice.recipeId)}</span>
                  )}
                  {why && <span className={cn("block", choice.breaks.length > 0 && !choice.current ? "text-fg-warning" : "text-fg-subtle")}>{why}</span>}
                </th>
                <td className="py-1.5 pl-3 text-right tabular-nums">{pointsText(choice.due, false)}</td>
                <td className="py-1.5 pl-3 text-right tabular-nums">{pointsText(choice.total, false)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {choices.length > shown.length && (
        <div>
          <Button type="button" variant="ghost" intent="neutral" size="sm" onClick={() => setAll(true)}>
            {`Show all ${choices.length}`}
          </Button>
        </div>
      )}
    </section>
  );
}
