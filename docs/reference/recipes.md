# Ingredient lines and house style

Two subjects share this file: how an ingredient line is read and written back, and the house style: a step's form, how it prints, and the restyle that fills it. The explanations are [How Garnish reads an ingredient line](../understanding/ingredients.md) and [House style and restyle](../understanding/restyle.md).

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
| An import's Check, or its editor with a model | Asked about: **Add**, **Pick**, **Keep as text**. | Asked about the same way. |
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

A step is either in words or in the house style. In the house style it is a form: a label and a list of actions, which code prints. The form is `src/domain/recipes/form/`, the check `src/domain/recipes/style/` and `restyle/`, the pass `src/server/ai/restyle.ts` and `restylePrompt.ts`, and the write `src/db/models/recipe/record.ts`. There are no settings.

### An action

`stepActionSchema` (`form/action.ts`). Every text field but `say` defaults to `''`, which means the author did not say. The editor's name is the box's label.

| Field | In the editor | Holds |
|---|---|---|
| `say` | What to do | One imperative clause, never empty: "Spread the beef around the wok and sear" |
| `heat` | Heat | One of `HEATS` (low, medium-low, medium, medium-high, high), a temperature ("180°C") or an appliance's setting ("LOW") |
| `during` | Meanwhile | What goes on while it cooks: "covered, stirring occasionally" |
| `until` | Until | The cue: "until fragrant" |
| `time` | For how long | "30 seconds", "12 to 18 hours" |
| `when` | Only if / while | The condition for doing it, or the wait it is done during: "if using jar paste" |
| `repeat` | Repeat | "in 2 batches" |
| `wait` | Waiting | `none` (**The cook is working**, the default), `active` (**Wait and watch**), `hands-off` (**Walk away**) |
| `uses` | not shown, not editable | `{ ingredientId, portion }[]`: the lines it uses, `portion` the part of the line or `''` for all of it. One naming a line the recipe lacks is dropped on save |
| `notes` | Notes | `{ kind, text }[]`, in the order written; `text` is never empty |

| Note `kind` | In the editor (`NOTE_NAMES`) |
|---|---|
| `warning` | Warning |
| `tip` | Tip |
| `reason` | Why |
| `expect` | What to expect |
| `recovery` | If it goes wrong |
| `substitution` | Use instead |
| `alternative` | Another way |
| `storage` | Storing it |

The kind decides the look only for `warning`. The page draws every other kind alike, without naming it.

Beside its steps a recipe has two lists of lines, `equipment` and `keeping` ([the recipe document](data-model.md#the-recipe-document)).

### Words or a form

A step keeps its words or its actions, never both (`src/domain/recipes/recipe/stepWords.ts`).

| Step sent to a save | Stored |
|---|---|
| No actions, or an empty list | Its words; `actions` null |
| Actions, with `text` and `summary` both `''` or both exactly what the actions print | The actions; the words `''` |
| Actions, with any other words | The words; the actions dropped |

The step's label is not part of the comparison. `storedWords` decides on every write, inside `insertStep` (`src/db/models/recipe/steps.ts`), and `printedWords` fills the words in on every read. An editor tab or a draft that holds words printed by an older build saves them as an edit.

### The print

`stepLines` and `printStep` (`form/print.ts`). An action is one line, its boxes in a fixed order and the empty ones skipped:

```
[when,] say [heat] [, during] [until] [, time] [, repeat].
```

| Part | Rule |
|---|---|
| `heat` | A stove word, or a range of two, is "over medium heat". A temperature or gas mark is "at 180°C". Anything else is "on LOW". One that opens with over, at, on, in, off or to is kept as it is |
| `until` | Gets "until" unless it opens with until, till, when, once or "as soon as", or with just, only or "or" before one of those. After `during`, a comma comes first |
| `time` | Comes after a comma; a leading "for" is dropped |
| Every box | Put on one line and stripped of its own closing punctuation. A box that moves inside the sentence loses its capital, unless it is "I" or a word in capitals |
| The line | Run through `tidy`, opened with a capital and closed with a full stop |
| Notes | Follow their action, one line each, in the order written |

`printStep` gives the step's `text` as a bullet list of the actions, with each warning as a bold bullet, and its `summary` as every other note joined by spaces. That is what the timers, the connector's `get_recipe` and a backup read. So a time in a note makes no timer button. The page draws the lines themselves (`StepWords`). `stepProse` is the actions and warnings as sentences, for a timer's name, the cooking assistant's prompt and the review after cooking.

**`tidy`** (`form/tidy.ts`) runs these in order over a printed line, and over the answer's ingredient notes, equipment and keeping:

| Rule | Example | Left alone |
|---|---|---|
| Fractions | "2 1/2 cups" → "2½ cups" | A fraction with no glyph |
| Ranges | "3 to 5", "3-5" → "3–5" | A second number that isn't larger; after "from", "ratio", "step", "stage", "day", "part" or "note" |
| Temperatures | "175C / 350F" → "175°C"; "240C / 220C fan" → "240°C (220°C fan)" | A pair more than 10°C apart; °F alone; "2 C" |
| Measures | "¼-inch/6mm" → "6 mm"; "28oz / 800g" → "800 g" | A pair more than 20% apart; imperial alone |
| Units | "2 tablespoons" → "2 tbsp"; "5 mins" → "5 minutes" | "tablespoons" with no number before it. An abbreviation's full stop goes only where the sentence carries on: "10 mins. Then" → "10 minutes. Then" |
| Shouting | "DON'T STIR" → "Don't stir" | LOW, HIGH and WARM, but beside MEDIUM; EVOO and RSPCA; two or three letters that aren't in the list of common words; one or two words in capitals with none in the lists of words authors shout, which may be a name (KEWPIE mayo) |
| Exclamation marks | "Stir!" → "Stir." | |

No rule converts a figure.

**Start ahead** (`form/startAhead.ts`): "Start ahead: " and the action's `when`, `say` and `time`. It is made from the actions of every part in order, taking those with `wait` of `hands-off` whose `time` may reach 60 minutes at the most. Of those it takes the one that asks for most at the least, the first of equals. "Overnight" is 8 hours. "Up to 3 days" alone is a limit and asks for nothing. Steps in words are not read. **You'll need** is the `equipment` lines joined by commas. Both are drawn above the method by `MethodLead`, and `Keeping` draws the `keeping` lines after the last step. The recipe page, cooking, the side panel, the editor's preview and the Style page all draw them.

### The pass

- **Where it runs**: an import's Review, when a model is configured (Source, Review, Save); a saved recipe's Style page (`/recipes/$slug/style`); and in the background for the connector ([below](#in-the-background)).
- **Before it, at import**: `houseLines` (`src/domain/recipes/import/houseLines.ts`) converts an imperial amount with no metric twin beside it, in the lines and the steps' text ("3 pounds" is "1.4 kg", "325°F" is "163°C", "2-inch" is "5 cm"), and splits a line joined by "+" or "plus" into two. Imports from another app's export file are left alone.
- **The prompt** (`restylePrompt`): the task, `FIXED_RESTYLE_LINE` (temperatures, times and quantities keep their values, and nothing else the recipe tells you may be lost), `FORM_INSTRUCTIONS`, then the recipe. All of it but the recipe is the same every time. Every part is sent. Ingredient lines are numbered through the whole recipe (`#1`, `#2`…), and a line with a food carries `(food: …)`, lower-cased. Equipment and keeping the recipe already has are listed. A recipe with no steps isn't sent.
- **The answer**: `equipment`, `keeping`, and for each part its name, its lines by number with a note each, and its steps as `{ title, actions }`, with `uses` by line number. It may lay the recipe out afresh and move lines between parts, but it has nothing with which to rewrite an amount, unit or food. A line the answer leaves out goes back to its own part (`placeLines`). A line placed twice, or one the recipe lacks, is malformed.
- **Revisions**: a form the check finds something in is sent back with the findings (`revisePrompt`), up to `MAX_REVISIONS` (3) times within the run's time. An imperial measure is never sent back, because the fixed line forbids converting one. A revision replaces the form only when its check weighs less (`checkWeight`: 100 for each thing lost or invented, 1 for each that only reads wrong). Sending back stops at the first revision that is no better or fails, or with under a minute left. Timeouts are in [reference › AI](ai.md#uses).

### The check

`checkHeld` (`restyle/held.ts`) over `checkRestyle` and its helpers in `style/` (`restyleCheck.ts`, `facts.ts`, `conservation.ts`, `readability.ts`). The server runs it on the answer and the Style page on what Save would write. It reads the print, not the boxes. Both sides count each part's step labels, text and supporting lines and every ingredient note. The form's equipment and keeping count for every part. It goes part by part when the form keeps the parts and their lines in order (`keepsLayout`), and over the whole recipe as one when it doesn't (`rebuilt: true`). The ingredient lines join the facts on both sides but not the foods check.

What it holds the form to:

| Run | Held to |
|---|---|
| A first restyle | The recipe as it stands |
| A recipe restyled before, on the Style page or by `style_recipe` | The author's version in `source_parts` (`authorOriginal`), with a line added since counted at the end of the author's last part. |
| A background pass after an assistant's edit, or over a recipe partly in words | The recipe as it stands |

| Fails the check (`ok: false`) | |
|---|---|
| `missingFacts` | A number with its unit in the original is nowhere in the form, an ingredient note's included. Compared in a normal form (`160c`), reported in the words its side wrote, the first time (`factSpans`: "160°C"). Both ends of one range are one finding |
| `missingFoods` | A food the original method named, by name or plural, isn't named. Equipment doesn't count as naming one |
| `missingConditions` | A clause opened by as soon as, or until, in case, otherwise, unless, until, while, once, when or if has no match. Clauses are paired by that word, most alike first. Also a plain "do not" the form tells the cook to do ("Do not boil the custard" printed as "Boil the custard"), unless the author says both (`reversedInstructions`) |
| `addedConditions` | A condition with a word the author's recipe never uses |
| `missingLines` | An equipment or keeping line the recipe has now, or the author's version had, isn't in the form's own two lists. It may be reworded, split or moved between them, but each of its content words, numbers and conditions, and a "do not", must still be there. Saying it in a step doesn't count |
| `rowMismatch` | A line isn't placed exactly once with a note (`placesEveryRow`) |

Forgiven on purpose:

| In the original | In the form | Why it passes |
|---|---|---|
| An imperial figure with a metric one that agrees with it (`sameMeasure`: within 10°C, or a fifth) right beside it, or anywhere in one ingredient's line and note | Metric only | One quantity said twice. "2-inch cubes, 1 cm apart" is two |
| 0.5, 0.25, 0.33 and the like | ½, ¼, ⅓ | One amount |
| "12 to 18 hours… the full 18" | "18 hours" | The unit was left off the second time, and "the full", "the whole" or "the entire" says it is the same number |
| A step's own leading number; "(Note 5)"; "step 3" | Nothing | A pointer, not a fact |
| An aside in brackets of four words or more with no unit, "(I use 2 wooden spoons)" | Nothing | Not part of the method. A bracketed time or temperature is still a fact |
| "Unsalted butter" | "the butter" | The rest of the name says only which kind, and no other line has the word. It has to be the food itself: "the rice cooker" names no rice, and "the pepper removed" no pepper |
| "or until" | "until" | The time beside it is the other stopping point |
| "once thickened" | "when it thickens", "as soon as it thickens" | All three say when to start, where every content word of the clause is there |
| "Once thickened, serve" | "Toss until it thickens. Serve" | Until says when to stop, so it carries a start only when what starts is said after it. "Cover the pasta until the water boils" is not "Cover the pasta once the water boils", and a start never carries an until |
| "otherwise it may burn" | "or it may burn", "as it may burn" | After the same instruction: what is done, more than half of its words, and to do it or not to as the author has it |
| "if using the paste" | "With the paste, …", "For the paste, …" | It opens the sentence, a comma ends it, it names nothing else, and the same instruction follows. "Fill a bowl with the beans" is no condition |
| "(if using)" | "optional" in an ingredient note | It belongs to the line |
| A cue in a step headed ABBREVIATED and again in the method | Once | The author said it twice, where both are about the same thing: "fry the onion until soft" doesn't say "fry eggplant until soft" |
| "Also…" or "Meanwhile…" after a timed wait | "while the beef marinates" | The author ordered the overlap |

| Reported, never fails | |
|---|---|
| `droppedWords` | The author's content words the form no longer uses. Not shown on the Style page |
| `addedNumbers` | Numbers the form added. Not shown on the Style page |
| `issues` (`readingIssues`) | What reads wrong, shown on the house style's card: |

| Issue `kind` | Found when |
|---|---|
| `repeated` | Seven words running are said in two places, unless the author repeated them too. An `alternative` note is left out |
| `idle` | A step only sets something aside or waits, with no time and no cue |
| `fragment` | An ingredient's note is pasted into a sentence after its food: "the water, hot" |
| `imperial` | A measure is still imperial |
| `word` | Another kitchen's word is used ("skillet"), unless it is in the name of one of the recipe's foods |
| `heading` | A part is named for how the list was sorted: "For the rest of the dish" |
| `prep` | A step labelled "Prepare…" isn't the first |
| `stray` | An action in the prep step uses no ingredient |
| `boxes` | `say` holds a heat, cue, time, meanwhile or condition that its own box has too, so it prints twice |
| `use` | `uses` names a line the recipe doesn't have |
| `empty` | A step has no actions |

A failed check is recorded as a warning in `diagnostic_event` (`refusedCheckReport`).

### The Style page

- `src/domain/recipes/components/style/` (`StyleSpace`, `StyleCompare`, `useStyleSpace`, `styleSession.ts`). It starts the run on arrival and shows **As written** (**As it is now** for a recipe restyled before) and **In your house style** side by side, stacked on a phone with the house style first. A radio heading on each chooses the version to save, the whole recipe at once. It always starts on the house style. The findings head that card, and the footer warns before a Save that drops or adds something.
- Both versions are drawn with the recipe page's own `MethodLead`, `StepWords` and `Keeping`.
- While the house style is chosen, each step has **Edit**: `StepFormEditor` for a form, a text box for a step in words. Save is refused while a line is empty: "Step 2, line 1: say what to do, or remove the line."
- Save reads **Save in house style**. For the other version it reads **Save as written** on an import, **Keep as written** on a saved recipe, or **Keep as it is** on one restyled before. A form that changes nothing, or a run that failed, shows the recipe once.
- `restyleSteps` answers with the `updatedAt` of the recipe it read, and `applyRestyle` takes it back as `expectedUpdatedAt`. A recipe saved since is refused with "This recipe changed elsewhere — reload" and **Run it again**, because the form names ingredient lines by place. The import has no such check: it creates the recipe in the same request.
- Save sends a step in the form without its words, so a page left open across an update that changed the print still saves the form.
- A failed run reads **Couldn't put this in your house style**, with the reason and **Try again**.
- A saved recipe saves through `applyRestyle`. An import saves through `createRestyledRecipe`, which creates the author's recipe and applies the form over it, removing the new recipe if applying fails.
- Without a model, the recipe menu has no **Restyle steps**. A restyled recipe's menu shows **Restore original steps** instead, leading to the same page.

### The save and the restore

- `ref(id).restyle()` in `src/db/models/recipe/record.ts` refuses a layout that doesn't place every one of the recipe's lines exactly once ("The restyle does not place each of the recipe's N ingredient rows exactly once, so nothing was changed"). The lines keep their ids, amounts, units and foods.
- The first restyle copies the recipe as it stands: into `recipe.source_parts`, each part's name, its rows by id with a note each, and its steps as `{ title, text, summary, actions? }`; and into `recipe.source_lists`, its equipment and keeping. Later restyles overwrite neither. `recipe.restyled_at` is the stamp, shown as "Restyled" beside the source link.
- Steps are written by `layOut`, for a save and a restore alike. A step whose text is word for word an old step's, anywhere in the recipe, keeps that row (id, photo, links). A step written in an old one's place, in a part with the same name and the same number of steps, keeps its id and photo. Its links are the lines its actions use, or for a step in words those `suggestLinks` finds. Any other step is new. A photo only a dropped step named is deleted after the commit (`releaseImages`).
- `restoreSteps` lays the recipe out from `source_parts` again, puts `source_lists` back, and clears both and `restyled_at`. A recipe restyled before `source_lists` existed keeps the equipment and keeping it has. A row deleted since is skipped. A part added since under a new name and holding only new rows stays at the end, and any other new row goes to the author's part of its part's name, or the last part. It needs no model.
- A backup doesn't carry `source_parts`, `source_lists` or `restyled_at`, so a restored recipe has nothing to restore.

### In the background

`styleSaved` and `styleInBackground` (`src/server/ai/houseStyle.ts`), for a recipe an assistant imports, creates or edits, and for `style_recipe`.

- A form the check flags isn't written, and is recorded in Diagnostics, as is any other reason a recipe was left as it was.
- A change made meanwhile to what the pass reads (the parts, lines, steps, equipment or keeping: `methodOf`) wins. The form is dropped, and the pass runs once more over the recipe as it then stands, held to that, once for each time it finds a change. A change to anything else, such as a rating, a photo, tags or the name, leaves the pass good.
- A recipe restyled or restored on the Style page meanwhile is left as the household put it.
- A recipe with no steps is not styled: no stamp, and nothing kept as the original.
- One pass runs at a time for a recipe. A pass that fails is not tried again.
- What starts one is in [reference › MCP](mcp.md#per-tool).

### The lab

`bun run restyle <recipe> [--part <name>] [--backup <file.zip>] [--model <a,b> | --answer <file.json> [--revision]] [--prompt [--no-ask]]` (`src/server/ai/restyleLab.ts`, `restyleLabCli.ts`) fills one recipe's form and prints it with the check's verdict and the part and step counts. The recipe is a slug, an id or an exact name, rebuilt from `source_parts` when it has been restyled. The database is opened read-only (`openDatabaseReadOnly`) and nothing is written.

| Flag | Does |
|---|---|
| `--part` | Tries one part, by name |
| `--backup` | Reads the recipe from a backup file, loaded into memory, not the database |
| `--model` | Asks these models in turn, not the Restyle model chosen in Settings › AI model |
| `--prompt` | Prints the prompt and the answer's JSON Schema first |
| `--no-ask` | Stops after printing them. Implies `--prompt` |
| `--answer` | Reads a model's answer from a file, and asks no model. Not with `--model` or `--no-ask` |
| `--revision` | With `--answer`, prints the question the app would send back over that answer, in place of the report |

[Trying the AI on real recipes](../development/local.md#trying-the-ai-on-real-recipes) shows them in use.
