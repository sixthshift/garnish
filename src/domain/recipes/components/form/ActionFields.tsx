import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { RadioButtonGroup } from "@sixthshift/design-system/radio-button-group";
import { Select } from "@sixthshift/design-system/select";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Textarea } from "@sixthshift/design-system/textarea";
import { ToggleGroup } from "@sixthshift/design-system/toggle-group";
import { cn } from "@sixthshift/design-system/utils";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { Disclosure } from "../../../../components/ui/Disclosure";
import { Cross, WarningIcon } from "../../../../components/ui/icons";
import { addActionNote, removeActionNote, updateAction, updateActionNote } from "../../draft";
import { type ActionNote, type ActionWords, HEATS, NOTE_NAMES } from "../../form";
import { NotePicker } from "../recipe/NoteLinks";

type Wait = ActionWords["wait"];

/** Whether the cook waits, in the household's words. */
const WAITS: readonly { value: Wait; label: string }[] = [
  { value: "none", label: "The cook is working" },
  { value: "active", label: "Wait and watch" },
  { value: "hands-off", label: "Walk away" },
];

const HEAT_OPTIONS = HEATS.map((heat) => ({ value: heat, label: heat }));
const KIND_OPTIONS = (Object.keys(NOTE_NAMES) as ActionNote["kind"][]).map((value) => ({ value, label: NOTE_NAMES[value] }));

/** Enter in one of these boxes neither breaks the line, which is one clause, nor saves the recipe the boxes sit in. */
const holdEnter = (event: KeyboardEvent) => {
  if (event.key === "Enter" && !event.nativeEvent.isComposing) event.preventDefault();
};

const oneLine = (text: string) => text.replace(/\s*\n\s*/g, " ");

const isBlank = (text: string) => text.trim() === "";

export type ActionFieldsProps<A extends ActionWords> = {
  actions: readonly A[];
  /** Which of them these fields are for. */
  at: number;
  onChange: (actions: A[]) => void;
  /** A save was refused, so a box left empty that must not be says so. */
  checked?: boolean;
  disabled?: boolean;
};

/** One line of a step's form as boxes, labelled as a cook would ask for them. What each does to the line shows in the print above them. */
export function ActionFields<A extends ActionWords>({ actions, at, onChange, checked = false, disabled }: ActionFieldsProps<A>) {
  const action = actions[at]!;
  const extras = [action.during, action.when, action.repeat].some((text) => !isBlank(text)) || action.wait !== "none";
  // As it opened: the browser owns it after that, and clearing the last box in it must not shut it.
  const [moreOpen] = useState(extras);
  const patch = (fields: Parameters<typeof updateAction<A>>[2]) => onChange(updateAction(actions, at, fields));
  const box = (field: "heat" | "until" | "time" | "during" | "when" | "repeat", placeholder: string) => (
    <TextInput
      autoComplete="off"
      placeholder={placeholder}
      value={action[field]}
      disabled={disabled}
      onKeyDown={holdEnter}
      onChange={(event) => patch({ [field]: event.target.value })}
    />
  );
  // A line just added opens on the one box it needs.
  const say = useRef<HTMLTextAreaElement>(null);
  const [fresh] = useState(isBlank(action.say));
  useEffect(() => {
    // At once, before a sheet looks for something in it to focus.
    if (fresh) say.current?.focus();
  }, [fresh]);
  const heat = action.heat.trim().toLowerCase();

  return (
    <div className="@container flex flex-col gap-5">
      <FormField label="What to do" feedback={checked && isBlank(action.say) ? { intent: "danger", message: "Say what to do, or remove the line" } : undefined}>
        <Textarea
          ref={say}
          autosize
          rows={1}
          className="text-base"
          placeholder="e.g. Sear the beef"
          value={action.say}
          disabled={disabled}
          onKeyDown={holdEnter}
          onChange={(event) => patch({ say: oneLine(event.target.value) })}
        />
      </FormField>
      <div className="flex flex-col gap-2">
        <FormField label="Heat">{box("heat", "or 180°C, or LOW on a slow cooker")}</FormField>
        <ToggleGroup
          type="single"
          appearance="separate"
          variant="outline"
          intent="neutral"
          size="sm"
          aria-label="Stove heat"
          options={HEAT_OPTIONS}
          value={HEATS.find((word) => word === heat) ?? ""}
          disabled={disabled}
          onValueChange={(next: string) => patch({ heat: next })}
          // The five fit one line of a phone's sheet.
          className="flex flex-wrap gap-1 [&>button]:px-1.5 mobile:[&>button]:min-h-10"
        />
      </div>
      <div className="grid gap-5 @sm:grid-cols-2 @sm:gap-3">
        <FormField label="Until">{box("until", "e.g. deep golden")}</FormField>
        <FormField label="For how long">{box("time", "e.g. 5 to 6 minutes")}</FormField>
      </div>

      <NoteFields actions={actions} at={at} onChange={onChange} checked={checked} disabled={disabled} />
      <NotePicker noteIds={action.noteIds} onChange={(noteIds) => patch({ noteIds })} disabled={disabled} />

      <Disclosure title="More" hint="meanwhile, only if, repeat, waiting" defaultOpen={moreOpen}>
        <FormField label="Meanwhile">{box("during", "e.g. stirring now and then")}</FormField>
        <FormField label="Only if / while">{box("when", "e.g. if the sauce is too thick")}</FormField>
        <FormField label="Repeat">{box("repeat", "e.g. in 2 batches")}</FormField>
        <FormField label="Waiting">
          <RadioButtonGroup options={WAITS} value={action.wait} disabled={disabled} onValueChange={(next: string) => patch({ wait: next as Wait })} />
        </FormField>
      </Disclosure>
    </div>
  );
}

/** The line's notes, each a kind and its words; a warning stands apart, as it does on the page. */
function NoteFields<A extends ActionWords>({ actions, at, onChange, checked, disabled }: ActionFieldsProps<A>) {
  const heading = useId();
  const { notes } = actions[at]!;
  return (
    <section className="flex flex-col gap-2" aria-labelledby={heading}>
      <span id={heading} className="text-sm font-medium">
        Notes
      </span>
      {notes.map((note, ni) => {
        const warning = note.kind === "warning";
        const empty = checked && isBlank(note.text);
        return (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: a note has no id, is never reordered, and every box in it is controlled.
            key={ni}
            className={cn("flex flex-col gap-2 border-l-2 pl-3", warning ? "border-border-warning" : "border-border-subtle")}
            data-note={note.kind}
          >
            <div className="flex items-center gap-2">
              {warning && <WarningIcon size={16} className="shrink-0 text-fg-warning" />}
              <Select
                mode="single"
                size="sm"
                aria-label={`Note ${ni + 1} kind`}
                options={KIND_OPTIONS}
                value={note.kind}
                disabled={disabled}
                onValueChange={(kind) => onChange(updateActionNote(actions, at, ni, { kind: kind as ActionNote["kind"] }))}
              />
              <Button
                type="button"
                variant="ghost"
                intent="neutral"
                size="sm"
                iconOnly
                className="ml-auto mobile:size-10"
                aria-label={`Remove note ${ni + 1}`}
                disabled={disabled}
                onClick={() => onChange(removeActionNote(actions, at, ni))}
              >
                <Cross />
              </Button>
            </div>
            <Textarea
              autosize
              rows={1}
              className="text-base"
              aria-label={warning ? `Note ${ni + 1}, a warning` : `Note ${ni + 1}`}
              aria-invalid={empty || undefined}
              placeholder={warning ? "What to watch out for" : "What to know"}
              value={note.text}
              disabled={disabled}
              onKeyDown={holdEnter}
              onChange={(event) => onChange(updateActionNote(actions, at, ni, { text: oneLine(event.target.value) }))}
            />
            {empty && (
              <p className="text-sm text-fg-danger" role="alert">
                Write the note, or remove it
              </p>
            )}
          </div>
        );
      })}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" intent="neutral" size="sm" disabled={disabled} onClick={() => onChange(addActionNote(actions, at, "warning"))}>
          Add warning
        </Button>
        <Button type="button" variant="outline" intent="neutral" size="sm" disabled={disabled} onClick={() => onChange(addActionNote(actions, at, "tip"))}>
          Add tip or note
        </Button>
      </div>
    </section>
  );
}
