-- A line the list leaves out: its food is assumed to be in the house (the
-- food's check-in has not come round), so it is stored ticked, with its amount
-- and its dishes, and drawn only as a name under the list until the household
-- pulls it back. `assumed` says which ticked lines those are; the rest are in
-- the trolley.
--
-- `got_before` is a tick's undo. Ticking a line stamps its food's
-- `last_got_at`, and a tick that was a slip must not hide the food for six
-- months, so the line keeps what the food said before: the date, '' for none,
-- NULL when this line's tick stamped nothing. An untick puts it back.

ALTER TABLE shopping_item ADD COLUMN assumed INTEGER NOT NULL DEFAULT 0 CHECK (assumed IN (0, 1));
ALTER TABLE shopping_item ADD COLUMN got_before TEXT;

-- An on-hand food's ticked line was on the list to see, not to buy: it is assumed.
UPDATE shopping_item SET assumed = 1
WHERE ticked = 1 AND food_id IN (SELECT id FROM food WHERE check_in = 'never');
