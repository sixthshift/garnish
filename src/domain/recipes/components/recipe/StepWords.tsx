import { cn } from "@sixthshift/design-system/utils";
import { WarningIcon } from "../../../../components/ui/icons";
import { InlineMarkdown, Markdown } from "../../../../components/ui/Markdown";
import { type ActionWords, stepLines } from "../../form";
import { NoteMarks } from "./NoteLinks";

/**
 * What a step says to do, on the page and in the editor's preview and the Style page. A step with
 * a form is drawn from its actions, a line each with its notes under it, so a
 * warning is known for one rather than guessed from bold, and its supporting
 * line has nothing left to say; a step in words is its markdown. A line that points at the recipe's notes ends in their numbers. `collapsed` is one line of it, for a step that is done.
 */
export function StepWords({
  step,
  collapsed = false,
  className,
}: {
  step: { text: string; actions?: readonly ActionWords[] | null };
  collapsed?: boolean;
  className?: string;
}) {
  const lines = stepLines(step.actions ?? []);
  if (lines.length === 0) return <Markdown source={step.text} className={cn(className, collapsed && "line-clamp-1")} />;
  if (collapsed) {
    return (
      <p className={cn(className, "line-clamp-1")} data-testid="step-lines">
        <InlineMarkdown source={lines[0]!.text} />
      </p>
    );
  }
  return (
    <ul className={cn("flex list-disc flex-col gap-1.5 pl-5", className)} data-testid="step-lines">
      {lines.map((line, index) => {
        if (line.kind === "note")
          return (
            // No bullet, and closer to the line above than two actions are, so it reads as that line's.
            // biome-ignore lint/suspicious/noArrayIndexKey: as below.
            <li key={index} className="-mt-1 list-none text-sm text-fg-subtle" data-line="note">
              <InlineMarkdown source={line.text} />
            </li>
          );
        if (line.kind === "warning")
          return (
            // The mark stands where the bullet would, so the line is a warning without its colour too.
            // biome-ignore lint/suspicious/noArrayIndexKey: printed lines are positional and carry no id; all are drawn again when the actions change.
            <li key={index} className="relative list-none font-medium text-fg-warning" data-line="warning">
              <WarningIcon size={14} className="absolute top-[0.3em] -left-5" />
              <span className="sr-only">Warning: </span>
              <InlineMarkdown source={line.text} />
            </li>
          );
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: as above.
          <li key={index} data-line="action">
            <InlineMarkdown source={line.text} />
            <NoteMarks noteIds={line.noteIds} />
          </li>
        );
      })}
    </ul>
  );
}
