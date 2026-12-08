import { Caption } from "@sixthshift/design-system/caption";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";

/** How long "Saved" stays beside the heading. */
export const SAVED_MS = 2000;

const SavedContext = createContext<() => void>(() => {});

/**
 * What a setting that saves the moment it changes calls once the write has
 * landed: the section's heading says "Saved" for two seconds (the design
 * system's settings pattern, Save models › Instant; decisions.md row 260).
 * Outside a settings section it does nothing.
 */
export function useSaved(): () => void {
  return useContext(SavedContext);
}

/** Puts `flash` within reach of every setting under it. */
export const SavedProvider = SavedContext.Provider;

/**
 * The section's "Saved": `status` sits beside its heading, `flash` shows it.
 * A quiet line where the eye already is, instead of a toast per switch, and
 * announced politely to a screen reader. Empty, it keeps its place, so the
 * heading does not move when it appears.
 */
export function useSavedStatus(): { flash: () => void; status: ReactNode } {
  const [shown, setShown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const flash = useCallback(() => {
    setShown(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown(false), SAVED_MS);
  }, []);
  const status = (
    <Caption role="status" className="min-w-10 shrink-0 text-end" data-saved-status="">
      {shown ? "Saved" : ""}
    </Caption>
  );
  return { flash, status };
}
