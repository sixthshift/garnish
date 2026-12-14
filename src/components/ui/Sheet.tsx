import { Sheet as LibrarySheet, type SheetProps } from "@sixthshift/design-system/sheet";
import { forwardRef } from "react";
import type { Layout } from "../../lib/layout";
import { useBackCloses } from "../../lib/useBackStack";
import { useLayout } from "../../lib/useLayout";

/** The side a sheet comes in from: the one the call names, else the layout's. Pure. */
export function sheetSide(layout: Layout, side?: SheetProps["side"]): NonNullable<SheetProps["side"]> {
  return side ?? (layout === "desktop" ? "right" : "bottom");
}

/**
 * The design system's `Sheet`, coming in from the side the layout gives it:
 * up from the bottom on a phone, as every phone sheet and `Modal` does (row
 * 208), and in from the right on a desktop. The library leaves the side to
 * the app (`side`, design system 0.13); a call that names one keeps it.
 * While open it has a card of its own on the history (decisions.md row 273),
 * so the system Back closes it as Escape does.
 */
const SheetRoot = forwardRef<HTMLDivElement, SheetProps>(({ side, ...props }, ref) => {
  const layout = useLayout();
  useBackCloses(props.open, () => props.onOpenChange(false), props.dismissable ?? true);
  return <LibrarySheet ref={ref} side={sheetSide(layout, side)} {...props} />;
});
SheetRoot.displayName = "Sheet";

export const Sheet = Object.assign(SheetRoot, {
  Header: LibrarySheet.Header,
  Body: LibrarySheet.Body,
  Footer: LibrarySheet.Footer,
});
