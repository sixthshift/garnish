# Ingredient lines and house style

Two subjects share this file: how an ingredient line is read and written back, and the house style: a step's form, how it prints, and the restyle that fills it. The explanations are [How Garnish reads an ingredient line](../understanding/ingredients.md) and [House style and restyle](../understanding/restyle.md).

## Ingredient lines

`parseIngredient(line, { units, definitions })` (`src/domain/recipes/ingredient/`) reads a line against the vocabulary it is handed. It is pure: no database, nothing created.

### What the parser returns

| Field | Holds |
|---|---|
| `quantity`, `quantityMax` | The amount, and a range's upper bound or null |
| `fixed` | True when the line led with `=` |
| `unit`, `definition` | The matched unit and ingredient, or null |
| `unitText` | The words the parser read in the unit's place |
| `definitionText` | The words the parser read as a name that no ingredient answers to |
| `note` | Everything else the line said |
| `originalText` | The line as given |

`unitText` and `definitionText` are not empty on every match. `200 g spring onions` gives `unitText` "g" beside the matched gram, and `2 tbsp chilli sauce or sriracha` gives `definitionText` "or sriracha" beside the matched chilli sauce. `reviewRow` (`bulkIngredients.ts`) empties each one whose slot matched, so only an unmatched slot's words reach a review, a proposal or an unattended save.

### How a line is read

- **Amount** (`parseQuantity`): integers, decimals, `a/b`, mixed numbers, the 18 fraction characters, and "a" or "an" as one. A range by `-`, `–`, `—` or `to` keeps both bounds; one that doesn't rise keeps the first. A leading `=` sets `fixed`.
- **Unit** (`parseUnit`): the longest of every unit's name, plural and abbreviation, ignoring case and ending at a word boundary (a hyphen counts as one), then `UNIT_ALIASES` (`T`, `t`, `tbs`, `tblsp`, `gr`, `mls`), matched with case. An abbreviation's full stop belongs to the unit. With no amount and nothing after it, the word is left for the ingredient. An `of` after a unit is dropped.
- **Two amounts**: a second amount after a slash, followed by a known unit and more words, goes to the note. The metric one is the amount, whichever came first (`IMPERIAL` in `parseIngredient.ts`).
- **Ingredient** (`parseDefinition`): brackets are lifted out (nested innermost first; an unclosed one takes the rest), and the head before the first comma is matched against every ingredient's name, plural and aliases, ignoring case. The longest match wins. The note is, in order: the alias's qualifiers (an alias holding the ingredient's whole name adds its other words; one that doesn't is a synonym and adds nothing), the words left after the match, the bracketed asides, and the comma tail.
- **Backtrack**: a line with an amount, no unit and no ingredient is tried again without its first word. The result is kept only if the rest is an ingredient, and the dropped word becomes `unitText`.

### What an unmatched word becomes

The parser only reports. Each caller decides.

| Caller | An unmatched ingredient | An unmatched unit |
|---|---|---|
| The editor's **Bulk add** and **Parse all** | Proposed, starting declined. Declined, the row commits text-only (`rowCommit`). | Proposed, starting declined. Declined, the word leads the note (`keptWord`). |
| An import's Check, or its editor with a model | Asked about: **Add**, **Pick**, **Keep as text**. | Asked about the same way. |
| A save nobody reviews: `saveRead` in `src/server/import/save.ts`, used by MCP `import_recipe`, the whole-library import and a lesson's practice recipe | Made only when the line was [read plainly](#read-plainly); otherwise the line is kept as text. The whole-library import passes `namedDefinitions` and makes every ingredient the export names. | Never made. The word leads the note. |
| MCP `create_recipe` and `update_recipe` (`documentFromMcp` in `src/server/mcp/recipeDocument.ts`) | Made when it is at most `MAX_NEW_FOOD_WORDS` (4) words, and listed under `createdIngredients`. A longer one is kept as text and listed under `textOnly`. | Never made. |
| MCP `match_ingredients` (`src/server/mcp/tools.ts`) | The model names the ingredient for a line. A name the household lacks is refused unless the model sends `newIngredient: true`, and then it is made, under `singularDefinition`'s singular. | Not asked. |

A line sent to the connector as `{ text, ingredient }` names its ingredient. The amount and unit are read from the line, and the words the parser would have given another ingredient go to the note.

#### Read plainly

`readConfidently` (`src/domain/recipes/import/review.ts`) holds when all of these do:

- No word is left in the unit's place: `unitText` is empty after `reviewRow`.
- The unmatched ingredient is one to three words.
- Each word starts with a letter and holds only letters, apostrophes and hyphens.
- No word is a joiner (`JOINERS`): and, or, to, of, for, with, plus, into, from, as, about.
- The first word is not a size or state (`DESCRIPTORS`): large, small, medium, big, extra, jumbo, heaped, level, generous, good, fresh, ripe, handful, handfuls.

`acceptUnattended` applies it. `3 sprigs of thyme` fails on "of", `2 large onions` fails on the word in the unit's place, and `1 tbsp green peppercorns` passes.

### A new ingredient's name

`singularDefinition` (`src/domain/recipes/ingredient/singular.ts`) makes the singular, keeping the line's word as the plural ("green peppercorns" makes "green peppercorn"; a doubtful plural such as "leaves" is kept as written). It is found first by `definitions.findOrCreate`, which answers to an ingredient's name, plural or alias, ignoring case.

### Writing a line back

`inflectIngredient` and `formatIngredient` write a line from the row: the amount as the unit shows it, the unit abbreviated when `use_abbreviation` is set, the ingredient's own name or plural, never the line's words, then the note after a comma. A row with no ingredient prints `originalText`. Display rules for amounts are in [Data model › Showing an amount](data-model.md#showing-an-amount).

### Measuring the parser

| Check | Compares | Doesn't compare |
|---|---|---|
| Round trip, `test/domain/recipes/ingredient/parseIngredient.test.ts` ("round trip over the seed corpus") | Every dev and sample ingredient written out and read back: amount, unit, ingredient, and no leftover `definitionText` | The note |
| Benchmark ratchet, `test/domain/recipes/ingredient/benchmark.test.ts` over `test/fixtures/ingredients/benchmark.ts` | Real lines, labelled by category: amount, unit and ingredient. A line marked `known` must stay wrong until its mark is removed. | The note |
| "keeps every word the line gave the ingredient", `test/domain/recipes/ingredient/parseDefinition.test.ts` | The note for words after the match, an alias's extra words, a synonym alias, and bracketed asides | Other line shapes |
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
| `noteIds` | Points to a note | The recipe's notes it points at, by id; absent for none. One the recipe lacks is dropped on save (`linksTo`). Not part of the print: the page draws the numbers (`noteNumbers`, `NoteLinks.tsx`) |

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
- **Metric**: the model never writes a measure the author gave only in °F, inches, ounces, pounds, fluid ounces, pints, quarts or gallons into the words. It writes the author's own figures and their unit in braces where the measure goes: "Heat the oven to {350 fahrenheit}", `{2-3 pound}`, `{8 or 9 inch}`, `{9 x 13 inch}`, `{change 25 fahrenheit}`. `measuresIn` reads what is in the braces, and `inMetric` puts each in its place in metric (`withMeasures` in `src/domain/recipes/form/metric.ts`) before the form is printed or read back. One there is no arithmetic for is said as given, and braces that hold no measure are a finding (`unplacedMeasures`). The reader is shown the author's figure behind the metric one, "177°C (author's 350°F)". Where the author gave a metric figure too, the model writes that one alone. A correction is asked for over the answer with its measures as given. A line whose unit is imperial is shown in metric beside the form (`inHouseUnits`) and converted when it is applied. Weights and volumes round to 1 under 10, to 5 under 100, then to 10, and from 1000 to one decimal of a kilogram or litre; lengths to the millimetre under an inch, then to the half centimetre; °F to the degree. Volumes are American, but for `british pint`, which the model names where the recipe is British, Irish or Australian.
- **The prompt** (`restylePrompt`): the task, `PURPOSE` (what matters to the cooking is kept and nothing is invented), `FORM_INSTRUCTIONS` with one worked recipe (`EXAMPLE`), then the recipe. An import's question shares `PURPOSE`, `formRules` and the example. A correction is the same question with the answer and the problems after it (`amendment`). All of it but the recipe is the same every time. Every part is sent. Ingredient lines are numbered through the whole recipe (`#1`, `#2`…), and a line with an ingredient carries `(ingredient: …)`, lower-cased. Equipment and keeping the recipe already has are listed. A recipe with no steps isn't sent.
- **The answer**: `equipment`, `keeping`, and for each part its name, its lines by number with a note each, and its steps as `{ title, actions }`, with `uses` by line number and `seeNotes` by the recipe's notes' numbers. The notes are in the question only when an action already points at one, and that action's line is marked "(see note 2)". It may lay the recipe out afresh and move lines between parts, but it has nothing with which to rewrite an amount, unit or ingredient. A line the answer leaves out goes back to its own part (`placeLines`). A line placed twice, or one the recipe lacks, is malformed.
- **Revisions**: a form with something serious found in it is sent back with every finding, the serious ones first (`revisePrompt`, `revisionProblems`), up to `MAX_REVISIONS` (3) times within the run's time. What only reads badly doesn't send it back by itself. A revision is read again, and replaces the form only when it weighs less (`checkWeight`: 100 for each serious finding, 1 for each other, and one that couldn't be read never does). Sending back stops at the first revision that is no better or fails, or with under a minute left. Timeouts are in [reference › AI](ai.md#uses).

### The check

`checkForm` in `src/server/ai/restyle.ts`: a question to the Restyle model (`formCheck.ts`: `formCheckPrompt`, `FORM_CHECK_JSON_SCHEMA`, `parseFormCheck`) over the author's recipe and the form as the page draws it, each note under its line, with their ingredient lines and notes, equipment and keeping. It answers `RestyleCheck` (`src/domain/recipes/style/`): `{ ok, findings, unread }`.

What it holds the form to:

| Run | Held to |
|---|---|
| A first restyle | The recipe as it stands |
| A recipe restyled before, on the Style page or by `style_recipe` | The author's version in `source_parts` (`authorOriginal`), with a line added since counted at the end of the author's last part. |
| A background pass after an assistant's edit, or over a recipe partly in words | The recipe as it stands |

| A finding (`FormFinding`) | |
|---|---|
| `kind` | `lost`, `changed` or `added`: serious (`isSerious`), so `ok` is false. `reading`: reported only |
| `quote` | The words it is about: the author's for lost and changed, the form's otherwise |
| `problem` | One sentence, shown to the household after its step's number |
| `fix` | One sentence, sent back with the form |
| `step` | The form's step by its number through the recipe, or 0. Editing that step on the page removes the finding (`findingsLeft`) |
| `line` | The form's ingredient line by its number through the form's parts (`Line 3:` in the prompt), or 0. Changing that line on an import's Review removes the finding |

What code adds:

| | Behaviour |
|---|---|
| `unfoundNumbers` | The author's numbers, with their units, that are nowhere in the form, listed in the question for the reader to weigh. Compared in a normal form (`160c`) and named as the author wrote them ("160°C"). Not missing: an imperial figure beside a metric one that agrees with it, or that the form gives in metric, 0.5 for ½, "the full 18" for "18 hours", a pointer such as "(Note 5)" |
| `structuralFindings` | `lost` when an ingredient line isn't placed exactly once, or when none of the author's method is there. `reading` when a step has nothing in it or `uses` names a line the recipe lacks |
| `unread` | Why the reader couldn't answer, else null. `ok` is then false, and `findings` are the two rows above |

A form with something serious found in it is recorded as a warning in `diagnostic_event` (`refusedCheckReport`). One that couldn't be read is recorded as the failed question.

### The Style page

- `src/domain/recipes/components/style/` (`StyleSpace`, `StyleCompare`, `useStyleSpace`, `styleSession.ts`). It starts the run on arrival and shows **As written** (**As it is now** for a recipe restyled before) and **In your house style** side by side, stacked on a phone with the house style first. A radio heading on each chooses the version to save, the whole recipe at once. It always starts on the house style. A finding is drawn on its step or ingredient line, and one about neither heads that card, as does **Not checked against the original** (`findingsLeft`). The footer repeats what is serious (`saveWarning`).
- Both versions are drawn with the recipe page's own `MethodLead`, `StepWords` and `Keeping`.
- While the house style is chosen, each step has **Edit**: `StepFormEditor` for a form, a text box for a step in words. Save is refused while a line is empty: "Step 2, line 1: say what to do, or remove the line."
- Save reads **Save in house style**. For the other version it reads **Save as written** on an import, **Keep as written** on a saved recipe, or **Keep as it is** on one restyled before. A form that changes nothing, or a run that failed, shows the recipe once.
- `restyleSteps` answers with the `updatedAt` of the recipe it read, and `applyRestyle` takes it back as `expectedUpdatedAt`. A recipe saved since is refused with "This recipe changed elsewhere — reload" and **Run it again**, because the form names ingredient lines by place. The import has no such check: it creates the recipe in the same request.
- Save sends a step in the form without its words, so a page left open across an update that changed the print still saves the form.
- A failed run reads **Couldn't put this in your house style**, with the reason and **Try again**.
- A saved recipe saves through `applyRestyle`. An import saves through `createRestyledRecipe`, which creates the author's recipe and applies the form over it, removing the new recipe if applying fails.
- Without a model, the recipe menu has no **Restyle steps**. A restyled recipe's menu shows **Restore original steps** instead, leading to the same page.

### The save and the restore

- `ref(id).restyle()` in `src/db/models/recipe/record.ts` refuses a layout that doesn't place every one of the recipe's lines exactly once ("The restyle does not place each of the recipe's N ingredient rows exactly once, so nothing was changed"). The lines keep their ids and ingredients, and their amounts and units but for an imperial one, which is put in metric (`metricAmount`).
- The first restyle copies the recipe as it stands: into `recipe.source_parts`, each part's name, its rows by id with a note each, its steps as `{ title, text, summary, actions? }`, and `amounts`, by row id, what each converted row had; and into `recipe.source_lists`, its equipment and keeping, with the parts the last restyle made with no ingredients (`madeParts`), which a restore takes away. A form with `notes`, which only an import's has, replaces the recipe's notes and keeps the author's there (`notes`), with the ids of those it wrote (`leftNotes`), and each of its notes names the rows that point at it (`rows`); any other leaves them. When a recipe with kept notes is restyled again, the check is shown them and the recipe's own (`runRestyle`). Later restyles overwrite neither, but add the amounts of any row they convert. `recipe.restyled_at` is the stamp, shown as "Restyled" beside the source link.
- Steps are written by `layOut`, for a save and a restore alike. A step whose text is word for word an old step's, anywhere in the recipe, keeps that row (id, photo, links). A step written in an old one's place, in a part with the same name and the same number of steps, keeps its id and photo. Its links are the lines its actions use, or for a step in words those `suggestLinks` finds. Any other step is new. A photo only a dropped step named is deleted after the commit (`releaseImages`).
- `restoreSteps` lays the recipe out from `source_parts` again, puts back each kept amount whose row still has the converted one, puts `source_lists` back, its `notes` followed by any the recipe has that aren't in `notes` or `leftNotes`, and clears both and `restyled_at`. A recipe restyled before `source_lists` existed keeps the equipment and keeping it has. A row deleted since is skipped. A part added since under a new name and holding only new rows stays at the end, and any other new row goes to the author's part of its part's name, or the last part. It needs no model.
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

`bun run restyle <recipe> [--part <name>] [--backup <file.zip>] [--model <a,b> | --answer <file.json>] [--prompt [--no-ask]]` (`src/server/ai/restyleLab.ts`, `restyleLabCli.ts`) fills one recipe's form and prints it with the check's verdict and the part and step counts. The recipe is a slug, an id or an exact name, rebuilt from `source_parts` when it has been restyled. The database is opened read-only (`openDatabaseReadOnly`) and nothing is written.

| Flag | Does |
|---|---|
| `--part` | Tries one part, by name |
| `--backup` | Reads the recipe from a backup file, loaded into memory, not the database |
| `--model` | Asks these models in turn, not the Restyle model chosen in Settings › AI model |
| `--prompt` | Prints the prompt and the answer's JSON Schema first |
| `--no-ask` | Stops after printing them. Implies `--prompt` |
| `--answer` | Reads a model's answer from a file, and asks no model. Not with `--model` or `--no-ask` |

[Trying the AI on real recipes](../development/local.md#trying-the-ai-on-real-recipes) shows them in use.
