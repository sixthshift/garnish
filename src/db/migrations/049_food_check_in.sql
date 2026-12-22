-- Check-ins: after a food is got, the shopping list assumes it is in the house
-- for a while. `check_in` is how long (NULL: listed every time, as before;
-- 'never': always assumed) and `last_got_at` is when it was last ticked off
-- the list or said to be in the house. The next check-in is worked out from
-- the two and never stored.
--
-- On hand was the one length there was: `skip_shopping = 1` becomes 'never'
-- and the column goes, so the fact has one home.

ALTER TABLE food ADD COLUMN check_in TEXT CHECK (check_in IN ('2w', '1m', '3m', '6m', 'never'));
ALTER TABLE food ADD COLUMN last_got_at TEXT;

UPDATE food SET check_in = 'never' WHERE skip_shopping = 1;

ALTER TABLE food DROP COLUMN skip_shopping;
