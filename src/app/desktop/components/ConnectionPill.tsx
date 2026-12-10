import { cn } from "@sixthshift/design-system/utils";
import { type ConnectionStatus, connectionIcon } from "../../components/layout/connection";

/**
 * The connection's word in a desktop's top bar, beside Settings: shown while
 * the computer is offline and for a moment after it is back (decisions.md row
 * 263). The bar has the width a phone's lacks, so a pill says it, with what
 * still works on hover.
 */
export function ConnectionPill({ status }: { status: ConnectionStatus }) {
  if (status === "online") return null;
  return (
    <p
      role="status"
      title={status === "offline" ? "What is on screen stays. Shopping ticks and notes are kept and sent when you reconnect." : undefined}
      className={cn(
        "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
        status === "back" ? "border-border-success text-fg-success" : "border-border-normal bg-bg-subtle text-fg-normal"
      )}
    >
      {connectionIcon[status]}
      {status === "back" ? "Back online" : "Offline"}
    </p>
  );
}
