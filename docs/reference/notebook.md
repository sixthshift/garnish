# Notebook

The household's scratch pad: one list of free-text notes, newest first, each linked to nothing. How a note travels from a phone to the server, and what happens to it across a restore, is explained in [How Garnish runs](../design/runtime.md#the-notebooks-queue). For a household's own check that a note has landed, see [Can the household see my note?](../guides/notebook.md).

## Table

`notebook_note` (`042_notebook.sql`), declared in `src/db/models/notebook/schema.ts`. One notebook, as there is one shopping list: no owner and no notebook table.

| Column | |
|---|---|
| `id` | Text, made by the device that wrote the note (`randomUuid`), so a note written offline keeps its id when it lands and a replayed write is the same row. |
| `text` | Trimmed at its ends, line breaks kept. 1 to 4000 characters (`NOTE_MAX_LENGTH`); an empty one is refused with "A note needs some text". Web addresses are drawn as links (`noteParts`). |
| `created_at` | When the note was first written, by the device's clock. Orders the list, newest first, with ties by `id` (`byNewest`). Index `notebook_note_created_at`. |
| `updated_at` | The device's stamp of the last edit, not the server's. |

A backup carries every note (`notebook: { id, text, createdAt, updatedAt }[]`, [Backup](backup.md)). A change still waiting on a device is not in it.

## Writes

Repository `src/db/models/notebook/repo.ts`, server functions `src/api/rpc/notebook.ts`, model `src/domain/notebook/notebook/`.

| Server function | Input | Behaviour |
|---|---|---|
| `listNotes` (GET) | — | Every note, newest first. |
| `saveNote` (POST) | `{ id, text, at, createdAt? }` (`saveNoteSchema`) | A new `id` is inserted with `created_at = createdAt ?? at` and `updated_at = at`. A known `id` takes the new text only when its stored `updated_at < at`; otherwise it keeps what it has. Sending the same write twice changes nothing. Returns the note as stored. |
| `deleteNote` (POST) | `{ id }` | Deletes the row. A note already gone answers `{ deleted: false }`, not an error. |

- The later edit wins by the devices' clocks, whichever device sends last. Two devices whose clocks disagree can keep the earlier wording.
- A delete carries no stamp to compare. A save that arrives after it, for the same `id`, inserts the note again.
- `createdAt` is sent only by **Undo** after a delete, so the note returns to its place in the list.

## The queue on the device

Every save and delete goes into the queue first, online or not, and is sent from it (`src/domain/notebook/components/notebookQueue.ts`). The Notebook page and "jot …" or "note …" in **Plan, add or find** share one queue.

| | |
|---|---|
| Storage key | `localStorage` `garnish.outbox.notebook` (`NOTEBOOK_QUEUE_KEY`) |
| Restore generation seen | `garnish.outbox.notebook.generation` (`NOTEBOOK_GENERATION_KEY`), kept apart from the shopping list's `garnish.outbox.generation`; see [After a restore](#after-a-restore) |
| One change a note | `queueChange` replaces anything pending for the same `id` and puts the change last |
| Shown at once | `applyChanges` draws the last read with every pending change applied |
| Sent | On each change while online, on mount, on coming back online and on window `focus` while online. One flush at a time. |
| Sending | `flushOutbox` from `src/lib/outbox.ts`, oldest first: a network failure, a 5xx, 408 or 429 keeps that change and everything after it; any other 4xx drops it and carries on |
| After a send | Sent or dropped changes leave the queue only once the page has read the notes again; a note changed again meanwhile keeps its newer change |
| Badge | `waitingLabel`: "1 change waiting", "3 changes waiting", counted only while offline or after a failed send |
| No storage | The queue lasts as long as the page |

The shared rules for both queues are in [PWA › The queues](pwa.md#the-queues).

## After a restore

How a restore is detected, and what each result does to a queue, is in [Backup › After a restore](backup.md#after-a-restore). For the notebook queue, the number it last saw is stored under `garnish.outbox.notebook.generation`, and it is compared with:

- the one the Notebook page's loader read (`src/domain/notebook/routes/notebook.ts`), on mount, before the first flush;
- the server's, read again before every flush (`flush` in `notebookQueue.ts`);
- the server's, read before "jot …" adds its note (`queue.catchUp()` in `src/app/components/command/useCommands.ts`), so the jotted note is pushed after any older changes are dropped and is sent.

On a Notebook page left open through a restore, the loader's number is the old one, so nothing is checked until the next flush. The first note added or edited there afterwards joins the queue, and the check before its send (`adopt`) drops the whole queue, that note included, with the message below. Notes written after that are sent as usual. "Jot …" checks first, so its note is kept when the server can be reached.

The device that ran the restore clears its queue without a message, then reads and stores the new number (`clearOutbox` in `src/app/features/settings/components/tabs/BackupTab.tsx`).

## Messages

| When | Message |
|---|---|
| A note deleted | "Note deleted", with **Undo** |
| A note jotted from **Plan, add or find** | "Added “…” to the notebook" |
| A queue dropped after a restore | "The notebook was restored from a backup, so the changes waiting on this device were dropped" |

The checks that hold this behaviour are in [Checks › Notebook](../development/checks.md#notebook).
