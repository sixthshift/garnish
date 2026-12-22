-- A food's picture, so the household can tell what it is buying: the name of a
-- file in images/foods/, `<uuid>.<ext>`, as a recipe's photo is in images/.
-- NULL: no picture.

ALTER TABLE food ADD COLUMN image TEXT;
