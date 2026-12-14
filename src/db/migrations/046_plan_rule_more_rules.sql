-- Two more rules (decisions.md row 269): `disliked` (rated two or less, points
-- off) and `leftovers` (cook extra before a leftovers night). SQLite cannot
-- alter a check in place, so the table is rebuilt with the wider list, its
-- rows copied as they are. The limits (`cap`) become a list in the same row,
-- read from the old shape by the type's reader, so nothing here changes them.

CREATE TABLE plan_rule_new (
  type       TEXT PRIMARY KEY CHECK (type IN ('template', 'recent', 'running', 'cap', 'new', 'vegetarian', 'overdue', 'season', 'liked', 'shared', 'disliked', 'leftovers')),
  position   INTEGER NOT NULL,
  params     TEXT NOT NULL CHECK (json_valid(params)),
  enabled    INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

INSERT INTO plan_rule_new (type, position, params, enabled, updated_at) SELECT type, position, params, enabled, updated_at FROM plan_rule;

DROP TABLE plan_rule;

ALTER TABLE plan_rule_new RENAME TO plan_rule;
