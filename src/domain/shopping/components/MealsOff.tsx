import { Button } from "@sixthshift/design-system/button";
import { dayLabel } from "../../plan/plan";
import type { ShoppingAdditionInput } from "../shopping";

/** A dinner taken off the list on this visit, with what puts it back. */
export type TakenOffMeal = { key: string; name: string; date: string | null; additions: ShoppingAdditionInput[] };

/** The offer to clear dinners whose day has gone. An offer rather than a rule: a dinner past may only have moved. */
export function PastMeals({ count, total, onTakeOff, disabled }: { count: number; total: number; onTakeOff: () => void; disabled: boolean }) {
  if (count === 0) return null;
  return (
    <div
      className="flex items-center justify-between gap-3 rounded-xl border border-border-normal px-4 py-2 text-fg-normal text-sm"
      data-testid="shopping-past"
    >
      <p>
        {count === total
          ? count === 1
            ? "This meal has passed"
            : `All ${count} meals have passed`
          : `${count} of these ${total} meals ${count === 1 ? "has" : "have"} passed`}
      </p>
      <Button type="button" variant="outline" intent="neutral" size="sm" className="shrink-0" disabled={disabled} onClick={onTakeOff}>
        {count === 1 ? "Take it off" : "Take them off"}
      </Button>
    </div>
  );
}

/** The dinners taken off since the page was opened, each a press from coming back. */
export function TakenOff({ meals, onPutBack, disabled }: { meals: readonly TakenOffMeal[]; onPutBack: (key: string) => void; disabled: boolean }) {
  if (meals.length === 0) return null;
  return (
    <section aria-label="Taken off the list" className="break-inside-avoid px-4 py-3 text-sm" data-testid="shopping-taken-off">
      <h2 className="text-fg-subtle">Taken off. Press one to put it back.</h2>
      <ul>
        {meals.map((meal) => (
          <li key={meal.key} className="border-border-subtle border-b last:border-b-0">
            <button
              type="button"
              disabled={disabled}
              className="w-full cursor-pointer py-2 text-left text-fg-subtle hover:text-fg-normal disabled:cursor-default"
              onClick={() => onPutBack(meal.key)}
            >
              {meal.date === null ? meal.name : `${dayLabel(meal.date)}, ${meal.name}`}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
