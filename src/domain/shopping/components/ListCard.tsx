import { Card } from "@sixthshift/design-system/card";
import { cn } from "@sixthshift/design-system/utils";
import type { ReactNode } from "react";
import { Chevron } from "../../../components/ui/icons";

/**
 * One group of the list in a card: an aisle, a dinner, a day, the cupboard.
 * Its name and a line under it, then its rows. With `onToggle` the name is a
 * button that opens and closes it, as a phone's dinners do. A desktop's card
 * never breaks across two columns; a phone's keeps its name at the top of the
 * screen while its rows scroll under it.
 */
export function ListCard({
  title,
  line,
  open = true,
  onToggle,
  sticky = false,
  className,
  testId = "shopping-group",
  children,
}: {
  title: string;
  line: string;
  open?: boolean;
  onToggle?: () => void;
  sticky?: boolean;
  className?: string;
  testId?: string;
  children: ReactNode;
}) {
  const name = (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="font-semibold text-fg-strong leading-snug wrap-anywhere">{title}</span>
      <span className="font-normal text-fg-subtle text-sm">{line}</span>
    </span>
  );
  const head = "flex w-full items-center gap-3 rounded-t-xl bg-bg-normal px-4 py-3 text-left";
  return (
    <Card variant="elevated" className={cn("break-inside-avoid p-0", className)} role="region" aria-label={title} data-testid={testId}>
      <h2 className={cn(sticky && "sticky top-0 z-content-sticky")}>
        {onToggle === undefined ? (
          <span className={head}>{name}</span>
        ) : (
          <button type="button" aria-expanded={open} className={cn(head, "cursor-pointer", !open && "rounded-b-xl")} onClick={onToggle}>
            {name}
            <span className="flex size-4 shrink-0 [&_svg]:size-full">
              <Chevron direction={open ? "up" : "down"} />
            </span>
          </button>
        )}
      </h2>
      {open && <div className="mx-4 border-border-subtle border-t pb-1.5">{children}</div>}
    </Card>
  );
}
