import { Button } from "@sixthshift/design-system/button";
import { Muted } from "@sixthshift/design-system/muted";
import { cn } from "@sixthshift/design-system/utils";
import { assumedAt, CHECK_IN_LABELS, CHECK_INS, type CheckedIn, type CheckIn, nextCheckIn } from "../../../../../domain/recipes/reference";
import { formatDayMonth } from "../../../../../lib/dates";

/** The chip for "no check-in". */
const NONE = "none";

const OPTIONS = [{ value: NONE, label: "No check-in" }, ...CHECK_INS.map((value) => ({ value, label: CHECK_IN_LABELS[value] }))];

/**
 * A food's check-in in a few words, for its row in the phone's foods list: "check in
 * after 6 months · next 14 June", "· due" once the date has passed, "· starts
 * when next bought" before it has one, "always in the house" for never. Empty
 * for a food with no check-in, which the list shows every time. Pure.
 */
export function checkInSummary(food: CheckedIn, now: Date): string {
  if (food.checkIn === null) return "";
  if (food.checkIn === "never") return "always in the house";
  const after = `check in after ${CHECK_IN_LABELS[food.checkIn].toLowerCase()}`;
  const next = nextCheckIn(food);
  if (next === null) return `${after} · starts when next bought`;
  return assumedAt(food, now) ? `${after} · next ${formatDayMonth(next.toISOString())}` : `${after} · due`;
}

/**
 * Where a food's check-in stands, for the grid's column, which says the length
 * beside it: "next 14 June", "due", or "not started" before the food has been
 * got. Empty with no check-in, and for never, which has nothing to wait for. Pure.
 */
export function checkInStatus(food: CheckedIn, now: Date): string {
  if (food.checkIn === null || food.checkIn === "never") return "";
  const next = nextCheckIn(food);
  if (next === null) return "not started";
  return assumedAt(food, now) ? `next ${formatDayMonth(next.toISOString())}` : "due";
}

/** What the length chosen means for the shopping list, said under the chips. Pure. */
function explained(food: CheckedIn, now: Date): string {
  if (food.checkIn === null) return "On the shopping list whenever a recipe needs it.";
  if (food.checkIn === "never") return "Always assumed to be in the house: never on the list to buy.";
  const next = nextCheckIn(food);
  if (next === null) return "Starts when it is next ticked off the shopping list.";
  return assumedAt(food, now)
    ? `Left off the shopping list until ${formatDayMonth(next.toISOString())}.`
    : "Due: back on the shopping list the next time a recipe needs it.";
}

/**
 * How long the shopping list goes on assuming a food is in the house after it
 * was last got: the one place the household sets it. "I have this now" starts
 * the clock without a shopping trip, for a cupboard that was full before
 * Garnish knew any dates.
 */
export function CheckInField({
  food,
  onChange,
  onGot,
  disabled = false,
  now = new Date(),
}: {
  food: CheckedIn;
  onChange: (checkIn: CheckIn | null) => void;
  /** The food is in the house as of now. */
  onGot: () => void;
  disabled?: boolean;
  /** The moment the field is drawn at; a test passes its own. */
  now?: Date;
}) {
  const timed = food.checkIn !== null && food.checkIn !== "never";
  return (
    <div className="flex flex-col gap-2" data-testid="food-check-in">
      {/* Chips that save on a tap, as the phone's aisle is chosen: six choices are quicker seen than opened. */}
      <fieldset className="m-0 flex min-w-0 flex-wrap gap-1.5 border-0 p-0" aria-label="Check in after">
        {OPTIONS.map((option) => {
          const on = option.value === (food.checkIn ?? NONE);
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={on}
              disabled={disabled}
              onClick={() => !on && onChange(option.value === NONE ? null : (option.value as CheckIn))}
              className={cn(
                "min-h-9 rounded-full border px-3 text-sm",
                on ? "border-transparent bg-bg-strong font-medium text-fg-on-strong" : "border-border-normal text-fg-normal hover:bg-bg-normal-hovered"
              )}
            >
              {option.label}
            </button>
          );
        })}
      </fieldset>
      <Muted as="p" className="text-sm" data-testid="food-check-in-status">
        {explained(food, now)}
      </Muted>
      {timed && (
        <Button type="button" variant="outline" intent="neutral" size="sm" className="self-start" disabled={disabled} onClick={onGot}>
          I have this now
        </Button>
      )}
    </div>
  );
}
