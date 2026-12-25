import { Checkbox } from "@sixthshift/design-system/checkbox";
import { cn } from "@sixthshift/design-system/utils";
import { DefinitionThumb } from "../../../components/DefinitionThumb";
import { entryAmount, entryLabel, entryName, type ShoppingEntry } from "../shopping";
import type { RowActions, Sizes } from "./rowActions";

/** How far along the shop is, on the brand's fill: the head of a desktop's trolley and the whole of a phone's bar. */
export function TrolleyProgress({ done, total }: { done: number; total: number }) {
  return (
    <span className="flex flex-col gap-2.5">
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-semibold">In the trolley</span>
        <span className="text-sm tabular-nums" data-testid="shopping-progress-label">
          {done} of {total}
        </span>
      </span>
      <span
        role="progressbar"
        aria-label="In the trolley"
        aria-valuemin={0}
        aria-valuenow={done}
        aria-valuemax={total}
        tabIndex={-1}
        className="block h-1.5 overflow-hidden rounded-full bg-current/25"
      >
        <span
          className="block h-full rounded-full bg-current transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: total === 0 ? 0 : `${(done / total) * 100}%` }}
        />
      </span>
    </span>
  );
}

/** What is in the trolley, the latest first: a ticked box, the name and the amount. A press on either takes it back out. */
export function TrolleyRows({
  entries,
  sizes,
  units,
  onTick,
  busy,
  big = false,
  latest = null,
}: Pick<RowActions, "units" | "onTick" | "busy" | "big"> & {
  entries: readonly ShoppingEntry[];
  sizes: Sizes;
  /** The entry just ticked, which arrives with a wash of colour so a slip is seen. */
  latest?: string | null;
}) {
  return (
    <ul data-testid="shopping-trolley-rows">
      {entries.map((entry) => {
        const out = () =>
          onTick(
            entry.items.map((item) => item.id),
            false
          );
        return (
          <li
            key={entry.key}
            className={cn(
              "flex items-center gap-3 border-border-subtle border-b transition-colors duration-700 last:border-b-0 motion-reduce:transition-none",
              big ? "min-h-12 text-[1.0625rem]" : "min-h-10",
              entry.key === latest && "starting:bg-bg-brand-subtle"
            )}
          >
            <Checkbox
              checked
              disabled={busy}
              className={cn(big && "size-6 rounded-md [&_svg]:size-4")}
              aria-label={entryLabel(entry, units)}
              onCheckedChange={out}
            />
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              disabled={busy}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 self-stretch text-left"
              onClick={out}
            >
              <DefinitionThumb image={entry.definition?.image} className={big ? "size-10" : "size-8"} />
              <span className="min-w-0 flex-1 leading-snug">{entryName(entry)}</span>
              <span className="shrink-0 text-fg-subtle text-sm tabular-nums">{entryAmount(entry, sizes.get(entry.key) ?? [], units)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
