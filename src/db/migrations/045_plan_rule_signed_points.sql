-- A rule's points are signed (decisions.md row 268): a broken rule's cost is
-- stored as the negative number it counts as, under `points`, the key the
-- extras already use, rather than as a positive `penalty` the screen put a
-- minus before. A row stored before penalties had none and keeps its default.

UPDATE plan_rule
SET params = json_remove(json_set(params, '$.points', -json_extract(params, '$.penalty')), '$.penalty')
WHERE json_type(params, '$.penalty') IN ('integer', 'real');
