import { cn } from "@sixthshift/design-system/utils";
import { type ConnectionStatus, connectionIcon } from "../../components/layout/connection";

/** How tall the strip is (its `h-6`), for the frame to add to `--app-bar` while it shows, so the page and what floats over the bar clear it. */
export const STRIP_HEIGHT = "[--app-bar-strip:1.5rem]";

/** What the strip says on its two sides of the sprig: the state, and what it means. */
const WORDS: Record<Exclude<ConnectionStatus, "online">, { state: string; meaning: string }> = {
  offline: { state: "Offline", meaning: "Ticks and notes are kept" },
  back: { state: "Back online", meaning: "" },
};

/**
 * The connection's line at the top of a phone's tab bar, shown while the
 * phone is offline and for a moment after it is back. It keeps the bar's seven
 * columns, so the sprig rising out of the middle one parts it: the state to
 * its left, what still works to its right (decisions.md row 263).
 */
export function ConnectionStrip({ status }: { status: ConnectionStatus }) {
  if (status === "online") return null;
  const { state, meaning } = WORDS[status];
  return (
    <p
      role="status"
      className="grid h-6 grid-cols-7 items-center px-2 text-[0.6875rem] leading-4 font-medium sm:grid-cols-[repeat(7,minmax(0,6.5rem))] sm:justify-center"
    >
      <span className={cn("col-span-3 flex items-center gap-1 px-2", status === "back" ? "text-fg-success" : "text-fg-normal")}>
        {connectionIcon[status]}
        {state}
      </span>
      <span className="col-span-3 col-start-5 truncate px-2 text-right text-fg-subtle">{meaning}</span>
    </p>
  );
}

/**
 * The same line on a page with no tab bar (the editor, the review, a fill):
 * the bar's place, alone, saying what such a page cannot do offline.
 */
export function BareConnectionStrip({ status }: { status: ConnectionStatus }) {
  if (status === "online") return null;
  return (
    <p
      role="status"
      className={cn(
        "fixed inset-x-0 bottom-0 z-app-bar flex items-center justify-center gap-1 border-t border-border-normal bg-bg-normal pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] text-[0.6875rem] leading-4 font-medium",
        status === "back" ? "text-fg-success" : "text-fg-normal"
      )}
    >
      {connectionIcon[status]}
      {status === "back" ? "Back online" : "Offline"}
      {status === "offline" && <span className="text-fg-subtle"> · Saving waits for the connection</span>}
    </p>
  );
}
