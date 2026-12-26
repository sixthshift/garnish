import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { EmptyBoundary } from "@sixthshift/design-system/empty-boundary";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Textarea } from "@sixthshift/design-system/textarea";
import { ReorderList } from "../../../../components/ui/ReorderList";
import { addNote, type FieldErrors, type RecipeDraft, removeNote, updateNote } from "../../draft";
import { NoteNumber } from "../recipe/NoteLinks";
import { EditorSectionHeader } from "./EditorSectionHeader";

// --- Pure helpers -----------------------------------------------------------

// --- Component --------------------------------------------------------------

export type NotesEditorProps = {
  draft: RecipeDraft;
  onChange: (draft: RecipeDraft) => void;
  errors?: FieldErrors;
  disabled?: boolean;
};

export function NotesEditor({ draft, onChange, errors = {}, disabled }: NotesEditorProps) {
  const { notes } = draft;

  return (
    <section className="flex flex-col gap-3" aria-label="Notes">
      <EditorSectionHeader
        as="h2"
        actions={
          <Button type="button" variant="outline" intent="neutral" size="sm" disabled={disabled} onClick={() => onChange(addNote(draft))}>
            Add note
          </Button>
        }
      >
        Notes
      </EditorSectionHeader>
      <Card variant="elevated" size="sm">
        <EmptyBoundary
          isEmpty={notes.length === 0}
          fallback={
            <Muted as="p" className="text-sm">
              No notes yet
            </Muted>
          }
        >
          <ReorderList
            items={notes}
            keyOf={(note) => note.id ?? "unsaved"}
            itemName="note"
            narrow="above"
            onReorder={(next) => onChange({ ...draft, notes: next })}
            onRemove={(_, ni) => onChange(removeNote(draft, ni))}
            renderItem={(note, ni) => {
              const label = `Note ${ni + 1}`;
              const titleError = errors[`notes.${ni}.title`];
              const textError = errors[`notes.${ni}.text`];
              return (
                <div className="flex flex-col gap-2 border-border-subtle @2xl:border-l-2 @2xl:pl-3" data-note={ni}>
                  <NoteNumber id={note.id} className="self-start" />
                  <TextInput
                    name={`notes.${ni}.title`}
                    aria-label={`${label} title`}
                    aria-invalid={titleError !== undefined || undefined}
                    placeholder="Title (optional)"
                    autoComplete="off"
                    value={note.title ?? ""}
                    disabled={disabled}
                    onChange={(event) => onChange(updateNote(draft, ni, { title: event.target.value }))}
                  />
                  {titleError !== undefined && (
                    <p className="text-sm text-fg-danger" role="alert">
                      {titleError}
                    </p>
                  )}
                  <Textarea
                    name={`notes.${ni}.text`}
                    aria-label={`${label} text`}
                    aria-invalid={textError !== undefined || undefined}
                    rows={3}
                    placeholder="Anything worth remembering next time"
                    value={note.text ?? ""}
                    disabled={disabled}
                    onChange={(event) => onChange(updateNote(draft, ni, { text: event.target.value }))}
                  />
                  {textError !== undefined && (
                    <p className="text-sm text-fg-danger" role="alert">
                      {textError}
                    </p>
                  )}
                </div>
              );
            }}
          />
        </EmptyBoundary>
      </Card>
    </section>
  );
}
