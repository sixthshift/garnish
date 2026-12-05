-- When a plan entry's ingredients went on the shopping list, so "Add this week
-- to the shopping list" pressed twice adds each meal once. NULL: not added yet.
--
-- On the entry rather than on the list's sources, because the list forgets:
-- once the household shops and clears the ticked lines, the sources go with
-- them, and a week added again would buy everything a second time. Adding the
-- week skips an entry with a stamp unless the household asks to add it again;
-- an entry replaced by another (Home's Swap) is a new row with none.

ALTER TABLE meal_plan_entry ADD COLUMN added_to_list_at TEXT;
