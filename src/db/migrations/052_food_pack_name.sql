-- What a shop calls a size: "a head of garlic is 10 cloves", "a bunch of thyme
-- is 25 sprigs". With a name, the list says "3 heads" where it would say
-- "3 x 10 cloves". Empty: the size is said by its amount, "2 x 250 g".

ALTER TABLE food_pack ADD COLUMN name TEXT NOT NULL DEFAULT '';
