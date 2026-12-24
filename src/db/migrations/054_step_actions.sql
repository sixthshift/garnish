-- The method as a form. A step may hold the list of actions it is made of
-- instead of sentences: one thing done each, with its heat, cue, time, the
-- rows it uses and its notes as fields (src/domain/recipes/form/action.ts):
--
--   [ { "say": "Sear the beef", "heat": "high", "time": "30 seconds", ...,
--       "uses": [ { "ingredientId": "<ingredient id>", "portion": "" } ],
--       "notes": [ { "kind": "warning", "text": "..." } ] } ]
--
-- NULL is a step still in its author's words. A step with actions keeps ''
-- in `text` and `summary`: its words are printed from the actions whenever the
-- recipe is read, so they have one home and a change to the printer shows at once.
--
-- `equipment` is the special gear a recipe needs and `keeping` how long it
-- keeps, each a JSON list of strings, empty when nothing is said.

ALTER TABLE step ADD COLUMN actions TEXT;

ALTER TABLE recipe ADD COLUMN equipment TEXT NOT NULL DEFAULT '[]';
ALTER TABLE recipe ADD COLUMN keeping TEXT NOT NULL DEFAULT '[]';
