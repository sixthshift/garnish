-- The seeded metric units get their standard links (unit.standard_quantity of
-- unit.standard_unit_id), so 500 g and 1 kg of one food join on the shopping
-- list and a teaspoon converts to a tablespoon through millilitres. A new
-- database has them from the seed (src/db/seed/units.ts); this fills them in
-- for an existing one. Only a unit still called by its seeded name, with no
-- link of its own, and whose base unit is still here is touched: a link the
-- household set is kept. Names compare case-insensitively (COLLATE NOCASE).

UPDATE unit
SET standard_quantity = (
      CASE lower(unit.name)
        WHEN 'kilogram' THEN 1000
        WHEN 'litre' THEN 1000
        WHEN 'teaspoon' THEN 5
        WHEN 'tablespoon' THEN 20
        WHEN 'cup' THEN 250
        WHEN 'ounce' THEN 28.35
        WHEN 'pound' THEN 453.6
      END),
    standard_unit_id = (
      SELECT base.id FROM unit AS base
      WHERE base.name = CASE lower(unit.name)
        WHEN 'kilogram' THEN 'gram'
        WHEN 'litre' THEN 'millilitre'
        WHEN 'teaspoon' THEN 'millilitre'
        WHEN 'tablespoon' THEN 'millilitre'
        WHEN 'cup' THEN 'millilitre'
        WHEN 'ounce' THEN 'gram'
        WHEN 'pound' THEN 'gram'
      END)
WHERE lower(unit.name) IN ('kilogram', 'litre', 'teaspoon', 'tablespoon', 'cup', 'ounce', 'pound')
  AND unit.standard_unit_id IS NULL
  AND EXISTS (
    SELECT 1 FROM unit AS base
    WHERE base.name = CASE lower(unit.name)
      WHEN 'kilogram' THEN 'gram'
      WHEN 'litre' THEN 'millilitre'
      WHEN 'teaspoon' THEN 'millilitre'
      WHEN 'tablespoon' THEN 'millilitre'
      WHEN 'cup' THEN 'millilitre'
      WHEN 'ounce' THEN 'gram'
      WHEN 'pound' THEN 'gram'
    END);
