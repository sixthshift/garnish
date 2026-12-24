import { Muted } from "@sixthshift/design-system/muted";
import type { ReactNode } from "react";
import { useSeconds } from "../../../../components/wait/WaitSteps";
import { formatRemaining } from "../../../../lib/timers";
import { PenCard } from "../wait/PenCard";

export type StyleWaitProps = {
  startedAt: number;
  /** How many steps the recipe has. */
  steps: number;
  /** What the space offers while it waits: the skip, when there is one. */
  actions?: ReactNode;
};

/**
 * The Style space while a run is out: a loading screen, front and centre, in
 * place of the recipe. A card written line by line, what the run does, the
 * time it has taken, and the skip. The run is one question to the server, so
 * the screen says what it does and not how far it has got. The recipe comes
 * back with the answer, its steps landing in turn.
 */
export function StyleWait({ startedAt, steps, actions }: StyleWaitProps) {
  const seconds = useSeconds(startedAt);
  return (
    // Most of a screen tall, centred in it, so the Save bar below sits near the foot rather than halfway up.
    <div className="flex min-h-[calc(100svh-18rem)] flex-col items-center justify-center gap-5 py-8 text-center" data-testid="style-wait">
      <PenCard className="w-48 desktop:w-60" />
      <div className="flex max-w-sm flex-col items-center gap-1">
        <p className="text-lg font-medium" role="status" data-testid="style-status">
          Putting this in your house style…
        </p>
        <Muted as="p" className="text-sm">
          {`The ${steps === 1 ? "step is" : `${steps} steps are`} sorted into one action a line, then checked against the original for anything lost.`}
        </Muted>
        <Muted as="p" className="text-sm tabular-nums">
          This can take a few minutes.
          {seconds >= 3 && <span> {formatRemaining(seconds)}</span>}
        </Muted>
      </div>
      {actions}
    </div>
  );
}
