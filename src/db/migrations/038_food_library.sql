-- The household's corrections of how its foods meet the library (decisions.md
-- row 233). The library matches a food to an entry by its names; when it
-- matches wrongly, or not at all, Settings › Foods links the food to the
-- right entry, or to none, and the link wins over the names.
--
-- One row a food, only where the household has said something. `entry` is a
-- library slug (the library is code, not a table, so nothing references it),
-- or NULL for "this food is about nothing in the library". A row whose entry
-- the library no longer has is passed over, and the food is matched by its
-- names again. The food cascades: a deleted or merged-away food's link goes
-- with it.

CREATE TABLE food_library (
  food_id  TEXT PRIMARY KEY REFERENCES food(id) ON DELETE CASCADE,
  entry    TEXT
);
