import { Button } from "@sixthshift/design-system/button";
import { cn } from "@sixthshift/design-system/utils";
import { useState } from "react";
import { DefinitionThumb } from "../../../components/DefinitionThumb";
import { Chevron } from "../../../components/ui/icons";
import { entryName, lastBoughtNote, type ShoppingEntry, type ShoppingState } from "../shopping";
import { ListCard } from "./ListCard";
import type { RowActions } from "./rowActions";

/**
 * The definitions that are probably in the house, for a look before the shop: each
 * with "I'm out", which makes it a line to buy, and one button to say the rest
 * are there, which starts their check-ins again. What the list left out
 * without asking is one line at the foot, to open. Draws nothing with neither.
 */
export function CupboardCard({
  state,
  onTick,
  onHave,
  busy,
  offline,
  big = false,
  now,
}: Pick<RowActions, "onTick" | "busy" | "big" | "now"> & {
  state: Pick<ShoppingState, "cupboard" | "assumed">;
  /** They are in the house as of now. */
  onHave: (ids: readonly string[]) => void;
  offline: boolean;
}) {
  const { cupboard, assumed } = state;
  const [showAssumed, setShowAssumed] = useState(false);
  // Once one has been called out the button speaks for what is left.
  const [calledOut, setCalledOut] = useState(false);
  if (cupboard.length === 0 && assumed.length === 0) return null;

  const rows = (entries: readonly ShoppingEntry[]) => (
    <ul>
      {entries.map((entry) => {
        const name = entryName(entry);
        const note = lastBoughtNote(entry.items[0]!, now);
        return (
          <li
            key={entry.key}
            className={cn("flex items-center gap-3 border-border-subtle border-b last:border-b-0", big ? "min-h-12 text-[1.0625rem]" : "min-h-9.5")}
          >
            <DefinitionThumb image={entry.definition?.image} className={big ? "size-10" : "size-8"} />
            <span className="flex min-w-0 flex-1 flex-col py-1 leading-snug">
              {name}
              {note !== null && <span className="text-fg-subtle text-sm">{note}</span>}
            </span>
            <Button
              type="button"
              inline
              intent="brand"
              className="text-sm"
              disabled={busy}
              aria-label={`I'm out of ${name.toLowerCase()}`}
              onClick={() => {
                setCalledOut(true);
                onTick(
                  entry.items.map((item) => item.id),
                  false
                );
              }}
            >
              I'm out
            </Button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <ListCard title="Check the cupboard" line={cupboard.length === 0 ? "All checked" : `${cupboard.length} you probably have`} testId="shopping-cupboard">
      {cupboard.length > 0 && (
        <>
          {rows(cupboard)}
          <Button
            type="button"
            variant="solid"
            intent="brand"
            className="my-2 w-full"
            disabled={busy || offline}
            onClick={() => onHave(cupboard.flatMap((entry) => entry.items.map((item) => item.id)))}
          >
            {cupboard.length === 1 ? "I have it" : calledOut ? "I have the rest" : "I have all of these"}
          </Button>
        </>
      )}
      {assumed.length > 0 && (
        <>
          <button
            type="button"
            aria-expanded={showAssumed}
            className="flex w-full cursor-pointer items-center gap-3 py-2.5 text-left text-fg-subtle text-sm hover:text-fg-normal"
            onClick={() => setShowAssumed((is) => !is)}
          >
            <span className="flex-1">{assumed.length === 1 ? "1 left off, because you have it" : `${assumed.length} left off, because you have them`}</span>
            <span className="flex size-3.5 shrink-0 [&_svg]:size-full">
              <Chevron direction={showAssumed ? "up" : "down"} />
            </span>
          </button>
          {showAssumed && rows(assumed)}
        </>
      )}
    </ListCard>
  );
}
