import { Button } from "@sixthshift/design-system/button";
import { Textarea } from "@sixthshift/design-system/textarea";
import { useState } from "react";
import { cleanNoteText, NOTE_MAX_LENGTH } from "../notebook";

export type NoteFormProps = {
  /** The text the box starts with: empty for a new note, the note's own when editing. */
  initial?: string;
  /** The box's accessible name. */
  label: string;
  placeholder?: string;
  /** The button's text, a verb and a noun: "Add note", "Save note". */
  submitLabel: string;
  /** Called with the trimmed text; the form then empties itself unless `keep` is set. */
  onSubmit: (text: string) => void;
  /** A Cancel button beside the submit, when given. */
  onCancel?: () => void;
  /** Keep the text after submitting (an edit sheet that closes anyway). */
  keep?: boolean;
  rows?: number;
  autoFocus?: boolean;
};

/**
 * The notebook's one box, for a new note and for an edit: free text, its lines
 * kept. The button writes it, and so does Ctrl or ⌘ with Enter, since Enter on
 * its own is a new line.
 */
export function NoteForm({ initial = "", label, placeholder, submitLabel, onSubmit, onCancel, keep = false, rows = 3, autoFocus = false }: NoteFormProps) {
  const [text, setText] = useState(initial);
  const clean = cleanNoteText(text);
  const submit = () => {
    if (clean === "") return;
    onSubmit(clean);
    if (!keep) setText("");
  };
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <Textarea
        value={text}
        rows={rows}
        maxLength={NOTE_MAX_LENGTH}
        aria-label={label}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            submit();
          }
        }}
      />
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="ghost" intent="neutral" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={clean === ""}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
