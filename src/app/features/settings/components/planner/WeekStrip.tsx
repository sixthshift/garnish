import { cn } from "@sixthshift/design-system/utils";
import type { DayTemplate } from "../../../../../domain/plan/planner";
import { dayChip, WEEKDAY_NAMES } from "./labels";

/**
 * The household's week at a glance (decisions.md row 265): a tile a day, each
 * saying what kind of night it is and what it asks ("Weeknight · Under 45
 * min", "Fish or seafood", "Night off · Leftovers"). Pressing one opens the
 * day to edit. Seven across on a desktop; on a phone, four then three, so
 * each tile keeps room for its words.
 */
export function WeekStrip({ days, busy = false, onEdit }: { days: readonly DayTemplate[]; busy?: boolean; onEdit: (index: number) => void }) {
  return (
    <ol className="grid grid-cols-4 gap-2 desktop:grid-cols-7" aria-label="Your week">
      {days.map((day, i) => {
        const { kind, details } = dayChip(day);
        const name = WEEKDAY_NAMES[i]!;
        return (
          <li key={name} className="flex">
            <button
              type="button"
              disabled={busy}
              aria-label={`Edit ${name}: ${[kind, ...details].join(", ")}`}
              onClick={() => onEdit(i)}
              className={cn(
                "flex min-h-24 w-full cursor-pointer flex-col items-start gap-1 rounded-lg border p-2.5 text-left transition-colors",
                "hover:bg-bg-normal-hovered focus-visible:outline-2 focus-visible:outline-border-brand disabled:cursor-default disabled:opacity-60",
                day.plan ? "border-border-normal bg-bg-normal" : "border-dashed border-border-subtle bg-transparent"
              )}
            >
              <span className="text-xs font-semibold tracking-wide text-fg-subtle uppercase">{name.slice(0, 3)}</span>
              <span className={cn("text-sm font-medium", !day.plan && "text-fg-subtle")}>{kind}</span>
              {details.map((detail) => (
                <span key={detail} className="text-xs leading-snug text-fg-subtle">
                  {detail}
                </span>
              ))}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
