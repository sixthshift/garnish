-- The notebook (decisions.md row 262): the household's scratch pad, free-text
-- notes about anything to do with the kitchen, kept until someone deletes one.
--
-- One notebook, as there is one shopping list: no owner, no notebook table.
-- A note is its text and its two stamps, nothing else; it links to no recipe,
-- food or day on purpose. `id` is made by the device that wrote the note, so a
-- note written offline keeps its id when it lands, and writing it again (a
-- replay, an edit) is the same row. `updated_at` is the device's stamp of the
-- edit, not the server's: an older edit arriving after a newer one is ignored,
-- so the later edit wins wherever either was made.

CREATE TABLE notebook_note (
  id         TEXT PRIMARY KEY,
  text       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX notebook_note_created_at ON notebook_note(created_at);
