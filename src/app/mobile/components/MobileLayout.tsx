import { cn } from "@sixthshift/design-system/utils";
import type { ConnectionStatus } from "../../components/layout/connection";
import { Frame, type FrameParts } from "../../components/layout/Frame";
import { BareConnectionStrip, STRIP_HEIGHT } from "./ConnectionStrip";
import { APP_BAR_HEIGHT, TabBar } from "./TabBar";

/** How tall the strip is alone, on a page with no tab bar: its line and the home indicator's padding. */
const BARE_STRIP_HEIGHT = "[--app-bar:calc(1.25rem_+_1px_+_max(0.25rem,env(safe-area-inset-bottom)))]";

/**
 * A phone's layout (decisions.md row 206): the page, one thing at a time, and
 * the tab bar under the thumb. A task finished with Save or Cancel hides the
 * bar (`hideNav`, row 143). `--app-bar` is how much of the screen's foot the
 * bar takes: the page's bottom padding, and where a sticky save bar stops.
 * The tab bar's + rises 1.25rem above it (row 208): `--app-bar-rise`, so the
 * page pads that much more and what floats above the bar (the trolley, Start
 * cooking, the search, the fill pill) clears the sprig too. While the phone is
 * offline, and for a moment after, the bar grows the connection's strip, or
 * with no bar the strip takes its place alone (row 263).
 */
export function mobileFrame(hideNav: boolean, status: ConnectionStatus = "online"): FrameParts {
  const strip = status !== "online";
  if (hideNav) {
    return {
      className: strip ? BARE_STRIP_HEIGHT : "[--app-bar:0px]",
      mainClassName: "pb-(--app-bar)",
      foot: <BareConnectionStrip status={status} />,
    };
  }
  return {
    className: cn(APP_BAR_HEIGHT, "[--app-bar-rise:1.25rem]", strip && STRIP_HEIGHT),
    // The sprig rises 1.25rem above the bar (`-mt-5`), so the page's foot clears it too.
    mainClassName: "pb-[calc(var(--app-bar)+var(--app-bar-rise))]",
    foot: <TabBar status={status} />,
  };
}

/** A phone's layout on its own, for a test that draws no shell. */
export function MobileLayout({ hideNav, status }: { hideNav: boolean; status?: ConnectionStatus }) {
  return <Frame {...mobileFrame(hideNav, status)} />;
}
