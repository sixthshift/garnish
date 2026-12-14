import { Button } from "@sixthshift/design-system/button";
import { Sheet } from "../../../../../components/ui/Sheet";
import type { Breakdown } from "../fill";
import { NightBreakdown } from "../NightBreakdown";

/** A phone's breakdown of one night: up from the bottom, with Swap at the thumb (decisions.md row 208). */
export function NightSheet({
  title,
  breakdown,
  busy = false,
  onSwap,
  onClose,
  children,
}: {
  /** "Friday · Thai fish curry". */
  title: string;
  breakdown: Breakdown;
  busy?: boolean;
  onSwap: () => void;
  onClose: () => void;
  /** What follows the breakdown: how the other recipes stack up. */
  children?: React.ReactNode;
}) {
  return (
    <Sheet open onOpenChange={(next) => !next && onClose()} size="sm" closable aria-label={`Why ${title}`}>
      <Sheet.Header>
        <h2 className="text-base font-medium">{title}</h2>
      </Sheet.Header>
      <Sheet.Body>
        <div className="flex flex-col gap-6">
          <NightBreakdown breakdown={breakdown} />
          {children}
        </div>
      </Sheet.Body>
      <Sheet.Footer>
        <Button type="button" variant="outline" intent="neutral" disabled={busy} onClick={onSwap}>
          Swap
        </Button>
      </Sheet.Footer>
    </Sheet>
  );
}
