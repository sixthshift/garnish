-- The planner's rules (decisions.md rows 264 and 265): one row a type, its
-- settings, on or off, and its place in the order.
--
-- The type is the key: the catalogue is fixed in code, the household sets a
-- rule and never writes one, so there is one row per type, forever. `params`
-- is the type's settings as JSON, validated by the type's own schema on every
-- read and write (`planRuleSchema`); a row that no longer reads is put back to
-- its default rather than failing the week. A type with no row is its
-- default: nothing is seeded, and a type added in a later release takes its
-- place without a migration. `position` orders the must rules, the only ones
-- an order changes, and is not unique, as a reorder rewrites every row in one
-- transaction.
--
-- The planner guide's `planner_rule` stays until the model's planner goes
-- (M54.8), since it is what that planner reads.

CREATE TABLE plan_rule (
  type       TEXT PRIMARY KEY CHECK (type IN ('template', 'recent', 'running', 'cap', 'new', 'vegetarian', 'overdue', 'season', 'liked', 'shared')),
  position   INTEGER NOT NULL,
  params     TEXT NOT NULL CHECK (json_valid(params)),
  enabled    INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
