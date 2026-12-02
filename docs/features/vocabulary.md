# How the household's vocabulary works

A walkthrough of garnish's reference data for someone who has to read, run or change it: the foods, units, aisles and tags every recipe, shopping list and import leans on, where they come from, how they are edited and merged in Settings, and what happens to the recipes that use them. [reference › Data model](../reference/data-model.md#data-model), [reference › Persistence rules](../reference/persistence.md#persistence-rules) and [reference › API](../reference/api.md) are the reference, and [decisions.md](../decisions.md) rows 47, 69, 121, 128, 170, 177, 184 and 233 record why it was built this way. This page explains how it works. How a single ingredient line is *read* against these tables is [ingredients.md](ingredients.md) and is not repeated here.

Each section describes the idea in plain words first and then points to the code. Every example below was captured by running the real code against a fresh database with the starter vocabulary, with a fake web page standing in for the internet and no AI model. Long output is trimmed and says so.

---

## 1. The idea in one paragraph

A recipe line such as "1 bunch spring onions, sliced" is only useful to garnish once it knows that "bunch" is a unit and "spring onion" is a food, because that is what lets it scale the line, put it on the shopping list in the right aisle and add it to another recipe's spring onions. So garnish keeps four short lists that belong to the household rather than to any one recipe: **foods** (each with its plural, the other names it goes by, its aisle and a few facts about buying and measuring it), **units**, **aisles** in the order the household walks the shop, and **tags**. A recipe never stores the word "spring onion"; it stores a pointer to the food row, and keeps the line as it was written beside it. A new database starts with a ready-made list of 755 Australian foods and 15 units. After that the lists grow as recipes come in, and the household tidies them in Settings: renaming, adding other names, and **merging** two rows that turn out to be the same thing, which moves every recipe pointing at one onto the other. Throughout, the household's own names win: nothing garnish adds later overwrites a name the household chose.

Everything below is detail on that paragraph.

---

## 2. What is involved

```
                        ┌──────────────── where words come from ────────────────┐
   the seed (every start)    an import       the editor     the MCP connector    cooking review
   15 units by name,         (page, paste,   (Bulk add,     (create/update_      (a kept swap)
   starter foods once        file)           Parse all)     recipe)
          │                      │               │               │                   │
          ▼                      ▼               ▼               ▼                   ▼
 ┌───────────────────────────────────────────────────────────────────────────────────────────┐
 │  food ── aisle          unit           tag                                                │
 │   │  name, plural,      name, plural,  name, slug                                         │
 │   │  aliases,           abbreviation,                                                     │
 │   │  on hand,           fractions,      beside the food, not on it:                       │
 │   │  made by a recipe   portion         food_conversion  food_pack  food_library          │
 └───┼───────────────────────────────────────────────────────────────────────────────────────┘
     │ pointed at by id from
     ▼
 ingredient rows · alternative items · shopping lines · recipe yields · recipe_tag
     ▲
     │ Settings › Foods, Units, Aisles, Tags: edit, add other names, merge, delete
```

| What | In plain words | In the code |
|---|---|---|
| **Food** | The thing itself, as the household calls it: "spring onion", "plain flour". It also holds its plural, its other names (aliases), its aisle, whether it is always on hand, and which recipe makes it, if any. | `food` table, `src/db/models/food/`; type `FoodRow` in `src/domain/recipes/reference/reference.ts` |
| **Alias** | Another name the same food answers to: "scallion" for spring onion. Matched exactly, so a countable alias lists its plural too. | `food.aliases`, a JSON list of strings |
| **Conversion** | A fact about measuring one food: "1 cup of plain flour is 125 g". | `food_conversion`, carried on the food as `conversions` |
| **Pack size** | A size the food is sold in: butter in 250 g and 500 g blocks. | `food_pack`, kept beside the food (decisions.md row 184) |
| **Library link** | The household's correction of which library article a food is about. | `food_library` (`038_food_library.sql`, row 233), `src/db/models/library/` |
| **Unit** | A measure: its name, plural, abbreviation, whether to show it abbreviated, whether amounts show as fractions (½) or decimals (0.5), and whether it cuts one item so the food stays singular ("2 slices lemon"). | `unit` table, `src/db/models/unit/` |
| **Aisle** | A heading on the shopping list, in walking order. | `aisle` table (`name`, `position`), `src/db/models/aisle/` |
| **Tag** | A free label on a recipe, for whatever the fixed facets do not cover. | `tag` and `recipe_tag`, `src/db/models/tag/`; the naming rule in `src/domain/recipes/reference/tagName.ts` |
| **The seed** | What every database is given: the units on every start, the starter foods once. | `src/db/seed/` (`seed.ts`, `units.ts`, `foods.ts`, `foodPlurals.ts`, `packs.ts`, `starter.ts`) |
| **Settings tabs** | Where the household edits all of this. | `src/app/features/settings/components/`: the food list (phone) and grid (desktop), `tabs/UnitsTab.tsx`, `tabs/AislesTab.tsx`, `tabs/TagsTab.tsx` |
| **Server functions** | The calls Settings makes. | `src/api/rpc/foods.ts`, `units.ts`, `aisles.ts`, `tags.ts` |

Names of foods, units, aisles and tags are unique ignoring case: the SQL declares each `name` column `COLLATE NOCASE`. Every name is trimmed on the way in (`cleanName` in `src/lib/names.ts`), and an empty one is refused.

---

## 3. One case, end to end: "green shallots" and "spring onion"

In New South Wales, spring onions are often sold and written as "green shallots". The starter list's `spring onion` answers to six other names, and "green shallot" is not one of them. This is the database a new install begins with:

```json
{ "name": "spring onion", "pluralName": "spring onions",
  "aliases": ["green onion", "green onions", "scallion", "scallions", "green onion stems", "spring onion stems"],
  "aisle": "Fruit & veg", "skipShopping": false, "conversions": [] }
```

### ① An import makes a second food

The household asks an assistant to import a pork san choy bow through the MCP connector's `import_recipe`, which saves with nobody to review it (`saveRead` in `src/server/import/save.ts`; see [import.md](import.md)). The page lists `1 bunch green shallots, thinly sliced`. The reader finds the unit "bunch", but no food starts with "green shallots", so the words are left over. An unattended save accepts every proposal, so it makes a food of them through `foods.findOrCreate`. The answer says so:

```json
{ "status": "imported", "foodsCreated": ["green shallots"], "unitsCreated": [], "readBy": "schema" }
```

The new food has only a name. It has no plural, no other names and no aisle:

```json
{ "name": "green shallots", "pluralName": null, "aliases": [], "aisle": null, "skipShopping": false }
```

On the import screen the same line would have stopped at Check with **Add**, **Pick** and **Keep as text**, and picking "spring onion" there would have avoided the new food. Nothing remembers that pick, though: garnish does not learn from corrections (decisions.md row 47).

### ② The household notices

The symptoms show up elsewhere:

- On the shopping list, the san choy bow's line sits under **Other** at the foot of the list instead of in Fruit & veg, because the new food has no aisle.
- Adding a fried rice that uses "3 spring onions" puts a second onion line on the list, because the list merges by food and these are two foods.
- In Settings › Foods the Recipes column (`listFoodUsage`, which counts each recipe once per food) shows both rows in use:

```json
[{ "food": "green shallots", "recipes": 1 }, { "food": "spring onion", "recipes": 1 }]
```

### ③ Merge

On a phone the food's ⋯ menu (or its sheet) has **Merge into…**; on a desktop the grid row's menu and the details pane have **Merge**. The dialog (`MergeDialog.tsx`) reads:

> **Merge green shallots?**
> green shallots will be deleted. Every ingredient using it will point at the food you pick below instead.
> [Merge into: spring onion ▾]  [Merge]

Merge calls the `mergeFood` server function, which checks that both foods exist (otherwise it answers not-found) and then calls the food repository's `merge(sourceId, targetId)`. Inside one database transaction it:

1. points every ingredient row that used "green shallots" at "spring onion";
2. points every alternative item (a "you can use this instead" food under a line, decisions.md row 199) at "spring onion", and then removes any alternative that would now offer spring onion as an alternative to itself;
3. deletes the "green shallots" row. The database's own rules then remove what hung off it: its conversions, its pack sizes and its library link go with it (they cascade). Nothing of the source is copied to the target.

If any step fails, none of it happens. Merging a food into itself does nothing and returns the food.

The recipe afterwards. The line as written is kept; what changed is the food it points at, so the recipe page now writes the line with the household's name:

```
originalText                              food              shown on the page
1 bunch green shallots, thinly sliced  →  spring onion  →   1 bunch spring onions, thinly sliced
```

Two things the merge does **not** do, both seen in this run:

- **It does not keep the old name.** "spring onion" comes out of the merge with exactly the six aliases it had before.
- **It does not repoint shopping-list lines.** The list line for the san choy bow pointed at "green shallots". When that row was deleted, the line's food was set to nothing by the database, and because a food line stores no text of its own, the line was left with only its amount and unit and nothing to show:

```json
before: { "food": "green shallots", "quantity": 1, "unit": "bunch", "text": "" }
after:  { "food": null,             "quantity": 1, "unit": "bunch", "text": "" }
```

(See §7. The fix for now is to remove the line and add the recipe again.)

### ④ The next import makes it again

Because the merge kept no alias, the next recipe that says "green shallots" is read exactly as the first was. A spring onion omelette imported straight after the merge:

```json
{ "foodsCreated": ["green shallots"] }
```

### ⑤ Teaching the name

The lasting fix is to give "spring onion" the other name. On a phone, the food's sheet shows its other names as chips with a field to add one (`FoodSheet.tsx`); on a desktop, the grid's **Also called** cell edits in place (`FoodsGrid.tsx`); the full editor has an **Aliases** box, one name per line (`FoodEditSheet.tsx`). All three save through `updateFood`. Since an alias is matched exactly, both numbers go in:

```json
{ "name": "spring onion",
  "aliases": ["green onion", "green onions", "scallion", "scallions", "green onion stems", "spring onion stems",
              "green shallot", "green shallots"] }
```

After a second merge of the omelette's "green shallots", the next import reads both forms as spring onion and creates nothing:

```json
{ "foodsCreated": [],
  "rows": [
    { "originalText": "4 green shallots, cut into batons", "food": "spring onion", "shown": "4 spring onions, cut into batons" },
    { "originalText": "1 bunch green shallots, sliced",    "food": "spring onion", "shown": "1 bunch spring onions, sliced" }] }
```

The new names also count when a step is linked to the ingredients it mentions, and when the library matches a food to its article, because both read a food by its name, plural and aliases.

So, in short: **merge cleans up the past, an alias fixes the future.** Doing both takes two actions, in either order.

---

## 4. The variations

### Renaming a food

Renaming changes one row, and every recipe follows, because recipes point at the food by id. Renaming "mayonnaise" to "whole-egg mayonnaise" changed how a slaw's line is shown:

```
originalText                    food                   shown
2 tbsp whole-egg mayonnaise  →  whole-egg mayonnaise →  2 tbsp whole-egg mayonnaise, whole-egg
```

The trailing ", whole-egg" is the note the reader split off when the line was first read against the old name. Notes are stored, not recomputed, so a rename can leave a note that repeats the new name. Re-reading the line (Parse all in the editor) fixes it.

Renaming onto a name another food already has fails, because names are unique. The starter list has "kewpie mayonnaise", so renaming "mayonnaise" to "Kewpie mayonnaise" is refused by the database (`UNIQUE constraint failed: food.name`), and the app says "Could not save food" (the full editor) or "Could not save mayonnaise" (an in-place edit). For foods there is no offer to merge instead; for tags there is (below).

### Deleting a food that recipes use

Delete first asks `usingFood` which recipes use the food and lists them in the confirm dialog (`UsageConfirmDialog.tsx`) with "they will keep the ingredient without a food." Deleting "red cabbage", used by a slaw:

```
before:  "1/4 red cabbage, shredded"   food red cabbage   shown "0.25 red cabbage, shredded"
after:   "1/4 red cabbage, shredded"   food none         shown "1/4 red cabbage, shredded"
```

The line becomes a text-only line: the recipe page shows the original text, and the line no longer scales or merges on the shopping list. The food's conversions, pack sizes and library link go with it, an alternative item naming it is removed, and shopping-list lines lose their food, as in the merge above.

### Deleting a unit, and where new units come from

Settings › Units has no **Add** button. A unit arrives only through a recipe: the editor or an import's Check when a person approves one, or an unattended import, which accepts every unmatched unit word on a line that has a food. An onion soup with `2 large onions, diced` imported through the connector made a unit called "large":

```json
{ "unitsCreated": ["large"], "rows": [{ "originalText": "2 large onions, diced", "food": "onion", "unit": "large" }] }
```

Deleting "large" (`usingUnit` names the soup first, "they will keep the ingredient or yield without a unit.") left the line reading `2 onions, diced`, with the original text still stored. Ingredient rows and recipe yields that used the unit lose it.

Merging units (`mergeUnit`) repoints ingredient rows and recipe yields, then deletes the source. It does **not** repoint a food's conversions or pack sizes in that unit, and those rows are deleted with the unit. In a test run, a household unit "Cups" carried plain flour's "1 Cups = 125 g"; after merging "Cups" into "cup" the flour had no conversions left.

The fifteen seeded units come back by name on every start (`seed()` runs whenever the server opens the database). Deleting, merging away or renaming "pound" is therefore undone the next time the server starts.

### A conversion

A conversion is a measuring fact about one food (decisions.md row 69), typed in the food's full editor as two amounts and two units. With "1 cup = 125 g" on plain flour, `convert` in `src/domain/recipes/reference/convert.ts` gives:

| Asked | Answer |
|---|---|
| 2 cups plain flour in g | 250 |
| 300 g plain flour in cups | 2.4 (the reverse is worked out, not stored) |
| 2 cups caster sugar in g | none: the sugar has no conversion of its own |
| 2 cups plain flour in kg | none: nothing links grams to kilograms |
| 1 tbsp plain flour in g | none: nothing links tablespoons to cups |

`convert` builds a small map of which units connect for this food: the food's own conversions, in both directions, plus each of the two units' own "standard" link ("1 kg is 1000 g", `unit.standard_quantity` and `standard_unit_id`). Then it looks for the shortest route. Once kilogram was given a standard link to 1000 g, "2 cups flour in kg" became 0.25. The seeded units carry no standard links, and Settings has no field to set one, so on a fresh install a conversion comes only from a food's own rows. That is why "1 cup flour" and "300 g flour" merge into one line on the shopping list once the flour has its conversion, and why grams and kilograms of the same food do not (see [shopping.md](shopping.md) and [scaling.md](scaling.md)).

### Pack sizes, on hand, made by a recipe and the library

These are extra facts about a food, each edited in the full food editor:

- **Sold in** (`food_pack`, row 184): the sizes the shopping list rounds a line up to. Saved with `setFoodPacks`, which replaces the whole set. Some forty starter foods have Australian sizes from the start (butter: 250 g, 500 g).
- **On hand** (`skip_shopping`, rows 23 and 175): the food goes onto the shopping list already ticked. Twelve starter foods are on hand: salt, black and white pepper, salt and pepper, water, ice, caster and white sugar, and four oils.
- **Made by a recipe** (`recipe_id`, row 70): a food such as "hollandaise" can point at the recipe that makes it, and a parent recipe's line then links to it and scales it. A recipe's own menu has "Make this a food" (`foodForRecipe`), which finds or makes a food named exactly as the recipe, capitals included, and points it back.
- **In the library** (`food_library`, row 233): the library matches a food to an article by its names; when it is wrong the household picks the right one, or none, and the link wins.

### An aisle reorder

The Aisles tab is a drag list (`ReorderList`), not a table. A drop sends the full new order to `reorderAisles`, which sets every aisle's `position` to its place in the list, in one transaction. Moving Pantry to the top:

```
0 Pantry · 1 Fruit & veg · 2 Bakery · 3 Deli · 4 Butcher · 5 Seafood · 6 Dairy & eggs · 7 Baking · 8 Spices · 9 International · 10 Drinks · 11 Freezer
```

The shopping list groups lines by their food's aisle in that order, with lines whose food has no aisle under **Other**, after the aisles. The tab has Rename and Delete but no Add. New aisles are made from a food's editor, whose Aisle field offers to create what is typed (`findOrCreateAisle`, which reuses an aisle of the same name in any case and otherwise puts the new one at the end: "asian grocer" went in at position 12). Deleting an aisle leaves its foods with no aisle, and the confirm says "Foods in this aisle keep their place on the shopping list with no aisle."

### Tags

Tags follow one naming rule wherever they come in (`tagName`, row 170): spaces collapsed, a leading `#` dropped, the first letter capitalised and the rest left as typed. Two names are the same tag when they match ignoring case (`tagKey`). `findOrCreate("#one  pot")` and `findOrCreate("One Pot")` both gave the tag **One pot**, slug `one-pot`.

New tags are not made by an import without a person (row 171). An import offers a page's new tags unticked, and an unattended import takes only the ticked ones, so a dal page whose keywords were "vego, curry" was saved with no tags at all. Tags are made when a recipe is saved with them, from the editor's tag picker (row 172), and the Tags tab has no Add.

Merging tags (`mergeTag`) gives every recipe carrying the source tag the target tag as well (a recipe that already had both is left with one) and deletes the source. A dal tagged both *Vego* and *Vegetarian*, merged Vego into Vegetarian, ended with `["Vegetarian"]`. Renaming a tag onto a name another tag already has asks to merge into it instead of failing (`renameClash` in `TagsTab.tsx`, row 174).

---

## 5. Where the vocabulary comes from, and why the household's names win

### The seed

`seed()` (`src/db/seed/seed.ts`) runs in one transaction every time the server opens its database, and from `bun run seed`. A fresh database comes out with:

```
units 15 · foods 755 · aisles 12 · tags 0
seed_batch: starter-foods-1, starter-foods-2, starter-packs-1
```

Units and the starter foods are added by different rules, and the difference is deliberate:

- **Units** (`units.ts`): the fifteen are inserted by name every time, skipping any the database already has by that name. Metric first; imperial ounce and pound exist but are never the default; weights and volumes show decimals, spoons and cups show fractions; piece and slice are "portion" units.
- **Starter foods** are applied **once per database**, as named batches recorded in `seed_batch` (`018_seed_batch.sql`). Foods are renamed, merged and deleted far more often than units, and a merged-away food that came back each morning would undo the household's work (rows 121, 128).
  1. `starter-foods-1` (`foods.ts`, `seedStarterFoods` in `starter.ts`): twelve aisles in walking order (Fruit & veg, Bakery, Deli, Butcher, Seafood, Dairy & eggs, Pantry, Baking, Spices, International, Drinks, Freezer) and the foods, drawn from about 2,000 recipes on Australian and British sites. Names are the Australian shelf's, aliases carry the US and UK words, and a compound such as "lemon juice" is a food of its own whenever its head is, so the longest-match reader does not swallow it (see [ingredients.md](ingredients.md)).
  2. `starter-foods-2` (`foodPlurals.ts`): 36 corrections to the first batch's plurals. Foods counted by the piece take a singular name ("tea bags" becomes "tea bag", with "tea bags" its plural), and an alias gains its other number.
  3. `starter-packs-1` (`packs.ts`): pack sizes for 41 starter foods.

Each batch is careful with what is already there. An existing aisle is reused by name. A starter food is skipped when an existing food already answers to its name as a name, plural or alias, and one that goes in leaves out any word another food already answers to. An existing food with the starter food's own name gains only the aliases nothing else claims. A correction applies only where the food is still as the first batch left it; a food the household renamed or deleted, or whose plural it set, is left alone. A later change to the list is a new batch with a new name, never an edit to an old one.

Dev data defines no units, aisles or foods of its own: the sample recipes name the seed's through `src/db/dev/references.ts`, which throws for a name the seed lacks (row 129).

### Every later way in finds before it makes

Each place that writes a recipe looks for the household's row before making one:

| Way in | How it finds a food | When it makes one |
|---|---|---|
| Recipe save (editor, import's Check) | By id, then by exact name ignoring case (`resolveFood` in `src/db/models/recipe/repo.ts`) | A placeholder the person approved, by name |
| Unattended import (`import_recipe`, whole-library import) | The reader matched name, plural and aliases first | Every unmatched food word, via `foods.findOrCreate` |
| MCP `create_recipe` / `update_recipe` | The reader; the model may also name the food outright | An unmatched name of four words or fewer; longer is kept as text ([mcp.md](mcp.md)) |
| Cooking review's kept swap | `foods.findOrCreate` by name | A swap whose food name is new |
| "Make this a food" | `foods.findOrCreate` with the recipe's name | When no food has that name |

A recipe write never changes an existing food, unit or aisle row: it only points at it. A backup restore writes the backup's rows exactly as they are. And the connector's instructions tell a model to call `list_foods` first and use the household's own name ("if the household calls it 'spring onion', write 'spring onions', not 'scallions'"). Together these are what "the household's names win" means in practice: the household's spelling is the one recipes are shown in, and nothing garnish does later overwrites it.

`findOrCreate` itself compares only the **name**, not the plural or aliases. `foods.findOrCreate("Spring Onion")` returned the existing spring onion, but `foods.findOrCreate("spring onions")` made a new food called "spring onions". In the import and connector paths this does not matter, because the reader has already matched plurals and aliases before `findOrCreate` is reached. It does matter for "Make this a food" and the cooking review, which call it with a raw name.

---

## 6. What is kept where, and what a backup carries

| Thing | Where | In a backup? |
|---|---|---|
| Foods: name, plural, aliases, aisle, on hand, made by | `food` | yes |
| A food's conversions | `food_conversion`, cascades from the food and from either unit | yes, under each food |
| A food's pack sizes | `food_pack`, cascades from the food and from its unit | yes, under each food (`packs`) |
| A food's library link | `food_library`, cascades from the food | yes, under each food (`library`) |
| Units | `unit` | yes |
| Aisles and their order | `aisle.position` | yes |
| Tags, and which recipes carry them | `tag`, `recipe_tag` (cascades from the tag) | yes; a recipe lists its `tagIds` |
| Which batches this database has had | `seed_batch` | no: a restore keeps the database's own record, so the starter foods are not re-applied over a restored household |
| Usage counts (Recipes columns) | computed on each read | no |

The format is in [reference › Backup](../reference/backup.md) and how it runs is [backup.md](backup.md). What happens to the things that point at a vocabulary row when it goes:

| Deleted or merged away | Ingredient rows | Shopping lines | Other rows |
|---|---|---|---|
| Food, **deleted** | lose their food (text kept) | lose their food | conversions, packs, library link and alternative items naming it are deleted |
| Food, **merged** | repointed to the target | lose their food | alternative items repointed; the source's conversions, packs and link deleted |
| Unit, **deleted** | lose their unit | lose their unit | recipe yields lose it; conversions and packs in it are deleted; another unit's standard link to it is cleared |
| Unit, **merged** | repointed | lose their unit | yields repointed; conversions and packs in it deleted |
| Aisle, deleted | — | food falls under Other | foods keep existing with no aisle |
| Tag, deleted or merged | — | — | its `recipe_tag` rows go; a merge first adds the target tag |

---

## 7. What can go wrong

| What happens | Why | What to do |
|---|---|---|
| The same food appears twice under two names | An unattended import or a quick "Add" made a food for a name the household's food did not answer to | Merge, then add the name as an alias (§3) |
| A merged-away name comes back on the next import | A merge keeps no alias | Add the alias by hand |
| A shopping line shows as blank after a merge or delete | Shopping lines are not repointed; a food line keeps no text | Remove the line and add the recipe again |
| A food's conversions or pack sizes vanish after a unit merge | They are deleted with the source unit rather than moved | Re-enter them on the food |
| A deleted or renamed seeded unit is back after a restart | The fifteen units are re-added by name on every start | Keep the seeded unit; edit its plural or abbreviation instead of its name |
| An unattended import reads a size word as a unit | "2 large onions" makes a unit "large"; "4 green shallots" reads "green" as a unit and "shallot" as the food | Delete the unit, or merge it; fix the line in the editor |
| Renaming a food fails with "Could not save …" | Another food already has that name, ignoring case | Merge into that food instead |
| A rename leaves a doubled word on a line | The note was split off against the old name and is stored | Parse the line again in the editor |

---

## 8. Limits

- No learning: picking a food for an unknown word on the Check screen, or merging, never adds an alias. That is decided (decisions.md row 47: fuzzy matching and learning from corrections are deferred).
- Matching is exact, so every number of a countable alias must be listed ("green shallot" and "green shallots").
- Settings has no Add for units, aisles or tags, and no field for a unit's standard link. A `createAisle` server function exists but nothing in the app calls it.
- The merge dialog does not list the recipes it will touch, though the delete dialog does.
- A food's merge or delete does not reach a plan entry's saved choices (JSON, not a foreign key). A choice naming a food that is gone is ignored and the line keeps its own food ([scaling.md](scaling.md)).
- Unit and food names are unique only by name: nothing stops a unit called "cups" beside "cup", whose plural is "cups".

---

## 9. Map of the code

```
src/domain/recipes/reference/
  reference.ts        the types (FoodRow, Unit, Aisle, Tag…) and the zod inputs (FoodCreate, FoodMerge, AisleReorder…)
  convert.ts          convert(): a food's conversions plus the units' standard links, shortest route
  tagName.ts          tagName, tagKey, tagNamesFrom: the one rule for a tag's name (row 170)

src/db/models/
  food/schema.ts      food, food_conversion, food_pack
  food/repo.ts        list, usage, summaries, create, update, setConversions, packs, setPacks,
                      remove, findOrCreate, merge
  unit/repo.ts        list, create, update, remove, findOrCreate, merge
  aisle/repo.ts       list, create, update, remove, findOrCreate, reorder
  tag/repo.ts         list, usage, create, update, remove, findOrCreate (by tag key), merge
  library/repo.ts     links, setLink (food_library)
  recipe/repo.ts      resolveFood / resolveUnit / resolveTag: how a recipe save finds or makes a row

src/db/seed/
  seed.ts             seed(): units by name, then the three batches, then the guides, in one transaction
  units.ts            the fifteen units
  foods.ts            STARTER_AISLES, STARTER_FOODS (starter-foods-1)
  foodPlurals.ts      FOOD_PLURALS (starter-foods-2)
  packs.ts            STARTER_PACKS and seedStarterPacks (starter-packs-1)
  starter.ts          seedStarterFoods, seedFoodPlurals: the household-wins rules

src/api/rpc/
  foods.ts            listFoods, listFoodUsage, listFoodSummaries, createFood, updateFood,
                      listFoodPacks, setFoodPacks, deleteFood, foodForRecipe, usingFood, mergeFood
  units.ts            listUnits, updateUnit, deleteUnit, usingUnit, mergeUnit
  aisles.ts           listAisles, createAisle, updateAisle, deleteAisle, findOrCreateAisle, reorderAisles
  tags.ts             listTags, listTagUsage, updateTag, deleteTag, usingTag, mergeTag

src/app/features/settings/components/
  mobile/FoodsList.tsx, mobile/FoodSheet.tsx      Foods on a phone: list, quick sheet (aliases, aisle)
  desktop/FoodsGrid.tsx, desktop/FoodDetails.tsx  Foods on a desktop: editable grid and details pane
  food/FoodEditSheet.tsx, food/saveFood.ts        the full food editor and its save
  food/useFoodActions.tsx                         edit, delete and merge, shared by both layouts
  tabs/UnitsTab.tsx, UnitEditSheet.tsx            Units, over DataTable
  tabs/AislesTab.tsx                              Aisles, a drag list
  tabs/TagsTab.tsx                                Tags, over DataTable
  MergeDialog.tsx                                 the merge confirm for foods, units and tags
src/components/ui/UsageConfirmDialog.tsx          the delete confirm that lists the recipes affected

src/db/migrations/001_init.sql (food, unit, aisle, tag), 006_conversions.sql, 018_seed_batch.sql,
  026_food_pack.sql, 038_food_library.sql
```
