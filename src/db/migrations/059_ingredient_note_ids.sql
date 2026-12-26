-- The recipe's notes an ingredient line points at, a JSON list of recipe_note
-- ids: "see the note on choosing the corn". NULL is none. A step's action
-- points the same way from inside `step.actions`, as `noteIds`. Neither is a
-- foreign key: a save keeps only the ids of notes the recipe has.

ALTER TABLE ingredient ADD COLUMN note_ids TEXT;
