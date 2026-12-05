-- How many times the household's data has been replaced by a restore. One
-- row, bumped in the same transaction as the restore itself. Every device
-- reads it before replaying its queued shopping changes: a queue made before a
-- restore names lines the restore replaced, so a device that sees the number
-- change drops its queue instead of replaying it onto the restored list.
--
-- Not the household's data: a backup leaves it out, and a restore counts on.

CREATE TABLE restore_generation (
  id          INTEGER PRIMARY KEY CHECK (id = 1),
  generation  INTEGER NOT NULL DEFAULT 0
);

INSERT INTO restore_generation (id, generation) VALUES (1, 0);
