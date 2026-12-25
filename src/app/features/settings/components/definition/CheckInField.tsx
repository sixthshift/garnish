import { Button } from "@sixthshift/design-system/button";
import { Muted } from "@sixthshift/design-system/muted";
import { cn } from "@sixthshift/design-system/utils";
import { assumedAt, CHECK_IN_LABELS, CHECK_INS, type CheckedIn, type CheckIn, nextCheckIn } from "../../../../../domain/recipes/reference";
import { formatDayMonth } from "../../../../../lib/dates";

/** The chip for "no check-in". */
const NONE = "none";

const OPTIONS = [{ value: NONE, label: "No check-in" }, ...CHECK_INS.map((value) => ({ value, label: CHECK_IN_LABELS[value] }))];

/**
 * A definition's check-in in a few words, for its row in the phone's definitions list: "check-in
 * 6 months · next 14 June", with the status the grid's column has (`checkInStatus`), "always in the house" for never. Empty
 * for a definition with no check-in, which the list shows every time. Pure.
 */
export function checkInSummary(definition: CheckedIn, now: Date): string {
  if (definition.checkIn === null) return "";
  if (definition.checkIn === "never") return "always in the house";
  const length = `check-in ${CHECK_IN_LABELS[definition.checkIn].toLowerCase()}`;
  // Before the definition has been got there is no date to say, and the row is short of room.
  return nextCheckIn(definition) === null ? length : `${length} · ${checkInStatus(definition, now)}`;
}

/**
 * Where a definition's check-in stands, for the grid's column, which says the length
 * beside it: "next 14 June", "due", or "not started" before the definition has been
 * got. Empty with no check-in, and for never, which has nothing to wait for. Pure.
 */
export function checkInStatus(definition: CheckedIn, now: Date): string {
  if (definition.checkIn === null || definition.checkIn === "never") return "";
  const next = nextCheckIn(definition);
  if (next === null) return "not started";
  return assumedAt(definition, now) ? `next ${formatDayMonth(next.toISOString())}` : "due";
}

/** What the length chosen means for the shopping list, said under the chips. Pure. */
function explained(definition: CheckedIn, now: Date): string {
  if (definition.checkIn === null) return "On the shopping list whenever a recipe needs it.";
  if (definition.checkIn === "never") return "Always assumed to be in the house: never on the list to buy.";
  const next = nextCheckIn(definition);
  if (next === null) return "Starts when it is next ticked off the shopping list.";
  return assumedAt(definition, now)
    ? `Left off the shopping list until ${formatDayMonth(next.toISOString())}.`
    : "Due: back on the shopping list the next time a recipe needs it.";
}

/**
 * How long the shopping list goes on assuming a definition is in the house after it
 * was last got: the one place the household sets it. "I have this now" starts
 * the clock without a shopping trip, for a cupboard that was full before
 * Garnish knew any dates.
 */
export function CheckInField({
  definition,
  onChange,
  onGot,
  disabled = false,
  now = new Date(),
}: {
  definition: CheckedIn;
  onChange: (checkIn: CheckIn | null) => void;
  /** The definition is in the house as of now. */
  onGot: () => void;
  disabled?: boolean;
  /** The moment the field is drawn at; a test passes its own. */
  now?: Date;
}) {
  const timed = definition.checkIn !== null && definition.checkIn !== "never";
  return (
    <div className="flex flex-col gap-2" data-testid="definition-check-in">
      {/* Chips that save on a tap, as the phone's aisle is chosen: six choices are quicker seen than opened. */}
      <fieldset className="m-0 flex min-w-0 flex-wrap gap-1.5 border-0 p-0" aria-label="Check in after">
        {OPTIONS.map((option) => {
          const on = option.value === (definition.checkIn ?? NONE);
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
      <Muted as="p" className="text-sm" data-testid="definition-check-in-status">
        {explained(definition, now)}
      </Muted>
      {timed && (
        <Button type="button" variant="outline" intent="neutral" size="sm" className="self-start" disabled={disabled} onClick={onGot}>
          I have this now
        </Button>
      )}
    </div>
  );
}
