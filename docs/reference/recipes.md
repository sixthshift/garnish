# Ingredient lines and house style

Two subjects share this file: how an ingredient line is read and written back, and the rules of the house style and the restyle. The explanations are [How Garnish reads an ingredient line](../understanding/ingredients.md) and [House style and restyle](../understanding/restyle.md).

## Ingredient lines

`parseIngredient(line, { units, foods })` (`src/domain/recipes/ingredient/`) reads a line against the vocabulary it is handed. It is pure: no database, nothing created.

### What the parser returns

| Field | Holds |
|---|---|
| `quantity`, `quantityMax` | The amount, and a range's upper bound or null |
| `fixed` | True when the line led with `=` |
| `unit`, `food` | The matched unit and food, or null |
| `unitText` | The words the parser read in the unit's place |
| `foodText` | The words the parser read as the food that no food accounts for |
| `note` | Everything else the line said |
| `originalText` | The line as given |

`unitText` and `foodText` are not empty on every match. `200 g spring onions` gives `unitText` "g" beside the matched gram, and `2 tbsp chilli sauce or sriracha` gives `foodText` "or sriracha" beside the matched chilli sauce. `reviewRow` (`bulkIngredients.ts`) empties each one whose slot matched, so only an unmatched slot's words reach a review, a proposal or an unattended save.

### How a line is read

- **Amount** (`parseQuantity`): integers, decimals, `a/b`, mixed numbers, the 18 fraction characters, and "a" or "an" as one. A range by `-`, `–`, `—` or `to` keeps both bounds; one that doesn't rise keeps the first. A leading `=` sets `fixed`.
- **Unit** (`parseUnit`): the longest of every unit's name, plural and abbreviation, ignoring case and ending at a word boundary (a hyphen counts as one), then `UNIT_ALIASES` (`T`, `t`, `tbs`, `tblsp`, `gr`, `mls`), matched with case. An abbreviation's full stop belongs to the unit. With no amount and nothing after it, the word is left for the food. An `of` after a unit is dropped.
- **Two amounts**: a second amount after a slash, followed by a known unit and more words, goes to the note. The metric one is the amount, whichever came first (`IMPERIAL` in `parseIngredient.ts`).
- **Food** (`parseFood`): brackets are lifted out (nested innermost first; an unclosed one takes the rest), and the head before the first comma is matched against every food's name, plural and aliases, ignoring case. The longest match wins. The note is, in order: the alias's qualifiers (an alias holding the food's whole name adds its other words; one that doesn't is a synonym and adds nothing), the words left after the match, the bracketed asides, and the comma tail.
- **Backtrack**: a line with an amount, no unit and no food is tried again without its first word. The result is kept only if the rest is a food, and the dropped word becomes `unitText`.

### What an unmatched word becomes

The parser only reports. Each caller decides.

| Caller | An unmatched food | An unmatched unit |
|---|---|---|
| The editor's **Bulk add** and **Parse all** | Proposed, starting declined. Declined, the row commits text-only (`rowCommit`). | Proposed, starting declined. Declined, the word leads the note (`keptWord`). |
| An import's Check | Asked about: **Add**, **Pick**, **Keep as text**. | Asked about the same way. |
| A save nobody reviews: `saveRead` in `src/server/import/save.ts`, used by MCP `import_recipe`, the whole-library import and a lesson's practice recipe | Made only when the line was [read plainly](#read-plainly); otherwise the line is kept as text. The whole-library import passes `namedFoods` and makes every food the export names. | Never made. The word leads the note. |
| MCP `create_recipe` and `update_recipe` (`documentFromMcp` in `src/server/mcp/recipeDocument.ts`) | Made when it is at most `MAX_NEW_FOOD_WORDS` (4) words, and listed under `createdFoods`. A longer one is kept as text and listed under `textOnly`. | Never made. |
| MCP `match_ingredients` (`src/server/mcp/tools.ts`) | The model names the food for a line. A name the household lacks is refused unless the model sends `newFood: true`, and then it is made, under `singularFood`'s singular. | Not asked. |

A line sent to the connector as `{ text, food }` names its food. The amount and unit are read from the line, and the words the parser would have given another food go to the note.

#### Read plainly

`readConfidently` (`src/domain/recipes/import/review.ts`) holds when all of these do:

- No word is left in the unit's place: `unitText` is empty after `reviewRow`.
- The unmatched food is one to three words.
- Each word starts with a letter and holds only letters, apostrophes and hyphens.
- No word is a joiner (`JOINERS`): and, or, to, of, for, with, plus, into, from, as, about.
- The first word is not a size or state (`DESCRIPTORS`): large, small, medium, big, extra, jumbo, heaped, level, generous, good, fresh, ripe, handful, handfuls.

`acceptUnattended` applies it. `3 sprigs of thyme` fails on "of", `2 large onions` fails on the word in the unit's place, and `1 tbsp green peppercorns` passes.

### A new food's name

`singularFood` (`src/domain/recipes/ingredient/singular.ts`) makes the singular, keeping the line's word as the plural ("green peppercorns" makes "green peppercorn"; a doubtful plural such as "leaves" is kept as written). It is found first by `foods.findOrCreate`, which answers to a food's name, plural or alias, ignoring case.

### Writing a line back

`inflectIngredient` and `formatIngredient` write a line from the row: the amount as the unit shows it, the unit abbreviated when `use_abbreviation` is set, the food's own name or plural, never the line's words, then the note after a comma. A row with no food prints `originalText`. Display rules for amounts are in [Data model › Showing an amount](data-model.md#showing-an-amount).

### Measuring the parser

| Check | Compares | Doesn't compare |
|---|---|---|
| Round trip, `test/domain/recipes/ingredient/parseIngredient.test.ts` ("round trip over the seed corpus") | Every dev and sample ingredient written out and read back: amount, unit, food, and no leftover `foodText` | The note |
| Benchmark ratchet, `test/domain/recipes/ingredient/benchmark.test.ts` over `test/fixtures/ingredients/benchmark.ts` | Real lines, labelled by category: amount, unit and food. A line marked `known` must stay wrong until its mark is removed. | The note |
| "keeps every word the line gave the food", `test/domain/recipes/ingredient/parseFood.test.ts` | The note for words after the match, an alias's extra words, a synonym alias, and bracketed asides | Other line shapes |
| "a declined unit's word stays on the line, leading the note", `test/domain/recipes/ingredient/bulkIngredients.test.ts` | A declined unit's word leads the note | |

`bun run bench:ingredients` (`scripts/ingredientBench.ts`) prints the benchmark's score per category.

## House style

The household's own voice for a recipe's steps, kept as a list of short statements. The table is `style_rule` (`010_style.sql`), the document `src/domain/recipes/style/style.ts`, the repository `src/db/models/style/repo.ts`, the server functions `src/api/rpc/style.ts`, and the screen **Settings › Style**.

### Statements

- A statement is its whole sentence, because the text is exactly what the model reads. Nothing in the code switches on a statement's wording.
- `enabled` is the default tick for a run, not a lock: the Style page starts from it, and every statement can be turned on or off for one recipe. `position` is the order the statements are numbered in. It isn't unique, and a reorder rewrites every row in one transaction.
- **Seeded**: `DEFAULT_STYLE_RULES` in `src/db/seed/style.ts`, 15 statements, one per theme, all on: step size, voice, chatter, ingredients, timing, labels, the supporting line, metric and the oven, numbers, emphasis, note pointers, the ingredient's line, parts, the prep step and kitchen words. The seeded step size is **one stage per step**, where a stage ends at a wait for a time or a cue.
- **Re-seeding** runs on every database open (`src/server/core/db.ts`) and matches an existing row by its whole text, ignoring case, so an edited statement survives and nothing is duplicated. A statement the household reworded no longer matches, so the seeded original comes back at the foot of the list, where it can be switched off. A seeded statement lists the sentences it replaced or absorbed in `was`: the first still present is given the new text in place, keeping its switch and position, and the rest are removed (`seedStatements` in `src/db/seed/statements.ts`).
- **The fixed line**, `FIXED_RESTYLE_LINE` in `src/server/ai/restylePrompt.ts`, leads every restyle prompt and isn't a statement: temperatures, times and quantities keep their values, and nothing else the recipe tells you may be lost. No statement tells the model to keep anything.
- The MCP tool `get_house_style` answers the enabled statements, in order.

### The pass

- **Where it runs**: an import's Style stage, when a model is configured (Source, Check, Style, Save), a saved recipe's Style page (`/recipes/$slug/style`), and, for an assistant's import or `style_recipe`, in the background (`src/server/ai/houseStyle.ts`). In the background the check decides: a flagged rewrite isn't written, and a save made meanwhile wins.
- **Before it, at import**: `houseLines` (`src/domain/recipes/import/houseLines.ts`) converts an imperial amount with no metric twin beside it, in the lines and the steps' text ("3 pounds" is "1.4 kg", "325°F" is "163°C", "2-inch" is "5 cm"), and splits a line joined by "+" or "plus" into two. Imports from another app's export file are left alone.
- **The prompt**: every part is sent. Ingredient lines are numbered through the whole recipe (`#1`, `#2`…), and a line with a food carries `(food: …)`, lower-cased. The prompt anchors the rewrite to the author's step boundaries: steps are split or merged only where a statement asks. A recipe with no steps isn't sent.
- **The answer**: for each part, its name, its lines by number with a note each, and its steps as `{ title, text, summary }`. It may lay the recipe out afresh and move lines between parts, but it has nothing with which to rewrite an amount, unit or food. A line the answer leaves out goes back to its own part (`placeLines`). A line named twice, or one the recipe lacks, is malformed.
- **Revisions**: a rewrite the check flags is sent back with the findings, up to `MAX_REVISIONS` (3) times within the run's time budget (`src/server/ai/restyle.ts`). A revision replaces the rewrite only when its check weighs less; sending back stops at the first revision that is no better, fails, or would not finish in the time left. Timeouts are in [reference › AI](ai.md).

### The check

`checkRestyle` and its helpers in `src/domain/recipes/style/` (`restyleCheck.ts`, `facts.ts`, `conservation.ts`, `readability.ts`). It reads each part's step labels, text and supporting lines and every ingredient note on both sides (`checkPart`), part by part when the rewrite keeps the parts and their lines in order (`keepsLayout`), and over the whole recipe as one when it doesn't (`rebuilt: true`). The ingredient lines join the facts on both sides but not the foods check. A run on a recipe already restyled is checked against the author's version in `source_parts` (`authorOriginal`), with a line added since counted at the end of the author's last part.

| Fails the check (`ok: false`) | |
|---|---|
| `missingFacts` | A number with its unit in the original is nowhere in the rewrite. Compared in a normal form (`160c`), reported in the words its side wrote, the first time (`factSpans`: "160°C"). Both ends of one range are one finding. |
| `missingFoods` | A food the original method named, by name or plural, isn't named. |
| `missingConditions` | An "if", "until", "unless", "when", "once" or similar has no matching clause. An "until" carries an author's "or until". |
| `addedConditions` | A condition made of words the author's recipe never uses. |
| `rowMismatch` | A line isn't placed exactly once with a note (`placesEveryRow`). |

| Reported, never fails | |
|---|---|
| `droppedWords` | The author's content words the rewrite no longer uses. |
| `addedNumbers` | Numbers the rewrite added. |
| `issues` (`readingIssues`) | An instruction said twice, a step with nothing to do, a note pasted into a sentence, a measure still imperial, a part named for how the list was sorted, a prep step that isn't first, another kitchen's word. |

Forgiven on purpose: an imperial figure beside its metric twin in the same step; a step's own leading number; a pointer such as "(Note 5)"; an aside in brackets of four words or more with no unit, such as "(I use 2 wooden spoons)"; a lost "(if using)" when the rewrite marked that ingredient optional. A bracketed time or temperature is still a fact.

### The Style page

- `src/domain/recipes/components/style/` (`StyleSpace`, `StyleCompare`, `useStyleSpace`, `styleSession.ts`). It starts the run on arrival and shows **As written** and **In your house style** side by side (stacked on a phone, the house style first). A radio heading on each chooses the version to save, the whole recipe at once. It always starts on the house style. The check's findings head that card, and the footer warns before a Save that drops something.
- **House style · N of M on** opens the statements as tick boxes for this run, with **Run again**. While the house style is chosen, each step has **Edit**.
- Save reads **Save in house style**, or **Save as written** on an import and **Keep as written** on a saved recipe's Style page. A rewrite that changes nothing, or a run that failed, shows the recipe once.
- A saved recipe saves through `applyRestyle`. An import saves through `createRestyledRecipe`, which creates the author's recipe and applies the rewrite over it, removing the new recipe if applying fails.
- A failed check is recorded as a warning in `diagnostic_event` (`refusedCheckReport`).
- Without a model, the recipe menu has no **Restyle steps**. A restyled recipe's menu shows **Restore original steps** instead, leading to the same page.

### The save and the restore

- `ref(id).restyle()` in `src/db/models/recipe/record.ts` refuses a layout that doesn't place every one of the recipe's lines exactly once ("The restyle does not place each of the recipe's N ingredient rows exactly once, so nothing was changed"). The lines keep their ids, amounts, units and foods.
- The first restyle copies the recipe as it stands into `recipe.source_parts` (JSON, null until then): each part's name, its rows by id with a note each, and its steps as `{ title, text, summary }`. Later restyles never overwrite it. `recipe.restyled_at` is the stamp, shown as "Restyled" beside the source link.
- Steps are written by `layOut`, for a save and a restore alike. A step whose text is word for word an old step's, anywhere in the recipe, keeps that row (id, photo, links). A step rewritten in its place, in a part with the same name and the same number of steps, keeps its id and photo and gets fresh links (`suggestLinks`). Any other step is new. A photo only a dropped step named is deleted after the commit (`releaseImages`).
- `restoreSteps` lays the recipe out from `source_parts` again and clears it and `restyled_at`. A row deleted since is skipped. A part added since under a new name and holding only new rows stays at the end, and any other new row goes to the author's part of its part's name, or the last part. It needs no model.
- A backup doesn't carry `source_parts` or `restyled_at`, so a restored recipe has nothing to restore.

### The lab

`bun run restyle <recipe> [--part <name>] [--model <a,b>] [--rules <file>] [--prompt]` (`src/server/ai/restyleLab.ts`, `restyleLabCli.ts`) runs the pass on one recipe, rebuilt from `source_parts` when it has been restyled, and prints each model's rewrite with the check's verdict and the part and step counts. It opens the database read-only (`openDatabaseReadOnly`) and writes nothing. `--rules` takes a file of statements, one per line, in place of the enabled ones.
