import { Button } from "@sixthshift/design-system/button";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import { cn } from "@sixthshift/design-system/utils";
import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { Chevron } from "../../../../components/ui/icons";
import { useRowKeys } from "../../../../lib/ui/useRowKeys";
import { useLayout } from "../../../../lib/useLayout";
import { actionProblem, addAction, asPlainText, formedEdit, moveAction, printable, removeAction, type StepEdit } from "../../draft";
import type { ActionWords } from "../../form";
import { StepWords } from "../recipe/StepWords";
import { ActionFields } from "./ActionFields";
import { ActionSheet } from "./mobile/ActionSheet";

export type StepFormEditorProps<A extends ActionWords> = {
  title: string;
  actions: readonly A[];
  /** What to call the step to someone who can't see it: "Step 3". */
  name: string;
  /** The step as edited: still in the form, or in words once it was turned into them or lost its last line. */
  onChange: (edit: StepEdit<A>) => void;
  /** Start a new step at this line. Absent where one step is edited apart from its list. */
  onSplit?: (at: number) => void;
  /** Already in a sheet, so a line opens in place rather than in a second sheet over it. */
  inSheet?: boolean;
  /** A save was refused, so a line that cannot be saved says so. */
  checked?: boolean;
  disabled?: boolean;
  /** What the row it is in puts before and after the label: the step's handle and number, and its menu. The lines take the full width below. */
  lead?: ReactNode;
  tail?: ReactNode;
  /** The label box's field name, for a caller that focuses it. */
  titleName?: string;
};

/**
 * One step edited as its form, in the editor, in quick edit and on the Style
 * page. Its lines are drawn as the recipe page draws them, so the list is its
 * own preview; pressing one opens its boxes, in a sheet on a phone and in
 * place otherwise. Every change goes up at once; whoever holds the step saves
 * it.
 */
export function StepFormEditor<A extends ActionWords>(props: StepFormEditorProps<A>) {
  const { title, actions, name, onChange, onSplit, inSheet = false, checked = false, disabled, lead, tail, titleName } = props;
  const sheet = useLayout() === "mobile" && !inSheet;
  const rows = useRowKeys(actions.length);
  // The line whose boxes are open. `last` outlives it, so a sheet on its way out still has a line to draw.
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const last = useRef(0);
  const at = openKey === null ? -1 : rows.keys.indexOf(openKey);
  if (at !== -1) last.current = at;
  const shown = Math.min(last.current, actions.length - 1);

  const change = (next: A[]) => onChange(formedEdit(title, next));
  const add = (after: number) => {
    setOpenKey(rows.insert(after + 1));
    change(addAction(actions, after));
  };
  const move = (from: number, to: number) => {
    rows.move(from, to);
    change(moveAction(actions, from, to));
  };
  const remove = (index: number) => {
    rows.remove(index);
    setOpenKey(null);
    change(removeAction(actions, index));
  };

  const moves = (index: number) =>
    (["up", "down"] as const).map((direction) => {
      const to = direction === "up" ? index - 1 : index + 1;
      return (
        <Button
          key={direction}
          type="button"
          variant="outline"
          intent="neutral"
          size={sheet ? "md" : "sm"}
          iconOnly
          aria-label={`Move line ${index + 1} ${direction}`}
          disabled={disabled || to < 0 || to >= actions.length}
          onClick={() => move(index, to)}
        >
          <Chevron direction={direction} />
        </Button>
      );
    });
  const tools = (index: number) => (
    <>
      <Button type="button" variant="ghost" intent="neutral" size="sm" disabled={disabled} onClick={() => add(index)}>
        Add line below
      </Button>
      {onSplit !== undefined && index > 0 && (
        <Button
          type="button"
          variant="ghost"
          intent="neutral"
          size="sm"
          disabled={disabled}
          onClick={() => {
            setOpenKey(null);
            onSplit(index);
          }}
        >
          Split step here
        </Button>
      )}
      <Button type="button" variant="ghost" intent="neutral" size="sm" disabled={disabled} onClick={() => remove(index)}>
        Remove line
      </Button>
    </>
  );
  const fields = (index: number) => (
    <ActionFields key={rows.keys[index]} actions={actions} at={index} onChange={change} checked={checked} disabled={disabled} />
  );

  return (
    <div className="flex min-w-0 flex-col gap-2" data-testid="step-form">
      <div className="flex items-start gap-2">
        {lead}
        <TextInput
          name={titleName}
          aria-label={`${name} label`}
          placeholder="Label, e.g. Sear the beef"
          autoComplete="off"
          className="min-w-0 flex-1 font-semibold"
          value={title}
          disabled={disabled}
          onKeyDown={(event: KeyboardEvent) => {
            if (event.key === "Enter") event.preventDefault();
          }}
          onChange={(event) => onChange(formedEdit(event.target.value, actions))}
        />
        {tail}
      </div>
      <ol className="flex flex-col gap-1" aria-label={`${name} lines`}>
        {actions.map((action, index) => {
          const open = index === at;
          const inPlace = open && !sheet;
          const problem = checked ? actionProblem(action) : null;
          return (
            <li key={rows.keys[index]} className={cn(inPlace && "rounded-lg border border-border-normal")} data-line-index={index}>
              <div className={cn("relative rounded-lg px-2 py-1.5 has-[button:focus-visible]:focus-ring", !inPlace && "hover:bg-bg-subtle")}>
                <PrintedAction action={action} />
                {/* Over the line rather than round it: a list may not sit in a button. */}
                <button
                  type="button"
                  className="absolute inset-0 cursor-pointer rounded-lg outline-none"
                  aria-label={`Edit ${name.toLowerCase()} line ${index + 1}`}
                  aria-expanded={sheet ? undefined : open}
                  aria-haspopup={sheet ? "dialog" : undefined}
                  disabled={disabled}
                  onClick={() => setOpenKey(inPlace ? null : rows.keys[index]!)}
                />
              </div>
              {problem !== null && !inPlace && (
                <p className="px-2 pl-7 text-sm text-fg-danger" role="alert">
                  {problem.charAt(0).toUpperCase() + problem.slice(1)}
                </p>
              )}
              {inPlace && (
                <fieldset className="flex flex-col gap-5 border-t border-border-subtle p-4" aria-label={`${name}, line ${index + 1}`}>
                  {fields(index)}
                  <div className="flex flex-wrap items-center gap-2">
                    {moves(index)}
                    {tools(index)}
                    <Button type="button" variant="outline" intent="neutral" size="sm" className="ml-auto" onClick={() => setOpenKey(null)}>
                      Close
                    </Button>
                  </div>
                </fieldset>
              )}
            </li>
          );
        })}
      </ol>
      {asking ? (
        <Message intent="warning" size="sm" title="Edit as plain text?" data-testid="plain-text-confirm">
          The words stay, but the separate lines, their heats, times and notes become one block of text. Only restyling the recipe lays the step out again.
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="ghost" intent="neutral" onClick={() => setAsking(false)}>
              Keep the lines
            </Button>
            <Button type="button" size="sm" variant="solid" intent="danger" disabled={disabled} onClick={() => onChange(asPlainText(title, actions))}>
              Edit as plain text
            </Button>
          </div>
        </Message>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" intent="neutral" size="sm" disabled={disabled} onClick={() => add(actions.length - 1)}>
            Add line
          </Button>
          <Button type="button" variant="ghost" intent="neutral" size="sm" disabled={disabled} onClick={() => setAsking(true)}>
            Edit as plain text
          </Button>
        </div>
      )}
      {sheet && (
        <ActionSheet
          open={at !== -1}
          title={`${name}, line ${shown + 1}`}
          print={<PrintedAction action={actions[shown]!} />}
          moves={moves(shown)}
          onClose={() => setOpenKey(null)}
        >
          <div className="flex flex-col gap-5">
            {fields(shown)}
            <div className="flex flex-wrap gap-2">{tools(shown)}</div>
          </div>
        </ActionSheet>
      )}
    </div>
  );
}

/** One action as the page draws it, its notes under it; one not written yet says so. */
function PrintedAction({ action }: { action: ActionWords }) {
  const written = printable([action]);
  if (written.length > 0) return <StepWords step={{ text: "", actions: written }} />;
  return (
    <Muted as="p" className="pl-5 italic">
      A new line, not written yet
    </Muted>
  );
}
