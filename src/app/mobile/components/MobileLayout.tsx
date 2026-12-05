import { cn } from "@sixthshift/design-system/utils";
import { Frame, type FrameParts } from "../../components/layout/Frame";
import { APP_BAR_HEIGHT, TabBar } from "./TabBar";

/**
 * A phone's layout (decisions.md row 206): the page, one thing at a time, and
 * the tab bar under the thumb. A task finished with Save or Cancel hides the
 * bar (`hideNav`, row 143). `--app-bar` is how much of the screen's foot the
 * bar takes: the page's bottom padding, and where a sticky save bar stops.
 * The tab bar's + rises 1.25rem above it (row 208): `--app-bar-rise`, so the
 * page pads that much more and what floats above the bar (the trolley, Start
 * cooking, the search, the fill pill) clears the sprig too.
 */
export function mobileFrame(hideNav: boolean): FrameParts {
  return {
    className: hideNav ? "[--app-bar:0px]" : cn(APP_BAR_HEIGHT, "[--app-bar-rise:1.25rem]"),
    // The sprig rises 1.25rem above the bar (`-mt-5`), so the page's foot clears it too.
    mainClassName: hideNav ? "pb-(--app-bar)" : "pb-[calc(var(--app-bar)+var(--app-bar-rise))]",
    foot: hideNav ? null : <TabBar />,
  };
}

/** A phone's layout on its own, for a test that draws no shell. */
export function MobileLayout({ hideNav }: { hideNav: boolean }) {
  return <Frame {...mobileFrame(hideNav)} />;
}
