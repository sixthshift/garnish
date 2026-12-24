-- The house style's statements go.
--
-- `style_rule` (010) held the sentences a restyle read out to the model. The
-- method is a form now (054): code prints it, so the look is the printer's,
-- and the model's instructions are fixed in code. Nothing reads a statement,
-- so the table is dropped rather than kept with rows that do nothing.
--
-- What the household wrote is not converted: a sentence has no setting to
-- become. It is still in the copy of the database the migrator takes into
-- `backups/` before this runs. The statements were matched by text on every
-- seed, never recorded in `seed_batch`, so there is no batch to remove.

DROP TABLE style_rule;
