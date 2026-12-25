-- A food becomes an ingredient definition, which is what it is: an ingredient
-- defined once, that a recipe's lines (`ingredient`) and the shopping list
-- point at. Names only; no row is added, dropped or given a new id.
--
-- SQLite rewrites the foreign keys, checks and unique constraints that name a
-- renamed table or column. It keeps an index's own name, so those are remade.

DROP INDEX food_aisle_id;
DROP INDEX food_recipe_id;
DROP INDEX ingredient_food_id;
DROP INDEX shopping_item_food_id;
DROP INDEX alternative_item_food_id;
DROP INDEX food_conversion_food_id;
DROP INDEX food_conversion_unit_id;
DROP INDEX food_conversion_to_unit_id;
DROP INDEX food_pack_food_id;
DROP INDEX food_pack_unit_id;

ALTER TABLE food RENAME TO ingredient_definition;
ALTER TABLE food_conversion RENAME TO definition_conversion;
ALTER TABLE food_pack RENAME TO definition_pack;
ALTER TABLE food_library RENAME TO definition_library;

ALTER TABLE ingredient RENAME COLUMN food_id TO definition_id;
ALTER TABLE shopping_item RENAME COLUMN food_id TO definition_id;
ALTER TABLE alternative_item RENAME COLUMN food_id TO definition_id;
ALTER TABLE definition_conversion RENAME COLUMN food_id TO definition_id;
ALTER TABLE definition_pack RENAME COLUMN food_id TO definition_id;
ALTER TABLE definition_library RENAME COLUMN food_id TO definition_id;

CREATE INDEX ingredient_definition_aisle_id ON ingredient_definition(aisle_id);
CREATE INDEX ingredient_definition_recipe_id ON ingredient_definition(recipe_id);
CREATE INDEX ingredient_definition_id ON ingredient(definition_id);
CREATE INDEX shopping_item_definition_id ON shopping_item(definition_id);
CREATE INDEX alternative_item_definition_id ON alternative_item(definition_id);
CREATE INDEX definition_conversion_definition_id ON definition_conversion(definition_id);
CREATE INDEX definition_conversion_unit_id ON definition_conversion(unit_id);
CREATE INDEX definition_conversion_to_unit_id ON definition_conversion(to_unit_id);
CREATE INDEX definition_pack_definition_id ON definition_pack(definition_id);
CREATE INDEX definition_pack_unit_id ON definition_pack(unit_id);

-- A cooking session keeps its swaps as JSON, taken ones in `adjustments` and
-- offered ones in each message's `offers`: their `food` is `definition` too.

UPDATE cook_session
SET adjustments = (
  SELECT json_group_array(json(
    CASE WHEN json_type(value, '$.food') IS NULL THEN value
    ELSE json_remove(json_set(value, '$.definition', json_extract(value, '$.food')), '$.food') END))
  FROM json_each(cook_session.adjustments)
)
WHERE adjustments <> '[]';

UPDATE cook_session
SET messages = (
  SELECT json_group_array(json(
    CASE WHEN json_type(message.value, '$.offers') IS NULL THEN message.value
    ELSE json_set(message.value, '$.offers', json((
      SELECT json_group_array(json(
        CASE WHEN json_type(offer.value, '$.food') IS NULL THEN offer.value
        ELSE json_remove(json_set(offer.value, '$.definition', json_extract(offer.value, '$.food')), '$.food') END))
      FROM json_each(message.value, '$.offers') AS offer))) END))
  FROM json_each(cook_session.messages) AS message
)
WHERE messages <> '[]';
