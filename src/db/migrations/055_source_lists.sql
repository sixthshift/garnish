-- What the author's recipe said it needs and how it keeps, kept with its parts.
--
-- A restyle writes `recipe.equipment` and `recipe.keeping` afresh (054), and
-- `source_parts` (037) keeps only parts, so a restore had nothing to put back
-- and emptied both, a line the household had typed by hand included.
-- `recipe.source_lists` keeps the two as they stood:
--
--   { "equipment": ["a Dutch oven"], "keeping": ["Three days in the fridge."] }
--
-- Written on the first restyle and cleared by a restore, as `source_parts` is.
-- A recipe restyled before this has none: its next restyle writes it, and a
-- restore before that leaves the two lists as they are.

ALTER TABLE recipe ADD COLUMN source_lists TEXT;
