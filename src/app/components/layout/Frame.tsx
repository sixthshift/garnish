import { cn } from "@sixthshift/design-system/utils";
import { Outlet } from "@tanstack/react-router";
import type { ReactNode } from "react";

/** What a layout puts around the page: its bars, its side panel, and the classes that set the frame's variables. */
export type FrameParts = {
  /** On the frame: `--app-bar` and the like. */
  className?: string;
  /** On the page's `<main>`: how far its foot clears the bars. */
  mainClassName?: string;
  /** Above the page: a desktop's top bar. */
  top?: ReactNode;
  /** Beside the page: a desktop's side panel. */
  side?: ReactNode;
  /** Under the page: a phone's tab bar. */
  foot?: ReactNode;
};

/**
 * The one frame both layouts draw (decisions.md row 206): the page's outlet
 * sits at the same place in the tree whichever layout fills the slots, so a
 * window resized across the line swaps the bars and keeps the page mounted,
 * with its open sheets and typed text. Each slot is the layout's to fill
 * (`desktopFrame`, `mobileFrame`); the frame knows neither.
 */
export function Frame({ className, mainClassName, top, side, foot }: FrameParts) {
  return (
    <div className={cn("flex min-h-dvh flex-col bg-bg-subtle text-fg-normal", className)}>
      {top}
      <div className="flex min-w-0 flex-1">
        {/* `min-w-0`: as a flex child its minimum width is otherwise its content's, so one wide child (a
            scrolling tab strip, a table) widens the page instead of scrolling or wrapping (design-language rule 6). */}
        <main className={cn("min-w-0 flex-1", mainClassName)}>
          <Outlet />
        </main>
        {side}
      </div>
      {foot}
    </div>
  );
}
