-- The household said to buy this line. A food with a check-in that is due is
-- probably in the cupboard, so its line waits in the list's "Check the
-- cupboard" until someone says: out of it (`wanted`), and the line is one to
-- buy in its aisle, or have it, and the food's clock starts again. An untick
-- says it too: a line taken back out of the trolley, or pulled back from what
-- was left off, is one to buy.

ALTER TABLE shopping_item ADD COLUMN wanted INTEGER NOT NULL DEFAULT 0 CHECK (wanted IN (0, 1));
