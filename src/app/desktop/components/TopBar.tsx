import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import { onPlainClick, useBackStack } from "../../../lib/useBackStack";
import { Logo } from "../../components/Logo";
import type { ConnectionStatus } from "../../components/layout/connection";
import { Nav } from "../../components/layout/Nav";
import { ConnectionPill } from "./ConnectionPill";
import { CommandBar } from "./command/CommandBar";

/**
 * A desktop's top bar: the logo, the six places (Home, Plan,
 * Shopping, Recipes, Library, Notebook), the command bar and Settings at the
 * far end, the same on every page. A bar rather than a
 * sidebar: six places sit in a row, and the width a sidebar takes from every
 * page is what side-by-side pages want. Its height is `--top-bar`
 * (src/styles.css), so what sticks while a page scrolls sticks under it.
 * While the computer is offline, and for a moment after, a pill says so
 * beside Settings.
 */
export function TopBar({ className, status = "online" }: { className?: string; status?: ConnectionStatus }) {
  const { toPlace } = useBackStack();
  return (
    <header
      data-print="hide"
      className={cn("sticky top-0 z-app-bar flex h-(--top-bar) shrink-0 items-center gap-6 border-b border-border-normal bg-bg-normal px-6", className)}
    >
      {/* Home, as its place in the bar is: the pile resets under it. A flex box, since a line of text would hold the logo above the bar's middle. */}
      <Link to="/" className="flex text-fg-brand" onClick={onPlainClick(() => void toPlace("/"))}>
        <Logo size={22} />
      </Link>
      <Nav placement="top" className="flex flex-1 items-center gap-1">
        <CommandBar />
        <ConnectionPill status={status} />
      </Nav>
    </header>
  );
}
