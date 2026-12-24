import { Message } from "@sixthshift/design-system/message";
import { ClockIcon } from "../../../../components/ui/icons";
import { type ActionWords, startAhead } from "../../form";

export type MethodLeadProps = {
  /** A saved recipe, or one a restyle proposes. */
  recipe: { parts: readonly { steps: readonly { actions?: readonly ActionWords[] | null }[] }[]; equipment: readonly string[] };
};

/**
 * What to know before the first step: the wait that has to start early, and
 * any special equipment. Drawn above the method, and nothing for a recipe with
 * neither.
 */
export function MethodLead({ recipe }: MethodLeadProps) {
  const ahead = startAhead(recipe.parts.flatMap((part) => part.steps.map(({ actions = null }) => ({ actions }))));
  if (ahead === null && recipe.equipment.length === 0) return null;
  return (
    <div className="flex flex-col gap-3" data-testid="method-lead">
      {ahead !== null && (
        // A note, not the live region a Message is by default: it is part of the page, not news. On the
        // neutral wash, since a Message's own surface is a step card's, and brand is the primary action's.
        <Message
          role="note"
          icon={<ClockIcon size={16} />}
          className="border-transparent bg-bg-subtle-pressed px-4 py-3 text-base text-fg-strong"
          data-testid="start-ahead"
        >
          {ahead}
        </Message>
      )}
      {recipe.equipment.length > 0 && (
        <p data-testid="equipment">
          <span className="font-medium text-fg-strong">You'll need:</span> {recipe.equipment.join(", ")}
        </p>
      )}
    </div>
  );
}
