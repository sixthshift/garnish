# How Garnish reads an ingredient line

Type `2 cloves of garlic` into a recipe, save it, and the recipe page shows `2 cloves garlic`. Garnish didn't keep your sentence for display. It looked the words up in the household's own lists of units and ingredients, stored what it found as an amount, a unit, an ingredient and a note, and writes the line out again from those pieces whenever it shows it. The pieces are what let a line scale, land in the right aisle of the shopping list, and link to the step that uses it. The line as you typed it is stored beside them.

## Why does a line look different on the recipe page?

Because the page shows the pieces, not what you typed. Wherever Garnish shows a line (the recipe page, the editor's preview, the connector's `get_recipe`), it writes it out from the stored row:

- the amount, as a fraction or a decimal depending on the unit
- the unit, abbreviated if the unit says so
- the ingredient, by its own name in the household's list, singular or plural to agree with the amount
- the note, after a comma

So a line comes out in the household's words, not the recipe's:

| Line as written | Shown as |
|---|---|
| `500 g Lebanese cucumbers` | `500 g lebanese cucumbers` |
| `1 T sugar` | `1 tbsp white sugar` |
| `2 cloves of garlic` | `2 cloves garlic` |
| `a pinch of salt` | `1 pinch salt` |

The cucumber line was read correctly. The lower case comes from the starter ingredient's name, "lebanese cucumber". Renaming that ingredient in **Settings › Ingredients** changes how every recipe using it reads. A line with no ingredient has nothing to write out, so it shows exactly as typed.

## One line, three lookups

The parser doesn't try to understand a line as a sentence. It takes the number off the front, checks whether the next word is a known unit, then finds the longest known ingredient name that the rest of the line starts with. Take `200 g spring onions, thinly sliced`, read against the units and ingredients a new install starts with.

```
"200 g spring onions, thinly sliced"
 ───                                  amount: 200
     ─                                unit: g is the abbreviation of gram
       ─────────────                  ingredient: "spring onions" is the plural of spring onion
                      ─────────────   note: everything after the comma
```

1. The amount comes off the front: whole numbers, decimals, fractions, mixed numbers, fraction characters such as `½`, "a" or "an" as one, a range, and a leading `=` for a fixed amount. A line with no amount at the front, such as `salt, to taste`, passes through with no quantity.
2. Then the unit. Garnish compares the start of the rest with every unit's name, plural and abbreviation, ignoring case, and keeps the longest that ends at a word boundary. A few shorthand spellings the units don't carry are built in, and `T` and `t` are matched with their case: `1 T sugar` is a tablespoon and `1 t salt` a teaspoon. An "of" right after a unit is dropped, so `2 cloves of garlic` is 2 cloves, garlic.
3. Then the ingredient and the note. Garnish lifts out anything in brackets and splits the rest at the first comma. The part before the comma, the head, is compared with every ingredient's name, plural and other names (aliases), ignoring case, and the longest match wins. Words in the head after the match, the bracketed asides and everything after the comma become the note.

The result is the line as Garnish stores it: 200, gram, spring onion, note "thinly sliced", with the typed text kept beside it. The parser never creates an ingredient or a unit. When a word isn't in the lists, it reports the word and leaves the decision to whoever called it.

## What if a word isn't a unit or an ingredient?

`2 large onions, diced` is harder. "large" isn't a unit, and "large onions" isn't an ingredient, so the first pass finds neither. When a line has an amount but no unit and no ingredient, the parser tries once more without the first word, guessing that the word sits where a unit would and is one the household doesn't have. This is the backtrack. Without "large", "onions" is an ingredient, so the reading is 2, ingredient onion, note "diced", with `large` proposed as a new unit.

The backtrack drops one word only, and keeps the result only when what is left is a known ingredient. It runs only when the line has no unit. `1 bunch green shallots` already has a unit, so nothing is dropped and "green shallots" is reported as an unknown ingredient. [Ingredients, units, aisles and tags](vocabulary.md#one-name-two-ingredients) follows what that does to a household's list.

What happens to an unknown word depends on who called the parser, because a person is present for some callers and not for others:

| Caller | An unknown ingredient | An unknown unit, such as `large` |
|---|---|---|
| The editor's **Bulk add** and **Parse all** | Offered and started declined. Accepted, it is created when the recipe is saved. Declined, the line is saved as text only. | Offered and started declined. Declined, the word moves to the front of the note: `2 onions, large, diced`. |
| An import's Check, or its editor with a model | Listed with **Add**, **Pick** and **Keep as text** ([Importing a recipe](import.md#with-no-model)). | Asked the same way. |
| A save nobody reviews: an assistant's `import_recipe` with no model set up, the whole-library import, a lesson's practice recipe | Created only if the line was read plainly, otherwise kept as text. | Never created. The word goes into the note. |
| The MCP connector's `create_recipe` and `update_recipe` | Created if it is four words or fewer, otherwise kept as text. | Never created. The word goes into the note. |
| The MCP connector's `match_ingredients` | The assistant names the ingredient for a line. A name the household lacks is made only when the assistant marks it as a new ingredient. | Not asked. |

A save nobody reviews has to decide without a person, so it makes an ingredient only from a line that reads like a plain name: nothing unplaced where the unit goes, a short name made of letters, no joining word, and not led by a size or a state. `1 tbsp green peppercorns` passes and makes "green peppercorn", named in the singular with the line's word as its plural. `3 sprigs of thyme` fails on "of", and `Zest of 1 lemon` fails on "of" and the number, so an unattended save keeps both as text. The exact word lists are in [reference › Read plainly](../reference/recipes.md#read-plainly). The whole-library import is the exception: another app's export named each ingredient itself, so it creates the ingredients it names whatever they look like.

Through the connector, an assistant can also name the ingredient itself, sending `{ "text": "Zest of 1 lemon", "ingredient": "lemon" }`. The amount and unit are still read from the line, and the words the parser would have taken as another ingredient go into the note.

## Lines that read differently than you might expect

Each of these is how the parser handles the line against the starter ingredients.

| Line | Reads as | Why |
|---|---|---|
| `5-6 tbsp olive oil` | 5 to 6 tbsp, olive oil | A range keeps both ends. It is shown with an en dash: `5–6 tbsp`. |
| `6-5 tbsp olive oil` | 6 tbsp, olive oil | A "range" that doesn't rise keeps the first number. |
| `=1 tsp salt` | 1 tsp, salt, fixed | The leading `=`, borrowed from Cooklang, marks an amount that doesn't scale. The flag is stored and the `=` isn't shown. |
| `2 tbsp chilli sauce or sriracha` | chilli sauce, note "or sriracha" | The first ingredient is kept and the alternative goes into the note, so no word is lost. |
| `1/4 tsp onion or garlic powder` | onion, note "or garlic powder" | Wrong: the recipe means onion powder or garlic powder. A known miss. |
| `4 ripe tomatoes` | tomato, note "ripe" | Matched through an alias that holds the ingredient's whole name plus a word. The extra word is a description, so it goes into the note. |
| `steamed rice, to serve` | white rice, note "to serve" | "steamed rice" is another name for white rice, so the line shows as `white rice, to serve`. |
| `1 chicken or beef stock cube` | chicken stock, note "or beef, cube" | The alias "chicken or beef stock" is the longest match, so the stock cube is missed. A known miss. |
| `250g / 8oz green beans` or `8oz / 250g green beans` | 250 g, green beans, note "8oz" | With two amounts side by side, the metric one is the amount, whichever comes first. |
| `500g (1 lb) beef mince` | 500 g, beef mince, note "1 lb" | A bracketed second amount goes into the note like any aside. |
| `2 x 400g tins of plum tomatoes`, `400g can diced tomatoes` | no ingredient | Pack sizes aren't read. |
| `1 tsp freshly ground white pepper` | no ingredient | The ingredient has to come first in the head, unless an alias carries the words in front of it. |
| `2 T-bone steaks` | 2 tbsp, no ingredient | A hyphen counts as a word boundary, so `T` is read as tablespoon. |

The note never scales. A metric line whose imperial twin went into the note keeps the twin as written when the recipe is scaled: doubled, `500g (1 lb) beef mince` reads `1000 g beef mince, 1 lb`. A range scales at both ends, and a fixed line doesn't scale at all ([Scaling, sub-recipes and choices](scaling.md)).

## When a line is read as the wrong ingredient

A line that matched an ingredient comes in linked, and nothing marks it as doubtful. Three of the lines above are wrong without a word of warning: the onion powder is onion, the stock cube is chicken stock, and the rice has lost "steamed". `4 green shallots` is another: the backtrack drops "green" and finds shallot, so the line is a shallot with "green" offered as a unit, or, on a save nobody reviews, put in the note.

To find one, compare what the editor shows for a line with what the recipe said. On a phone, the line's sheet shows **Original text** under the fields. In an import's editor, **Where's this from?** in a line's menu shows the line on the page it came from.

To fix one, pick the right ingredient for the line in the editor. Re-reading it from the original text gives the same answer unless the household's ingredients have changed: the editor re-reads only a line with no ingredient, through **Text only** (on a phone, the **Text** toggle in the line's sheet) and then **Parse**, and offers **Parse all** only for a part where no line has an ingredient yet. So a re-read helps only after you've taught Garnish the name. Adding "green shallot" and "green shallots" to spring onion's other names, or merging a wrongly made ingredient into the right one, makes the next recipe read correctly ([Ingredients, units, aisles and tags](vocabulary.md#merge)).

[Checks for contributors](../development/checks.md#ingredient-parsing)
