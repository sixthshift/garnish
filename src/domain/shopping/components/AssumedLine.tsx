import { Button } from "@sixthshift/design-system/button";
import { Fragment } from "react";
import type { ShoppingItem } from "../shopping";

/**
 * What the list left out: the foods a recipe asked for that are assumed to be
 * in the house, their check-in not having come round. One quiet line under the
 * list, each name a button that pulls its line back to buy, for the week the
 * jar turns out to be empty. Draws nothing when nothing was left out.
 */
export function AssumedLine({ items, onPullBack, busy }: { items: readonly ShoppingItem[]; onPullBack: (id: string) => void; busy: boolean }) {
  if (items.length === 0) return null;
  return (
    <p className="text-fg-subtle text-sm leading-relaxed" data-testid="shopping-assumed">
      Assumed in the house:{" "}
      {items.map((item, index) => {
        const name = item.food?.name ?? item.text;
        return (
          <Fragment key={item.id}>
            {index > 0 && ", "}
            <Button type="button" inline intent="neutral" disabled={busy} aria-label={`Buy ${name} after all`} onClick={() => onPullBack(item.id)}>
              {name}
            </Button>
          </Fragment>
        );
      })}
      . Tap one to put it on the list.
    </p>
  );
}
