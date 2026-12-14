import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import type { Breakdown } from "../fill";
import { NightBreakdown } from "../NightBreakdown";

/** A desktop's breakdown of the night chosen in the list, beside it: it stays open as the household steps through the week (decisions.md row 207). */
export function NightPanel({
  night,
  busy = false,
  onSwap,
  children,
}: {
  /** The night shown, or null when none is (every night off). */
  night: { title: string; breakdown: Breakdown } | null;
  busy?: boolean;
  onSwap: () => void;
  /** What follows the breakdown: how the other recipes stack up. */
  children?: React.ReactNode;
}) {
  return (
    <aside className="sticky top-4" aria-label="Why this night">
      <Card variant="elevated" className="flex flex-col gap-4 p-4">
        {night === null ? (
          <Muted as="p">Choose a night to see how the rules judged it.</Muted>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-medium">{night.title}</h2>
              <Button type="button" variant="outline" intent="neutral" size="sm" disabled={busy} onClick={onSwap}>
                Swap
              </Button>
            </div>
            <NightBreakdown breakdown={night.breakdown} />
            {children}
          </>
        )}
      </Card>
    </aside>
  );
}
