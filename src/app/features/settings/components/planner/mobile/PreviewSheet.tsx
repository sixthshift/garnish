import { Button } from "@sixthshift/design-system/button";
import { type ReactNode, useState } from "react";
import { Sheet } from "../../../../../../components/ui/Sheet";

/** A phone's preview of next week: a button at the top of the page, the week in a sheet from the bottom (decisions.md row 208). */
export function PreviewSheet({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant="outline" intent="neutral" onClick={() => setOpen(true)}>
        Preview next week
      </Button>
      {open && (
        <Sheet open onOpenChange={(next) => !next && setOpen(false)} size="sm" closable aria-label="Preview of next week">
          <Sheet.Header>
            <h2 className="text-base font-medium">Preview</h2>
          </Sheet.Header>
          <Sheet.Body>{children}</Sheet.Body>
        </Sheet>
      )}
    </>
  );
}
