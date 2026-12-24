import { Label } from "@sixthshift/design-system/label";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Textarea } from "@sixthshift/design-system/textarea";
import { Toggle } from "@sixthshift/design-system/toggle";
import { useState } from "react";
import { SaveFooter } from "../../../../components/ui/EditSheet";
import { Markdown } from "../../../../components/ui/Markdown";
import { Sheet } from "../../../../components/ui/Sheet";
import type { StepEdit } from "../../draft";
import { StepFormEditor } from "../form/StepFormEditor";

export type QuickEditStepBodyProps = {
  /** The step as it is stored. */
  step: StepEdit;
  busy?: boolean;
  error?: string | null;
  /** Open in preview rather than editing; the toggle moves it after that, and tests use it to render that state. */
  preview?: boolean;
  onSave: (edit: StepEdit) => void;
  onCancel: () => void;
};

/**
 * One step in a sheet: in the form, its lines (`StepFormEditor`); in words, its label, its text and its supporting line, with the
 * steps editor's Preview toggle beside the text, because a step is markdown and
 * the only way to see what a stray underscore did is to render it.
 *
 * The label and the supporting line are single-line inputs under and over the
 * text rather than a second textarea each: both are one short sentence by
 * construction — a label is two to four words, a supporting line is the one
 * sentence of the step that is not an instruction — and an input that cannot
 * grow is the honest way to say so.
 */
export function QuickEditStepBody({ step, busy = false, error = null, preview = false, onSave, onCancel }: QuickEditStepBodyProps) {
  const [edit, setEdit] = useState<StepEdit>(step);
  const { title, text, summary, actions } = edit;
  const set = (fields: Partial<StepEdit>) => setEdit((current) => ({ ...current, ...fields }));
  const [previewing, setPreviewing] = useState(preview);

  return (
    <>
      <Sheet.Header>
        <h2 className="text-base font-medium">Edit step</h2>
      </Sheet.Header>
      <Sheet.Body>
        {actions !== null ? (
          <StepFormEditor title={title} actions={actions} name="Step" onChange={setEdit} inSheet checked={error !== null} disabled={busy} />
        ) : (
          <div className="flex flex-col gap-2">
            <Label htmlFor="quick-edit-step-title">Label</Label>
            <TextInput
              id="quick-edit-step-title"
              placeholder="Optional, e.g. Sear beef"
              value={title}
              disabled={busy}
              onChange={(event) => set({ title: event.target.value })}
            />
            <div className="flex justify-end">
              <Toggle
                type="button"
                variant="ghost"
                intent="neutral"
                size="sm"
                aria-label="Preview step"
                pressed={previewing}
                disabled={busy}
                onPressedChange={setPreviewing}
              >
                Preview
              </Toggle>
            </div>
            {previewing ? (
              <div className="min-h-24 rounded-md border border-border-normal bg-bg-subtle px-3 py-2 text-sm" data-step-preview="">
                <Markdown source={text} />
              </div>
            ) : (
              <Textarea
                aria-label="Step"
                rows={6}
                placeholder="What to do"
                value={text}
                disabled={busy}
                onChange={(event) => set({ text: event.target.value })}
              />
            )}
            <Label htmlFor="quick-edit-step-summary">Supporting line</Label>
            <TextInput
              id="quick-edit-step-summary"
              placeholder="Optional, e.g. It will look curdled at this point"
              value={summary}
              disabled={busy}
              onChange={(event) => set({ summary: event.target.value })}
            />
          </div>
        )}
        {error !== null && (
          <p className="mt-2 text-sm text-fg-danger" role="alert">
            {error}
          </p>
        )}
      </Sheet.Body>
      <SaveFooter busy={busy} onCancel={onCancel} onSave={() => onSave(edit)} />
    </>
  );
}

export type QuickEditStepSheetProps = QuickEditStepBodyProps & { open: boolean };

export function QuickEditStepSheet({ open, ...props }: QuickEditStepSheetProps) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && props.onCancel()} size={props.step.actions === null ? "sm" : "md"} closable aria-label="Edit step">
      <QuickEditStepBody {...props} />
    </Sheet>
  );
}
