import { useEffect, useRef, useState } from "react";
import { useOnline } from "../../../lib/useOnline";

// Whether the phone has a network, as the app's bars show it: a phone's tab
// bar grows a strip, a desktop's top bar a pill (decisions.md row 263). It
// goes by the browser's own flag alone, which is never wrong when it says
// offline but can say online on a network that carries nothing; nothing is
// sent to find out.

/** What the bars show: nothing, offline, or for a moment after it, back online. */
export type ConnectionStatus = "online" | "offline" | "back";

/** How long "Back online" stays before the bar is plain again. */
export const BACK_ONLINE_MS = 3000;

/**
 * The status the bars show, from the browser's flag: offline while it says
 * so, then "back" for `BACK_ONLINE_MS` once it says online again. Online on
 * the server and on the first client render, as `useOnline` is.
 */
export function useConnectionStatus(): ConnectionStatus {
  const online = useOnline();
  const [back, setBack] = useState(false);
  const wasOnline = useRef(online);
  useEffect(() => {
    const returned = online && !wasOnline.current;
    wasOnline.current = online;
    if (!returned) {
      if (!online) setBack(false);
      return;
    }
    setBack(true);
    const timer = setTimeout(() => setBack(false), BACK_ONLINE_MS);
    return () => clearTimeout(timer);
  }, [online]);
  if (!online) return "offline";
  return back ? "back" : "online";
}

const glyph = (path: React.ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-3.5 shrink-0"
  >
    {path}
  </svg>
);

/** A cloud struck through, for offline; a tick, for back online. */
export const connectionIcon: Record<Exclude<ConnectionStatus, "online">, React.ReactNode> = {
  offline: glyph(
    <>
      <path d="M7 18h10a4 4 0 0 0 .9-7.9A6 6 0 0 0 6.3 9.2 4.5 4.5 0 0 0 7 18z" />
      <path d="M3 3l18 18" />
    </>
  ),
  back: glyph(<path d="M5 12.5l4.5 4.5L19 7.5" />),
};
