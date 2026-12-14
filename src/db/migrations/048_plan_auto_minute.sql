-- Planning on its own is set to a time of day, not an hour (decisions.md row
-- 272): the minute beside the hour, on the hour until set.

ALTER TABLE plan_auto ADD COLUMN minute INTEGER NOT NULL DEFAULT 0 CHECK (minute BETWEEN 0 AND 59);
