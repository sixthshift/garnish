import { Card } from "@sixthshift/design-system/card";
import type { ReactNode } from "react";

/** A desktop's preview of next week: beside the settings, kept in view as the page scrolls (decisions.md row 207). */
export function PreviewPanel({ children }: { children: ReactNode }) {
  return (
    <aside aria-label="Preview of next week" className="sticky top-4 self-start">
      <Card variant="elevated" size="sm" className="p-4">
        {children}
      </Card>
    </aside>
  );
}
