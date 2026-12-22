import { Button } from "@sixthshift/design-system/button";
import { useState } from "react";
import { byAisle, byDay, byMeal, entryAmount, entryName, type ShoppingEntry, type ShoppingState } from "../shopping";
import { ListCard } from "./ListCard";
import type { RowActions, Sizes } from "./rowActions";
import { ShoppingRow } from "./ShoppingRow";
import type { Slice } from "./SliceTabs";
import { dayTitle, mealLine } from "./sliceNames";

/**
 * What is to buy, in cards, by aisle, by dinner or by day. Every slice is the
 * same entries, so a tick in one is a tick in all. A phone opens the next
 * dinner and folds the rest; a desktop has the width to show them all.
 */
export function SliceCards({
  slice,
  state,
  sizes,
  today,
  onTakeOff,
  offline,
  ...row
}: RowActions & {
  slice: Slice;
  state: ShoppingState;
  sizes: Sizes;
  /** The device's day, YYYY-MM-DD. */
  today: string;
  /** Take a dinner off the list. */
  onTakeOff: (keys: readonly string[]) => void;
  offline: boolean;
}) {
  const phone = row.big === true;
  const { meals, others } = byMeal(state, row.units);
  // The next dinner starts open. What the household opens or folds after that is theirs.
  const [folded, setFolded] = useState<Readonly<Record<string, boolean>>>({});
  const next = (meals.find((meal) => meal.date === null || meal.date >= today) ?? meals[0])?.key;

  const amountOf = (entry: ShoppingEntry) => entryAmount(entry, sizes.get(entry.key) ?? [], row.units);
  const card = (key: string, title: string, entries: readonly ShoppingEntry[]) => (
    <ListCard key={key} title={title} line={`${entries.length} to buy`} sticky={phone}>
      <ul>
        {entries.map((entry) => (
          <ShoppingRow key={entry.key} entry={entry} amount={amountOf(entry)} {...row} />
        ))}
      </ul>
    </ListCard>
  );

  if (slice === "aisle") return byAisle(state.buy).map((aisle) => card(aisle.key, aisle.name ?? "Other", aisle.entries));
  if (slice === "day") return byDay(state.buy, today).map((day) => card(day.key, dayTitle(day.key, today), day.entries));

  return (
    <>
      {meals.map((meal) => {
        const open = !phone || !(folded[meal.key] ?? meal.key !== next);
        return (
          <ListCard
            key={meal.key}
            title={meal.name}
            line={mealLine(meal.date, meal.entries.length, today)}
            open={open}
            onToggle={phone ? () => setFolded((current) => ({ ...current, [meal.key]: open })) : undefined}
            testId="shopping-meal"
          >
            <ul>
              {meal.entries.map(({ entry, amount }) => (
                <ShoppingRow key={entry.key} entry={entry} amount={amount} inAll={amountOf(entry)} {...row} />
              ))}
            </ul>
            <div className="flex flex-col items-start gap-2 py-2 text-fg-subtle text-sm">
              {meal.cupboard.length > 0 && <p>Check the cupboard for {meal.cupboard.map((entry) => entryName(entry).toLowerCase()).join(", ")}.</p>}
              <Button type="button" inline intent="neutral" className="text-sm" disabled={row.busy || offline} onClick={() => onTakeOff([meal.key])}>
                Take this meal off the list
              </Button>
            </div>
          </ListCard>
        );
      })}
      {others.length > 0 && card("others", "Not for a meal", others)}
    </>
  );
}
