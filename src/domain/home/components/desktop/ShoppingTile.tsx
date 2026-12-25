import { Button } from "@sixthshift/design-system/button";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { Muted } from "@sixthshift/design-system/muted";
import { cn } from "@sixthshift/design-system/utils";
import { Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { tickShoppingItem } from "../../../../api/rpc/shopping";
import { DefinitionThumb } from "../../../../components/DefinitionThumb";
import { ShoppingEmpty } from "../../../../components/shopping/ShoppingEmpty";
import type { DefinitionPack, Unit } from "../../../recipes/reference";
import { byAisle, entryAmount, entryLabel, entryName, type ShoppingItem, shoppingState, sizesByDefinition } from "../../../shopping/shopping";
import { listProgress } from "../../home";
import { ProgressRing } from "../ProgressRing";
import { Tile } from "./Tile";

/** How many lines the tile lists: what fits in four rows of the grid, the rest is the list's. */
const SHOWN = 8;

/**
 * The shopping list on a desktop's Home: a ring of how much is ticked, what is
 * left, and the next few lines in shop order (the list page's aisle order)
 * with boxes that tick them for real. A tick shows at once and the page
 * reloads behind it, so the ticked line gives way to the next; if it cannot
 * be saved the box goes back. Queuing a tick made offline is the list page's
 * job, where the shopping happens.
 */
export function ShoppingTile({
  items,
  packs = [],
  units = [],
}: {
  items: readonly ShoppingItem[] | null;
  packs?: readonly DefinitionPack[];
  units?: readonly Unit[];
}) {
  const router = useRouter();
  // Ticks made here that the loader has not caught up with yet.
  const [ticks, setTicks] = useState<Record<string, boolean>>({});

  if (items === null) {
    return (
      <Tile id="to-buy" title="Shopping" className="row-span-4">
        <Muted as="p">The list couldn't be read just now.</Muted>
        <OpenTheList />
      </Tile>
    );
  }

  // Nothing on it: the list's own empty state, with this week's plan a press away.
  if (items.length === 0) {
    return (
      <Tile id="to-buy" title="Shopping" className="row-span-4">
        <ShoppingEmpty compact className="my-auto" />
      </Tile>
    );
  }

  const shown = items.map((item) => (item.id in ticks ? { ...item, ticked: ticks[item.id] ?? item.ticked } : item));
  const { ticked, total } = listProgress(shown);
  const left = total - ticked;
  // To buy as the loader read them, so one ticked here stays put (struck) until the reload takes it away.
  const next = byAisle(shoppingState(items).buy)
    .flatMap((aisle) => aisle.entries)
    .slice(0, SHOWN);

  const sizes = sizesByDefinition(packs, units);

  const forget = (ids: readonly string[]) => setTicks((current) => Object.fromEntries(Object.entries(current).filter(([id]) => !ids.includes(id))));
  const tick = async (ids: readonly string[], value: boolean) => {
    setTicks((current) => ({ ...current, ...Object.fromEntries(ids.map((id) => [id, value])) }));
    // Saved, the reloaded list now says so; not saved, the box goes back. Either way the tile's own word is dropped.
    try {
      for (const id of ids) await tickShoppingItem({ data: { id, ticked: value } });
      await router.invalidate();
    } catch {
      // The box goes back, which says it.
    } finally {
      forget(ids);
    }
  };

  return (
    <Tile id="to-buy" className="row-span-4">
      <div className="flex items-center gap-4">
        <ProgressRing ticked={ticked} total={total} />
        <div className="flex min-w-0 flex-col">
          <h2 id="to-buy" className="font-display text-xl font-semibold text-fg-strong">
            {total === 0 ? "Nothing on the list" : left === 0 ? "All in the trolley" : `${left} to buy`}
          </h2>
          {total > 0 && <Muted as="p">{ticked} in the trolley</Muted>}
        </div>
      </div>
      <ul className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {next.map((entry) => {
          const label = entryLabel(entry, units);
          const ids = entry.items.map((item) => item.id);
          const isTicked = ids.every((id) => ticks[id] ?? false);
          return (
            <li key={entry.key} className="flex items-center gap-2.5 border-b border-border-subtle py-1.5 last:border-b-0">
              <Checkbox checked={isTicked} aria-label={label} onCheckedChange={(value) => void tick(ids, value)} />
              <DefinitionThumb image={entry.definition?.image} className="size-7" />
              <span className={cn("min-w-0 flex-1 truncate", isTicked && "text-fg-subtle line-through")}>{entryName(entry)}</span>
              <span className="shrink-0 text-fg-subtle text-sm tabular-nums">{entryAmount(entry, sizes.get(entry.key) ?? [], units)}</span>
            </li>
          );
        })}
      </ul>
      <OpenTheList />
    </Tile>
  );
}

function OpenTheList() {
  return (
    <Button asChild variant="outline" intent="neutral" size="sm" className="mt-auto self-start">
      <Link to="/shopping">Open the list</Link>
    </Button>
  );
}
