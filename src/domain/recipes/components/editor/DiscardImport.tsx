import { useBlocker } from "@tanstack/react-router";
import { useRef } from "react";
import { ConfirmDialog } from "../../../../components/ui/ConfirmDialog";

/** What leaving loses once a recipe has been read. */
export const DISCARD_RECIPE = "Nothing has been saved yet. Leaving now loses the recipe and any changes made to it.";

/** What leaving loses while only text has been pasted, nothing read from it yet. */
export const DISCARD_PASTE = "Nothing has been read yet. Leaving now loses the text you pasted.";

/**
 * The one question every way out of an unsaved import asks: the Style stage's
 * Cancel, and leaving /recipes/new from Check or Style by
 * the browser's Back, a nav link or a reload.
 */
export function DiscardImportDialog({
  onStay,
  onDiscard,
  body = DISCARD_RECIPE,
  blocker = false,
}: {
  onStay: () => void;
  onDiscard: () => void;
  body?: string;
  /** Raised by the router's blocker, answering a Back it holds: no Back card of its own (row 273). */
  blocker?: boolean;
}) {
  return (
    <ConfirmDialog
      title="Discard this import?"
      confirmLabel="Discard"
      aria-label="Discard this import"
      backCloses={!blocker}
      onCancel={onStay}
      onConfirm={onDiscard}
    >
      <p>{body}</p>
    </ConfirmDialog>
  );
}

/**
 * Holds the page while `holding`: a navigation off /recipes/new waits on
 * `DiscardImportDialog`, and a reload or a closed tab asks the browser's own
 * question. The stages swap without touching the URL, or with a `replace`
 * that stays on /recipes/new, so the browser's Back from any of them leaves
 * the page; a move inside it (the chooser and its sources) is never held.
 * `release` lets the stage's own save leave unasked.
 */
export function useImportGuard(holding: boolean, body: string = DISCARD_RECIPE) {
  const released = useRef(false);
  const blocker = useBlocker({
    shouldBlockFn: ({ current, next }) => !released.current && next.pathname !== current.pathname,
    enableBeforeUnload: () => !released.current,
    disabled: !holding,
    withResolver: true,
  });
  const dialog = blocker.status === "blocked" ? <DiscardImportDialog blocker onStay={blocker.reset} onDiscard={blocker.proceed} body={body} /> : null;
  return {
    dialog,
    release: () => {
      released.current = true;
    },
  };
}
