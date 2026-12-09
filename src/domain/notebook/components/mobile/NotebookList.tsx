import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { Page } from "../../../../components/Page";
import { SwipeRow } from "../../../../components/ui/SwipeRow";
import { NotebookHeader } from "../NotebookHeader";
import { NoteCard } from "../NoteCard";
import { NoteForm } from "../NoteForm";
import { ADD_PLACEHOLDER, EMPTY_TEXT, type NotebookViewProps, UNREAD_TEXT } from "../notebookView";

/**
 * A phone's notebook (decisions.md row 262): the box to jot in at the top,
 * then the notes, newest first, one under another. A note swiped left is
 * deleted, a shortcut for its menu's Delete note (row 208).
 */
export function NotebookList({ notes, pending, unread, onAdd, onEdit, onDelete }: NotebookViewProps) {
  return (
    <Page width="focus" className="gap-4">
      <NotebookHeader pending={pending} />
      {unread && <Message intent="warning">{UNREAD_TEXT}</Message>}
      <NoteForm label="New note" placeholder={ADD_PLACEHOLDER} submitLabel="Add note" rows={2} onSubmit={onAdd} />
      {notes.length === 0 ? (
        <Muted as="p">{EMPTY_TEXT}</Muted>
      ) : (
        <ul className="flex flex-col gap-2" aria-label="Notes">
          {notes.map((note) => (
            <li key={note.id}>
              <SwipeRow left={{ label: "Delete", tone: "stop", onSwipe: () => onDelete(note) }}>
                <NoteCard note={note} onEdit={() => onEdit(note)} onDelete={() => onDelete(note)} />
              </SwipeRow>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
