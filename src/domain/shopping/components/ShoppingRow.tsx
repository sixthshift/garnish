import { Button } from "@sixthshift/design-system/button";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { cn } from "@sixthshift/design-system/utils";
import { useId, useState } from "react";
import { DefinitionThumb } from "../../../components/DefinitionThumb";
import { RecipeLink } from "../../../components/recipe/RecipeLink";
import { Chevron } from "../../../components/ui/icons";
import { SwipeRow } from "../../../components/ui/SwipeRow";
import { definitionImageUrl } from "../../../lib/images";
import { dayLabel } from "../../plan/plan";
import { entryLabel, entryMeals, entryName, lastBoughtNote, type ShoppingEntry } from "../shopping";
import type { RowActions } from "./rowActions";

/**
 * One thing to pick up: a box, its name and how much, on one line. The name
 * ticks it as the box does, and on a phone so does a swipe right; the amount
 * opens what is behind it: what the definition looks like, the dishes that asked and how much each wants, and
 * the way to take it off the list. In a dinner's card the amount is that
 * dinner's own share, and what is behind it says what to buy in all.
 */
export function ShoppingRow({
  entry,
  amount,
  inAll,
  units,
  onTick,
  onRemove,
  busy,
  big = false,
  now,
}: RowActions & {
  entry: ShoppingEntry;
  /** What the row says at its end: "3 heads", or a dinner's share, "4 cloves". */
  amount: string;
  /** In a dinner's card: what to buy for every dish together. */
  inAll?: string;
}) {
  const [open, setOpen] = useState(false);
  const detail = useId();
  const ids = entry.items.map((item) => item.id);
  const name = entryName(entry);
  const meals = entryMeals(entry, units);
  const lastBought = lastBoughtNote(entry.items[0]!, now);
  const picture = definitionImageUrl(entry.definition?.image);

  const row = (
    <div className={cn("flex items-stretch bg-bg-normal", big ? "min-h-12" : "min-h-10")}>
      <div className={cn("flex min-w-0 flex-1 items-center", big ? "gap-3.5" : "gap-2.5")}>
        <Checkbox
          checked={false}
          disabled={busy}
          className={cn(big && "size-6 rounded-md [&_svg]:size-4")}
          aria-label={entryLabel(entry, units)}
          onCheckedChange={() => onTick(ids, true)}
        />
        {/* The name is the tick's bigger target; the box carries the label, so this stays out of the tab order. */}
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          disabled={busy}
          className={cn("flex min-w-0 flex-1 cursor-pointer items-center self-stretch py-1 text-left leading-snug", big ? "gap-3 text-[1.0625rem]" : "gap-2.5")}
          onClick={() => onTick(ids, true)}
        >
          <DefinitionThumb image={entry.definition?.image} className={big ? "size-10" : "size-8"} />
          <span className="min-w-0 flex-1">{name}</span>
        </button>
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detail}
        aria-label={amount === "" ? `More about ${name}` : `${amount}, more about ${name}`}
        className={cn(
          "flex shrink-0 cursor-pointer items-center gap-1.5 pl-3 text-fg-subtle tabular-nums hover:text-fg-normal",
          big ? "text-[0.9375rem]" : "text-sm"
        )}
        onClick={() => setOpen((is) => !is)}
      >
        <span data-testid="shopping-amount">{amount}</span>
        <span className="flex size-3.5 shrink-0 opacity-60 [&_svg]:size-full">
          <Chevron direction={open ? "up" : "down"} />
        </span>
      </button>
    </div>
  );

  return (
    <li className="border-border-subtle border-b last:border-b-0" data-testid="shopping-row">
      {big ? <SwipeRow right={{ label: "In the trolley", tone: "go", onSwipe: () => onTick(ids, true) }}>{row}</SwipeRow> : row}
      {open && (
        <div id={detail} className={cn("flex flex-col gap-2 pb-3 text-sm", big ? "pl-9.5" : "pl-7")} data-testid="shopping-detail">
          {picture !== null && (
            // What to look for on the shelf. White behind it in dark too: the pictures are cut out on white.
            <img
              src={picture}
              alt={entry.definition?.name ?? ""}
              className="size-36 rounded-xl border border-border-subtle bg-white object-cover"
              data-testid="shopping-picture"
            />
          )}
          {meals.length > 0 && (
            <ul className="flex flex-col gap-1">
              {meals.map((meal) => (
                <li key={meal.key} className="flex items-baseline gap-2.5">
                  <span className="min-w-0 flex-1">
                    {meal.slug === null ? (
                      meal.name
                    ) : (
                      <RecipeLink slug={meal.slug} className="underline-offset-2 hover:underline">
                        {meal.name}
                      </RecipeLink>
                    )}
                    {meal.date !== null && <span className="text-fg-subtle"> {dayLabel(meal.date)}</span>}
                  </span>
                  <span className="shrink-0 text-fg-subtle tabular-nums">{meal.amount}</span>
                </li>
              ))}
            </ul>
          )}
          {inAll !== undefined && meals.length > 1 && (
            <p className="text-fg-subtle">
              {inAll === "" ? "Ticking it here ticks it for every meal." : `Buy ${inAll} in all. Ticking it here ticks it for every meal.`}
            </p>
          )}
          {lastBought !== null && (
            <p className="text-fg-subtle" data-testid="shopping-last-bought">
              {lastBought.charAt(0).toUpperCase() + lastBought.slice(1)}.
            </p>
          )}
          <Button type="button" inline intent="neutral" className="self-start text-sm" disabled={busy} onClick={() => onRemove(ids)}>
            Remove from the list
          </Button>
        </div>
      )}
    </li>
  );
}
