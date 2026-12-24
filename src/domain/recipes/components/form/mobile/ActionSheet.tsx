import { Button } from "@sixthshift/design-system/button";
import type { ReactNode } from "react";
import { Sheet } from "../../../../../components/ui/Sheet";

export type ActionSheetProps = {
  open: boolean;
  /** "Step 3, line 2". */
  title: string;
  /** The line as the page draws it, held at the top while the boxes scroll. */
  print: ReactNode;
  children: ReactNode;
  /** The line's moves, beside Done in the thumb's reach. */
  moves: ReactNode;
  onClose: () => void;
};

/** One line of a step's form on a phone: its boxes in a sheet from the bottom. Each is kept as it is typed, so Done, the ✕ and Back only close it. */
export function ActionSheet({ open, title, print, children, moves, onClose }: ActionSheetProps) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()} closable aria-label={title}>
      <Sheet.Header>
        <h2 className="text-base font-medium">{title}</h2>
      </Sheet.Header>
      <div className="max-h-32 shrink-0 overflow-y-auto border-b border-border-subtle bg-bg-subtle px-6 py-3" data-testid="line-print">
        {print}
      </div>
      <Sheet.Body>{children}</Sheet.Body>
      <Sheet.Footer>
        <div className="mr-auto flex gap-1">{moves}</div>
        <Button type="button" variant="solid" intent="brand" onClick={onClose}>
          Done
        </Button>
      </Sheet.Footer>
    </Sheet>
  );
}
