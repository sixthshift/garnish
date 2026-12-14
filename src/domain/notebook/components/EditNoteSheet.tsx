import { Sheet } from "../../../components/ui/Sheet";
import type { Note } from "../notebook";
import { NoteForm } from "./NoteForm";

/** Editing one note, in a sheet: up from the bottom on a phone, in from the right on a desktop. */
export function EditNoteSheet({ note, onSave, onCancel }: { note: Note; onSave: (text: string) => void; onCancel: () => void }) {
  return (
    <Sheet open onOpenChange={(open) => !open && onCancel()} size="sm" closable aria-label="Edit note">
      <Sheet.Header>
        <h2 className="text-base font-medium">Edit note</h2>
      </Sheet.Header>
      <Sheet.Body>
        {/* Keyed on the note: the board stays usable behind the sheet, and another note pressed while it is open must start afresh, not save this one's text over it. */}
        <NoteForm key={note.id} initial={note.text} label="Note" submitLabel="Save note" rows={6} autoFocus keep onSubmit={onSave} onCancel={onCancel} />
      </Sheet.Body>
    </Sheet>
  );
}
