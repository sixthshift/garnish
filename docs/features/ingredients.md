# How garnish reads an ingredient line

A walkthrough of garnish's ingredient reader for someone who has to read, run or change it: how a line such as "200 g spring onions, thinly sliced" becomes an amount, a unit, a food and a note, and how that row is written back out as a line. [reference › Data model](../reference/data-model.md#data-model) and [reference › Persistence rules](../reference/persistence.md#persistence-rules) are the reference, and [decisions.md](../decisions.md) rows 47, 121, 127, 220, 221 and 222 record why it was built this way. This page explains how it works. How a whole page becomes a recipe is in [import.md](import.md); how the optional model takes part is in [ai.md](ai.md); the MCP connector, which writes recipes as lines, is in [mcp.md](mcp.md).

Each section describes the idea in plain words first and then points to the code. Every reading shown below was captured by running the real parser against a fresh database with the 755 starter foods and the 15 seeded units, the vocabulary a new install starts with.

---

## 1. The idea in one paragraph

A recipe writes an ingredient as one line of text. To scale it, shop for it or link it to a step, garnish needs to know which parts of the line are the **amount**, the **unit** and the **food**, and it keeps whatever else the line says as a **note**. garnish does not try to understand the sentence. It already holds a list of every unit and food the household uses, with their plurals and other names, so reading a line is a matter of looking things up: take the number off the front, see whether the next word is a known unit, then find the longest known food name the rest starts with. Everything after a comma, and anything in brackets, is the note. When a word is not in the list, the reader says so and leaves the decision to whoever called it: a person on a review screen, or a fixed rule in the connector. The reader never creates anything itself, and the line as written is always kept.

Everything below is detail on that paragraph.

---

## 2. What is involved

```
 "200 g spring onions, thinly sliced"
        │
        ▼
 ┌──────────────┐   ┌────────────┐   ┌──────────────────┐
 │ the amount   │──▶│ the unit   │──▶│ the food and     │──▶  a parsed line
 │ 200          │   │ g = gram   │   │ the note         │     (nothing saved yet)
 └──────────────┘   └────────────┘   └──────────────────┘
                          ▲                   ▲
                          │                   │
                    unit table           food table
               (name, plural, abbrev.)  (name, plural, other names)
        │
        ▼
 the caller decides: keep the match, create a new food or unit, or keep the line as text
        │
        ▼
 an ingredient row ──▶ written back out as a line for the recipe page, the connector, the editor
```

| What | In plain words | In the code |
|---|---|---|
| **The line** | What the recipe says, as typed or as a web page had it. Always kept, whatever the reader made of it. | `originalText`, the `original_text` column |
| **The vocabulary** | The household's units and foods: every name, plural and other name (alias) each answers to. | The `unit` and `food` tables (`src/db/models/unit/`, `src/db/models/food/`); the types in `src/domain/recipes/reference/` |
| **The reader** | Takes a line apart against the vocabulary. Pure: no database, no network, nothing created. | `parseIngredient` in `src/domain/recipes/ingredient/`, built from `parseQuantity`, `parseUnit` and `parseFood` |
| **The review** | Turns a reading into a row a person or a rule decides on. | `reviewRow`, `rowStatus`, `rowCommit` in `bulkIngredients.ts` |
| **The writer** | Turns a stored row back into a line. | `formatIngredient` and `inflectIngredient` in `format.ts` |

### Where the vocabulary comes from

A new database starts with some 750 foods in twelve aisles (`src/db/seed/foods.ts`, decisions.md row 121) and fifteen units (`DEFAULT_UNITS` in `src/domain/recipes/reference/units.ts`, which the seed writes once per database, decisions.md row 239). The foods were drawn from the ingredient lines of about 2,000 recipes on Australian and British sites. Three choices in that list matter to the reader:

- **Names are lower case and Australian**: "spring onion", "capsicum", "caster sugar". The US and UK words are aliases: "spring onion" also answers to "scallion", "scallions", "green onion" and three more.
- **An alias is matched exactly**, so a countable alias lists its plural too ("persian cucumber", "persian cucumbers").
- **A compound is its own food whenever its head is one.** The reader keeps the longest name a line starts with, so if only "lemon" existed, "lemon juice" would read as a lemon and the juice would be lost. Lemon juice, garlic powder and egg yolk are therefore foods of their own.

The household adds, renames and merges foods in Settings › Foods, and every reading uses the tables as they are at that moment.

---

## 3. One line, end to end

Take "200 g spring onions, thinly sliced", the example the MCP connector's instructions give a model.

### Stage 1: the amount

`parseQuantity` reads a number off the front of the line and hands back the rest.

```
"200 g spring onions, thinly sliced"
 ───
 quantity 200, quantityMax null, fixed false
 rest: "g spring onions, thinly sliced"
```

It understands whole numbers and decimals (`200`, `1.5`), fractions (`1/2`), mixed numbers (`1 1/2`, `1½`), the eighteen single-character fraction glyphs (`½`, `⅓`, `¾` …), "a" or "an" as one, a range (section 4) and a leading `=` for a fixed amount (section 4). A line with no amount at the front ("salt, to taste") passes through untouched with no quantity.

### Stage 2: the unit

`parseUnit` compares the start of the rest with every unit's name, plural and abbreviation, ignoring case, and keeps the **longest** that fits and ends at a word boundary. Here `g` is the abbreviation of `gram`.

```
"g spring onions, thinly sliced"
 ─
 unit gram (unitText "g")
 rest: "spring onions, thinly sliced"
```

A short list of extra spellings the seeded units do not carry is built in (`UNIT_ALIASES`: `tbs`, `tblsp`, `gr`, `mls`, and `T` and `t`). Those are matched with case, because American shorthand writes a capital `T` for tablespoon and a small `t` for teaspoon:

| Line | Unit |
|---|---|
| `1 T sugar` | tablespoon |
| `1 t salt` | teaspoon |
| `12 oz. chicken` | ounce (the full stop belongs to the abbreviation) |

If a line has no amount and the only thing left after a unit word is nothing at all, the word is kept for the food instead, since a unit with nothing to measure says nothing.

An "of" straight after a unit is dropped: "2 cloves of garlic" is 2 cloves, garlic.

### Stage 3: the food and the note

`parseFood` first lifts out anything in brackets and splits the rest at the first comma. What comes after the comma is note; what comes before it is the **head**, where the food is looked for.

```
"spring onions, thinly sliced"
 ─────────────  ─────────────
 head           tail → note
```

It then compares the start of the head with every food's name, plural and aliases, ignoring case, and keeps the **longest** match. "spring onions" is the plural of the food `spring onion`.

```
 food spring onion, foodText "" (nothing left over)
 note "thinly sliced"
```

### What comes out

```json
{ "quantity": 200, "quantityMax": null, "fixed": false,
  "unit": "gram", "unitText": "g",
  "food": "spring onion", "foodText": "",
  "note": "thinly sliced",
  "originalText": "200 g spring onions, thinly sliced" }
```

(`unit` and `food` are the full rows; their names are shown here.) `unitText` and `foodText` are the words the reader could not place. They are empty when everything matched; when something did not match they carry the words a new unit or food would be named from.

### Written back out

`formatIngredient` builds a line from the row, not from the text: the amount, the unit as the unit row says to show it (`gram` is shown by its abbreviation), the food in the number the amount calls for, and the note after a comma.

```
200 g spring onions, thinly sliced
```

Here it reads exactly as it was written. Section 6 covers when it does not.

---

## 4. Harder lines

Each of these was read by the real parser against the starter vocabulary.

### A range

A recipe that says "5-6 tbsp" means either, and before row 220 the upper number was silently dropped. The reader now keeps both: `quantity` is the lower bound and `quantityMax` the upper. It accepts a hyphen, an en or em dash, or "to", with or without spaces, around any amount it can read.

| Line | quantity | quantityMax | Written back |
|---|---|---|---|
| `5-6 tbsp olive oil` | 5 | 6 | `5–6 tbsp olive oil` |
| `1½ to 2 cups chicken stock` | 1.5 | 2 | `1½–2 cups chicken stock` |
| `6-5 tbsp olive oil` | 6 | null | `6 tbsp olive oil` |

A "range" whose second number is not larger than the first keeps the first and drops the second, as before ranges were kept. A range is written with an en dash, and its upper bound decides the plural ("1–2 limes").

### A fixed amount

A leading `=` (borrowed from Cooklang) marks an amount that does not change when the recipe is scaled: one egg for the egg wash, however many the recipe serves.

```
"=1 tsp salt"  →  quantity 1, fixed true, unit teaspoon, food salt
```

The `=` is not written back; the flag is stored on the row (`ingredient.fixed`) and the editor shows it.

### An "or"

The reader keeps the first food and puts the alternative in the note, so no word is lost (row 221).

| Line | Food | Note |
|---|---|---|
| `2 tbsp butter or margarine` | butter | or margarine |
| `2 tbsp chilli sauce or sriracha` | chilli sauce | or sriracha |
| `1/4 tsp onion or garlic powder` | onion | or garlic powder |

The third is wrong: the recipe means onion powder or garlic powder, with the noun shared. The benchmark (section 8) lists it as a known miss. A structured alternative, with its own amount, is a separate feature added in the editor ([reference › Data model](../reference/data-model.md#data-model), row 199); the reader does not create one.

### A size with no unit

"2 large onions, diced": `large` is not a unit and "large onions" is not a food, so on the first pass the reader finds nothing. It then tries once more without the first word (the **backtrack**): an amount, no unit and no food suggests the word in the unit's place is a unit the household does not have. "onions" is then a food.

```
"2 large onions, diced"
   quantity 2, unit none, unitText "large"
   food onion, note "diced"
```

The reader proposes `large` as a possible new unit. What happens next depends on the caller:

- On a review screen the row shows as **Review** until a person decides. If they decline the unit, the word moves to the front of the note so it is not lost (`keptWord`, row 221): the row is saved as `2 onions, large, diced`.
- Through the MCP connector the same thing happens without asking: food onion, note "large, diced".
- On an unattended import save the same happens: no unit is made, and the row is saved as `2 onions, large, diced` (see section 5).

The backtrack drops one word only, and only keeps the result when what is left is a known food.

### A qualifier the food's name already contains, and a synonym

When an alias contains the whole of the food's own name plus extra words, those extra words are a description of the food and go to the note. When an alias does not contain the name, it is just another name for the same thing and adds nothing (row 221).

| Line | Matched through | Food | Note | Written back |
|---|---|---|---|---|
| `4 ripe tomatoes` | alias "ripe tomatoes" | tomato | ripe | `4 tomatoes, ripe` |
| `lime wedges, to serve` | alias "lime wedges" | lime | wedges, to serve | `limes, wedges, to serve` |
| `12 Thai basil leaves` | name "thai basil", "leaves" left over | thai basil | leaves | `12 thai basil, leaves` |
| `4 chicken thigh fillets` | name "chicken thigh", "fillets" left over | chicken thigh | fillets | `4 chicken thighs, fillets` |

Words left over after the match (`leaves`, `fillets`) also lead the note. This is the rule that a matched food keeps every word the line gave it.

### An alias that misleads

Aliases are matched as whole phrases, and the longest wins. Occasionally a long alias catches a line it was not meant for:

```
"1 chicken or beef stock cube"
   alias "chicken or beef stock" of chicken stock matches
   food chicken stock, note "or beef, cube"
   written back: "1 chicken stock, or beef, cube"
```

The intended food is the stock cube. The benchmark records this as a known miss. Because the alias contains the whole name "chicken stock", the qualifier rule above treats "or beef" as a description and keeps it in the note, which is why nothing is lost but the line reads oddly.

### Two amounts for one quantity

Many sites give metric and imperial side by side. The reader keeps the metric one as the amount and the other as the note, whichever order the page used (the benchmark's "Two amounts" rule). A second amount in brackets goes to the note like any bracketed aside.

| Line | Amount | Note |
|---|---|---|
| `250g / 8oz green beans` | 250 g | 8oz |
| `8oz / 250g green beans` | 250 g | 8oz |
| `500g (1 lb) beef mince` | 500 g | 1 lb |

The second amount after a slash is read only when it is followed by a known unit and then more words, so `salt/pepper` and `1/2` are untouched.

### A line with no food

Some lines do not fit the amount-unit-food order at all, or name a food in a shape the reader does not expect:

| Line | What the reader finds | Why |
|---|---|---|
| `Zest of 1 lemon` | no amount, no unit, no food; foodText "Zest of 1 lemon" | The amount comes after the words it measures. |
| `3 sprigs of thyme` | 3, no unit, no food; foodText "sprigs of thyme" | `sprig` is not a seeded unit, and the backtrack drops only "sprigs", leaving "of thyme", which is not a food. |
| `400g can diced tomatoes` | 400 g, no food; foodText "can diced tomatoes" | A second unit after the first stops the food being found. |
| `2 x 400g tins of plum tomatoes` | 2, no food | The `x`, the size and "tins of" stand between the amount and the food. |
| `1 tsp freshly ground white pepper` | 1 tsp, no food | Preparation words stand in front of the food. |

All five are in the benchmark as known misses. What becomes of them is the subject of the next section.

---

## 5. When nothing matches

The reader only reports. It never creates a food or a unit, and it never throws a line away. Each caller decides what an unmatched word becomes, and they decide differently because a person is present for some and not for others.

```
                       parseIngredient
                             │
         ┌───────────────────┼────────────────────────┬──────────────────────────┐
         ▼                   ▼                        ▼                          ▼
  Editor: Bulk add,    Import: Check screen     Unattended save:          MCP create/update_recipe
  Parse all            (from a page or file)    MCP import_recipe,        (recipeDocument.ts)
  (a person decides)   (a person decides)       whole-library import
                                                (save.ts)
  unmatched → declined  unmatched → asked:       never a unit; a food     short name (≤ 4 words)
  until approved;       Add, Pick, Keep as text  only for a plain read;   → new food; longer
  no food → text line                            the rest → text line;    → text line; unit word
                                                 unit word → note         → note
```

- **The editor** (`ingredientReview.tsx`, `ParseAllSheet.tsx`). **Bulk add** reads a pasted block line by line; **Parse all** reads the text-only rows of a part already in the recipe. Each line becomes a review row (`reviewRow`). A matched food or unit is used; an unmatched one starts **declined**, so confirming a paste without touching it creates nothing. A row whose food is declined is saved as a **text-only** line: the original text and nothing else, since an amount with nothing to measure cannot be scaled or shopped for (`rowCommit`). A food or unit the person does approve is a placeholder by name until the recipe is saved, so removing the row before saving leaves nothing behind.
- **Import's Check screen** reads every ingredient line of the page through the same review rows (`reviewRows`), and the editor's Check lists the lines it could not place with Add, Pick and Keep as text. See [import.md](import.md).
- **An unattended save** (`saveRead` in `src/server/import/save.ts`), used by the connector's `import_recipe` and the whole-library import, has no one to ask. It takes the rows as `review.acceptUnattended` leaves them (decisions.md row 238). It never makes a unit: a word read as a unit the household lacks stays on the line, at the front of the note. It makes a food only where the reader read the line plainly (`readConfidently`): nothing unknown in the unit's place, a food of one to three words with no joining word ("and", "or", "of", "with"…), not led by a size or state ("large", "fresh", "ripe"…). The new food is named in the singular, with the line's word as its plural (`singularFood`: "green peppercorns" makes "green peppercorn", plural "green peppercorns"), and anything else is kept as a text-only line. The whole-library import is the one exception: another app's export named each food itself, so a food it names is made whatever it looks like (`namedFoods`). Read with the starter vocabulary, the five lines `2 large onions, diced`, `2 x 400g tins of plum tomatoes`, `3 sprigs of thyme`, `Zest of 1 lemon` and `1 tbsp green peppercorns` were saved as `2 onions, large, diced`, three text-only lines, and `1 tbsp green peppercorns` on a new food "green peppercorn". No unit was made.
- **The connector's own writes** (`documentFromMcp` in `src/server/mcp/recipeDocument.ts`, used by `create_recipe` and `update_recipe`) apply a fixed rule. An unmatched food name of four words or fewer becomes a new food, and the answer lists it under `createdFoods` so the model can tell the person; a longer one is kept as a text-only line and listed under `textOnly`. A word read as a missing unit goes into the note, never into a new unit. A model can also name the food outright, `{ "text": "Zest of 1 lemon", "food": "lemon" }`, and then the amount and unit are read from the line as usual and the words the reader would have given another food go into the note (row 222).

Whichever way it goes, `originalText` keeps the line as written, so a wrong reading can be redone later from what the recipe said.

---

## 6. Writing a line back out

A stored ingredient is a row of fields, not text. Wherever garnish shows a line (the recipe page, the editor's preview, the connector's `get_recipe`) it rebuilds it from those fields with `inflectIngredient` (which returns the pieces, so the recipe page can style the food in bold) and `formatIngredient` (which joins them).

- **The amount** follows the unit's `fraction` flag: a cup or a teaspoon shows `1½`, a gram or a millilitre shows `1.5`. A fraction snaps to the nearest glyph. A range is joined with an en dash.
- **The unit** is shown by its abbreviation when the unit says so (`g`, `tbsp`), otherwise by its name or plural (`cup`, `cups`, `pinches`).
- **The food agrees in number with what measures it** (row 127): a bare count is singular at one or below and plural above (`1 lemon`, `2 lemons`); a measure takes the plural whatever the amount (`1 cup blueberries`); a portion unit such as slice or piece keeps the food singular (`2 slices lemon`).
- **The note** follows a comma.
- **A row with no food** prints its original text, unchanged.

Because the line is rebuilt, it is written in the household's terms, not the recipe's. The food is shown by **its own name in the food table**, so a synonym, a capital letter or a spelling in the original line does not come back:

| Line as written | Written back |
|---|---|
| `500 g Lebanese cucumbers` | `500 g lebanese cucumbers` |
| `1 T sugar` | `1 tbsp white sugar` |
| `2 cloves of garlic` | `2 cloves garlic` |
| `a pinch of salt` | `1 pinch salt` |

The first is the one seen through the connector. The reader matched the line correctly; the lower case comes from the starter food's name, "lebanese cucumber", which the seed writes in lower case like every starter food, and from the writer, which always uses the food's name rather than the line's own words. Renaming the food to "Lebanese cucumber" in Settings › Foods changes how every recipe that uses it reads.

The reader and the writer are meant to be inverses: a row written out and read back must give the same amount, unit and food. A test holds that over every ingredient of the dev library and the sample recipes (section 8).

---

## 7. Scaling, and where parsing touches it

Scaling multiplies amounts by the ratio of the servings asked for to the servings the recipe was written for (`scaleRecipe` in `src/domain/recipes/recipe/scale.ts`; [reference › Scaling](../reference/data-model.md#scaling)). Three things the reader sets decide what scales:

- **`quantity` and `quantityMax`** both scale, so a range moves at both ends: `5–6 tbsp olive oil` doubled is `10–12 tbsp olive oil`. The shopping list and a sub-recipe use the upper bound, so the household does not run short (row 220).
- **`fixed`** rows do not scale at all.
- **No amount** (`salt, to taste`) has nothing to scale.

The note is text and never scales. A metric line whose imperial twin went to the note keeps the twin as it was: `500g (1 lb) beef mince` doubled reads `1000 g beef mince, 1 lb`.

---

## 8. How it is tested and measured

### The tests

Each stage has its own unit tests under `test/domain/recipes/ingredient/` (`parseQuantity.test.ts`, `parseUnit.test.ts`, `parseFood.test.ts`, `parseIngredient.test.ts`, `format.test.ts`, `ingredient.test.ts`, `bulkIngredients.test.ts`, `bulkText.test.ts`). `parseIngredient.test.ts` also holds the **round trip**: every ingredient of the dev library and the sample recipes is written out with `formatIngredient` and read back, and must give the same amount, unit and food with nothing left over. The connector's handling is tested in `test/server/mcp/recipeDocument.test.ts`.

### The benchmark

Unit tests show that the reader does what it was written to do. The benchmark shows how well that matches real recipes. `test/fixtures/ingredients/benchmark.ts` holds 99 real lines from the corpus the starter foods were drawn from, each labelled with the amount, unit and food it should read as. They are grouped in nine categories by the shape of the line. The decisions behind the labels are written at the head of the file: two amounts keep the metric one, "a" is one, zest or juice of a fruit is the fruit, the first of two alternatives is kept, and so on.

Two things run it:

- **`test/domain/recipes/ingredient/benchmark.test.ts` is a ratchet.** A line the reader gets right must stay right. A line it gets wrong today is marked `known`, with the reason, and must *stay* wrong: when a change fixes it, the test fails until the `known` mark is taken off. So every change to the reader shows up in that file as lines moving from one side to the other, and nothing improves or regresses unnoticed.
- **`bun run bench:ingredients`** (`scripts/ingredientBench.ts`) prints the score per category. At the time of writing:

```
plain     35 / 36  ███████████████████████████████████·
of         9 / 9   █████████
dual      10 / 10  ██████████
pack       0 / 7   ·······
article    2 / 6   ██····
measure    2 / 7   ██·····
prep       3 / 10  ███·······
citrus     0 / 6   ······
or         3 / 8   ███·····
all       64 / 99  (65%)
```

The weak categories are the shapes section 4 showed missing: pack sizes ("2 x 400g tins"), measures the unit table lacks (sprig, handful, knob), preparation words before the food, and "zest of 1 lemon".

### The rule for adding a parser rule

The owner's rule: **no parser rule for a cosmetic quirk of one site. A rule is added only for a pattern that breaks matching, giving the wrong amount, unit or food, and that shows up in the benchmark** as a `known` line.

The slash amount ("250g / 8oz green beans") passed that bar: it stopped the food being found on lines from many sites, and the `dual` category is now 10 of 10. A stray comma at the start of a note, or a footnote asterisk on a food ("carrot*"), did not: the line still matches, or the note looks a little odd.

Why the rule holds the reader together:

- **Every rule can misfire on someone else's recipe.** A rule written for one site's habit runs on every line from every site, and the reader has no idea which site a line came from. The more special cases, the more lines one of them catches by accident, as the "chicken or beef stock" alias shows on a small scale.
- **A cosmetic flaw costs nothing.** The note is shown, not calculated with; it can be edited in a second; and `originalText` keeps the page's own line anyway.
- **The benchmark is the evidence.** A pattern that breaks matching on real lines appears there as a `known` line with its reason. A rule that fixes it moves lines in the ratchet, and the same run shows whether it broke any others. A rule with no benchmark line behind it has no way to show it helped or that it did no harm.

Without the rule, every imported recipe would suggest another small fix, and the reader would become a long list of exceptions that nobody could predict.

---

## 9. Limits

Known, and written down so nobody is surprised:

- **The food must come first in the head.** Words before it, such as "finely chopped" or "freshly ground", stop the match unless an alias already carries them ("freshly ground black pepper" is an alias; "freshly ground white pepper" is not).
- **No fuzzy matching.** A misspelling or a word the vocabulary lacks is not a match. This was a deliberate choice (row 47): fuzzy matching and learning from corrections were deferred until the plain matcher had been used. The fix for a missing word is an alias in Settings › Foods, or a merge of the food a missing word made into the right one, which keeps the word as an alias.
- **The amount must be at the front.** "Juice of 1 lime" is not read.
- **Pack sizes are not read.** "2 x 400g tins" and "400g can" leave the food unfound.
- **The backtrack drops one word.** "3 sprigs of thyme" needs two.
- **A hyphen counts as a word boundary**, so a unit abbreviation can catch the first letter of a hyphenated word (`2 T-bone steaks` reads as 2 tablespoons of "-bone steaks").
- **The note does not scale**, including an imperial twin moved there.
- **The food is written back by its own name**, so the line's capitals and synonyms are not kept in the display (section 6).

---

## 10. Map of the code

```
src/domain/recipes/ingredient/          the reader and the writer; index.ts is its only entry
  parseIngredient.ts                    one line end to end: amount, unit, food; the slash twin; the backtrack
  parseQuantity.ts                      the leading amount: numbers, fractions, glyphs, "a", ranges, "="
  parseUnit.ts                          the leading unit: name, plural, abbreviation, UNIT_ALIASES
  parseFood.ts                          brackets and comma to the note; longest food match; qualifiers
  format.ts                             inflectIngredient, formatIngredient: a row back to a line
  bulkIngredients.ts                    review rows: reviewRow, rowStatus, rowCommit, keptWord, pendingCreations
  bulkText.ts                           splitting a pasted block into lines

src/domain/recipes/reference/           Unit and Food types and schemas
src/db/models/unit/, src/db/models/food/  the tables and their repositories
src/domain/recipes/reference/units.ts   DEFAULT_UNITS, the seeded units
src/db/seed/foods.ts, foodPlurals.ts    the foods a new database starts with

Callers
src/domain/recipes/components/editor/ingredientReview.tsx, ParseAllSheet.tsx   Bulk add, Parse all
src/domain/recipes/draft/lineRead.ts    how a typed line reads, shown as you type on a phone
src/domain/recipes/draft/review.ts      a saved row's text read again into a review row (Parse on one row)
src/server/import/fromUrl.ts, save.ts   an import's rows and the unattended save (acceptUnattended, singularFood)
src/domain/library/components/Lesson.tsx  a lesson's ingredient lines, read against the seeded units plus sprig, stick and bulb, with no foods
src/domain/recipes/import/sources/mealie/review.ts  a Mealie row Mealie never structured is read here
src/server/mcp/recipeDocument.ts        the connector: lines in, formatIngredient out
src/domain/recipes/recipe/scale.ts      scaling: quantity and quantityMax, fixed rows left alone

Measuring
test/fixtures/ingredients/benchmark.ts  the 99 labelled lines
test/domain/recipes/ingredient/benchmark.test.ts  the ratchet
scripts/ingredientBench.ts              bun run bench:ingredients
```

---

## Glossary

| Term | Meaning |
|---|---|
| **Vocabulary** | The units and foods a line is read against: names, plurals, abbreviations and aliases. |
| **Alias** | Another name a food answers to: a US or UK word, another spelling, or a common qualifier. |
| **Head** | The part of a line before the first comma, with brackets removed, where the food is looked for. |
| **Note** | Everything that is not amount, unit or food: the comma tail, brackets, qualifiers and leftover words. |
| **`unitText`, `foodText`** | The words the reader could not place: what a new unit or food would be named from. |
| **Backtrack** | The second try that drops one word in the unit's place when nothing else matched. |
| **Text-only line** | A row with no food, saved as its original text and shown as written. |
| **Fixed** | An amount that does not scale, written with a leading `=`. |
| **Range** | Two amounts, `quantity` and `quantityMax`, as in "5–6 tbsp". |
| **Ratchet** | The benchmark test: right lines must stay right, `known` wrong lines must stay wrong until their mark is removed. |
