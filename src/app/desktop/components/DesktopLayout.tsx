import type { ConnectionStatus } from "../../components/layout/connection";
import { Frame, type FrameParts } from "../../components/layout/Frame";
import { RecipePanel } from "./panel/RecipePanel";
import { TopBar } from "./TopBar";

/**
 * A desktop's layout (decisions.md row 206): the top bar, then the page, with
 * the side panel beside it when something is open in it. No tab bar, so
 * `--app-bar` is nothing and a save bar sits at the very bottom.
 */
export function desktopFrame(status: ConnectionStatus = "online"): FrameParts {
  return { className: "[--app-bar:0px]", top: <TopBar status={status} />, side: <RecipePanel /> };
}

/** A desktop's layout on its own, for a test that draws no shell. */
export function DesktopLayout() {
  return <Frame {...desktopFrame()} />;
}
