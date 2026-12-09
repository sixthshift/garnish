import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { Page } from "../../../../components/Page";
import { NotebookHeader } from "../NotebookHeader";
import { NoteCard } from "../NoteCard";
import { NoteForm } from "../NoteForm";
import { ADD_PLACEHOLDER, EMPTY_TEXT, type NotebookViewProps, UNREAD_TEXT } from "../notebookView";

/**
 * A desktop's notebook (decisions.md row 262): the box to jot in down the
 * left, and the notes as cards in as many columns as the width holds (row
 * 207), newest first along each row.
 */
export function NotebookBoard({ notes, pending, unread, onAdd, onEdit, onDelete }: NotebookViewProps) {
  return (
    <Page width="full">
      <NotebookHeader pending={pending} />
      {unread && <Message intent="warning">{UNREAD_TEXT}</Message>}
      <div className="grid grid-cols-[20rem_minmax(0,1fr)] items-start gap-6">
        <NoteForm label="New note" placeholder={ADD_PLACEHOLDER} submitLabel="Add note" rows={5} onSubmit={onAdd} />
        {notes.length === 0 ? (
          <Muted as="p">{EMPTY_TEXT}</Muted>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] items-start gap-4" aria-label="Notes">
            {notes.map((note) => (
              <li key={note.id}>
                <NoteCard note={note} onEdit={() => onEdit(note)} onDelete={() => onDelete(note)} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Page>
  );
}
