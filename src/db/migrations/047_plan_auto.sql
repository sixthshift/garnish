-- Planning on its own (decisions.md row 272): the household's setting, one
-- row, and the weeks it suggested, one row a week, until they are added or
-- their week arrives.
--
-- `plan_auto.last_monday` is the week the last run planned, so a run is never
-- made twice and a server down at the set hour catches up when it starts.
-- `plan_suggestion` is kept apart from `meal_plan_entry` so a week suggested
-- and never cooked from is never read as eaten.

CREATE TABLE plan_auto (
  id          INTEGER PRIMARY KEY CHECK (id = 1),
  enabled     INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0, 1)),
  weekday     INTEGER NOT NULL DEFAULT 6 CHECK (weekday BETWEEN 1 AND 7),
  hour        INTEGER NOT NULL DEFAULT 9 CHECK (hour BETWEEN 0 AND 23),
  time_zone   TEXT NOT NULL DEFAULT 'UTC',
  last_monday TEXT CHECK (last_monday IS NULL OR last_monday GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE plan_suggestion (
  monday     TEXT PRIMARY KEY CHECK (monday GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  nights     TEXT NOT NULL CHECK (json_valid(nights)),
  lines      TEXT NOT NULL CHECK (json_valid(lines)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
