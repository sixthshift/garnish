-- The model's planner goes (decisions.md row 264): the week is planned by the
-- household's rules alone (`plan_rule`, 043).
--
-- `planner_rule`, the planner guide's statements read out to the model, is
-- dropped: the rules were built afresh rather than converted (row 264), and a
-- sentence has no rule to become. `ai_setting` loses the `planner` use: its
-- row, if one was chosen, is deleted and the check narrowed, rebuilt the way
-- 034 widened it, since SQLite cannot alter a check in place.

DROP TABLE planner_rule;

CREATE TABLE ai_setting_new (
  use        TEXT PRIMARY KEY CHECK (use IN ('import', 'restyle', 'cook')),
  model      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

INSERT INTO ai_setting_new (use, model, updated_at) SELECT use, model, updated_at FROM ai_setting WHERE use != 'planner';

DROP TABLE ai_setting;

ALTER TABLE ai_setting_new RENAME TO ai_setting;
