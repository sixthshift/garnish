import { toast } from "@sixthshift/design-system/overlay";
import { getRouteApi, useRouter } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { useLayout } from "../../../lib/useLayout";
import { useOnline } from "../../../lib/useOnline";
import { NotebookBoard } from "../components/desktop/NotebookBoard";
import { EditNoteSheet } from "../components/EditNoteSheet";
import { NotebookList } from "../components/mobile/NotebookList";
import { newNote, useNotebookQueue } from "../components/notebookQueue";
import { applyChanges, type Note } from "../notebook";

const route = getRouteApi("/notebook");

/**
 * The household's notebook (decisions.md row 262): a scratch pad for anything
 * to do with the kitchen. Every write goes into this device's queue and is
 * sent from it (`useNotebookQueue`), so the page shows a change at once, with
 * or without a network, and the queue's count says what has not landed yet.
 * A deleted note can be brought back from the toast.
 */
export function NotebookPage() {
  const { notes: read, generation } = route.useLoaderData();
  const router = useRouter();
  const online = useOnline();
  const layout = useLayout();
  const onFlushed = useCallback(() => router.invalidate(), [router]);
  const { pending, waiting, push } = useNotebookQueue({ online, onFlushed, generation });
  const notes = useMemo(() => applyChanges(read ?? [], pending), [read, pending]);
  const [editing, setEditing] = useState<Note | null>(null);

  const add = (text: string) => push(newNote(text));

  const save = (note: Note, text: string) => {
    setEditing(null);
    if (text !== note.text) push({ kind: "save", id: note.id, text, at: new Date().toISOString() });
  };

  const remove = (note: Note) => {
    push({ kind: "delete", id: note.id, at: new Date().toISOString() });
    toast({
      intent: "neutral",
      title: "Note deleted",
      action: "Undo",
      onAction: () => push({ kind: "save", id: note.id, text: note.text, at: new Date().toISOString(), createdAt: note.createdAt }),
    });
  };

  const View = layout === "desktop" ? NotebookBoard : NotebookList;
  return (
    <>
      <View notes={notes} pending={waiting} unread={read === null} onAdd={add} onEdit={setEditing} onDelete={remove} />
      {editing && <EditNoteSheet note={editing} onSave={(text) => save(editing, text)} onCancel={() => setEditing(null)} />}
    </>
  );
}
