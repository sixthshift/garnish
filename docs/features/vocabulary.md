# How the household's vocabulary works

A walkthrough of garnish's reference data for someone who has to read, run or change it: the foods, units, aisles and tags every recipe, shopping list and import leans on, where they come from, how they are edited and merged in Settings, and what happens to the recipes that use them. [reference › Data model](../reference/data-model.md#data-model), [reference › Persistence rules](../reference/persistence.md#persistence-rules) and [reference › API](../reference/api.md) are the reference, and [decisions.md](../decisions.md) rows 47, 69, 121, 128, 170, 177, 184, 233, 238 and 239 record why it was built this way. This page explains how it works. How a single ingredient line is *read* against these tables is [ingredients.md](ingredients.md) and is not repeated here.

Each section describes the idea in plain words first and then points to the code. Every example below was captured by running the real code against a fresh database with the starter vocabulary, with a fake web page standing in for the internet and no AI model. Long output is trimmed and says so.

---

## 1. The idea in one paragraph

A recipe line such as "1 bunch spring onions, sliced" is only useful to garnish once it knows that "bunch" is a unit and "spring onion" is a food, because that is what lets it scale the line, put it on the shopping list in the right aisle and add it to another recipe's spring onions. So garnish keeps four short lists that belong to the household rather than to any one recipe: **foods** (each with its plural, the other names it goes by, its aisle and a few facts about buying and measuring it), **units**, **aisles** in the order the household walks the shop, and **tags**. A recipe never stores the word "spring onion"; it stores a pointer to the food row, and keeps the line as it was written beside it. A new database starts with a ready-made list of 755 Australian foods and 15 units. After that the lists grow as recipes come in, and the household tidies them in Settings: renaming, adding other names, and **merging** two rows that turn out to be the same thing, which moves every recipe and shopping line pointing at one onto the other and keeps the merged-away name as another name of the one that stays. Throughout, the household's own names win: nothing garnish adds later overwrites a name the household chose.

Everything below is detail on that paragraph.

---

## 2. What is involved

```
                        ┌──────────────── where words come from ────────────────┐
   the seed (every start)    an import       the editor     the MCP connector    cooking review
   15 units and the          (page, paste,   (Bulk add,     (create/update_      (a kept swap)
   starter foods, each once  file)           Parse all)     recipe)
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
| **Unit** | A measure: its name, plural, abbreviation, whether to show it abbreviated, whether amounts show as fractions (½) or decimals (0.5), whether it cuts one item so the food stays singular ("2 slices lemon"), and its standard link, what one of it is in another unit ("1 kg is 1000 g"). | `unit` table, `src/db/models/unit/` |
| **Aisle** | A heading on the shopping list, in walking order. | `aisle` table (`name`, `position`), `src/db/models/aisle/` |
| **Tag** | A free label on a recipe, for whatever the fixed facets do not cover. | `tag` and `recipe_tag`, `src/db/models/tag/`; the naming rule in `src/domain/recipes/reference/tagName.ts` |
| **The seed** | What every database is given, once each: the units and the starter foods. | `src/db/seed/` (`seed.ts`, `foods.ts`, `foodPlurals.ts`, `packs.ts`, `starter.ts`); the units themselves are `DEFAULT_UNITS` in `src/domain/recipes/reference/units.ts`, which `src/db/seed/units.ts` re-exports |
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

The household asks an assistant to import a pork san choy bow through the MCP connector's `import_recipe`, which saves with nobody to review it (`saveRead` in `src/server/import/save.ts`; see [import.md](import.md)). The page lists `1 bunch green shallots, thinly sliced`. The reader finds the unit "bunch", but no food starts with "green shallots", so the words are left over. An unattended save makes a food only of words it read plainly (`review.acceptUnattended`, decisions.md row 238): nothing unknown in the unit's place, one to three words, no "and" or "or", and not led by a size or state such as "large" or "fresh". "green shallots" passes, so it becomes a food through `foods.findOrCreate`, under its singular with the line's word as the plural (`singularFood`). The answer says so:

```json
{ "status": "imported", "foodsCreated": ["green shallot"], "unitsCreated": [], "readBy": "schema" }
```

The new food has a name and a plural, and nothing else: no other names and no aisle:

```json
{ "name": "green shallot", "pluralName": "green shallots", "aliases": [], "aisle": null, "skipShopping": false }
```

On the import screen the same line would have stopped at Check with **Add**, **Pick** and **Keep as text**, and picking "spring onion" there would have avoided the new food. Nothing remembers that pick, though: the Check screen does not learn from corrections (decisions.md row 47).

### ② The household notices

The symptoms show up elsewhere:

- On the shopping list, the san choy bow's line sits under **Other** at the foot of the list instead of in Fruit & veg, because the new food has no aisle.
- Adding a fried rice that uses "3 spring onions" puts a second onion line on the list, because the list merges by food and these are two foods.
- In Settings › Foods the Recipes column (`listFoodUsage`, which counts each recipe once per food) shows both rows in use:

```json
[{ "food": "green shallot", "recipes": 1 }, { "food": "spring onion", "recipes": 1 }]
```

### ③ Merge

On a phone the food's ⋯ menu (or its sheet) has **Merge into…**; on a desktop the grid row's menu and the details pane have **Merge**. The dialog (`MergeDialog.tsx`) reads:

> **Merge green shallot?**
> green shallot will be deleted. Every ingredient and shopping line using it will point at the food you pick below instead, and its name will read as that food from now on.
> [Merge into: spring onion ▾]  [Merge]

Merge calls the `mergeFood` server function, which checks that both foods exist (otherwise it answers not-found) and then calls the food repository's `merge(sourceId, targetId)`. Inside one database transaction it:

1. points every ingredient row that used "green shallot" at "spring onion";
2. points every shopping-list line of "green shallot" at "spring onion";
3. points every alternative item (a "you can use this instead" food under a line, decisions.md row 199) at "spring onion", and then removes any alternative that would now offer spring onion as an alternative to itself;
4. deletes the "green shallot" row. The database's own rules then remove what hung off it: its conversions, its pack sizes and its library link go with it (they cascade);
5. adds the words the source answered to, its name, plural and aliases, to the target's aliases, skipping any the target already answers to.

If any step fails, none of it happens. Merging a food into itself does nothing and returns the food.

The recipe afterwards. The line as written is kept; what changed is the food it points at, so the recipe page now writes the line with the household's name:

```
originalText                              food              shown on the page
1 bunch green shallots, thinly sliced  →  spring onion  →   1 bunch spring onions, thinly sliced
```

The shopping list's line follows the food too:

```json
before: { "food": "green shallot", "quantity": 1, "unit": "bunch", "label": "1 bunch green shallots" }
after:  { "food": "spring onion",  "quantity": 1, "unit": "bunch", "label": "1 bunch spring onions" }
```

And "spring onion" comes out of the merge with two more aliases than it went in with:

```json
{ "name": "spring onion",
  "aliases": ["green onion", "green onions", "scallion", "scallions", "green onion stems", "spring onion stems",
              "green shallot", "green shallots"] }
```

### ④ The next import reads the name

Because the merge kept the old name, the next recipe that says "green shallots" is read as spring onion. A spring onion omelette imported straight after the merge creates nothing:

```json
{ "foodsCreated": [],
  "rows": [
    { "originalText": "4 green shallots, cut into batons", "food": "spring onion", "shown": "4 spring onions, cut into batons" },
    { "originalText": "1 bunch green shallots, sliced",    "food": "spring onion", "shown": "1 bunch spring onions, sliced" }] }
```

### ⑤ Teaching a name before it arrives

A merge teaches the name after the fact. To teach it first, give the food the other name by hand. On a phone, the food's sheet shows its other names as chips with a field to add one (`FoodSheet.tsx`); on a desktop, the grid's **Also called** cell edits in place (`FoodsGrid.tsx`); the full editor has an **Aliases** box, one name per line (`FoodEditSheet.tsx`). All three save through `updateFood`. Since an alias is matched exactly, both numbers go in ("green shallot" and "green shallots"); a merge adds both itself when the merged-away food had a plural.

The new names also count when a step is linked to the ingredients it mentions, and when the library matches a food to its article, because both read a food by its name, plural and aliases.

So, in short: **a merge cleans up the past and teaches the name for the future**, in one action.

---

## 4. The variations

### Renaming a food

Renaming changes one row, and every recipe follows, because recipes point at the food by id. The slaw's line `2 tbsp whole-egg mayonnaise` was first read as the food "mayonnaise" with the note "whole-egg". Renaming "mayonnaise" to "whole-egg mayonnaise" changed how it is shown:

```
originalText                    food                     note          shown
2 tbsp whole-egg mayonnaise  →  mayonnaise            →  whole-egg  →  2 tbsp mayonnaise, whole-egg      (before)
2 tbsp whole-egg mayonnaise  →  whole-egg mayonnaise  →  (none)     →  2 tbsp whole-egg mayonnaise       (after)
```

Notes are stored, not recomputed, so the rename tidies them itself (`noteAfterRename` in `src/db/models/food/repo.ts`): on every line of the food, a leading note clause made only of words the new name now says, and the old one did not, is dropped, since the line would otherwise say them twice. Any other note is kept as it is. A rename also drops any alias that now equals the food's name or plural.

Renaming onto a name another food already has is refused, because names are unique. The starter list has "kewpie mayonnaise", so renaming "mayonnaise" to "Kewpie mayonnaise" fails with:

```
A food called kewpie mayonnaise already exists — merge them instead?
```

From the full editor the toast is "Could not save food" with that message, and the merge dialog opens on the food being renamed with the food it collided with offered first (`sameName` and `mergeTargets` in `useFoodActions.tsx`). An in-place edit shows the same message under "Could not save mayonnaise". Making a new food under a taken name is refused with the same sentence. Tags offer the same merge (below).

### Deleting a food that recipes use

Delete first asks `usingFood` which recipes use the food and lists them in the confirm dialog (`UsageConfirmDialog.tsx`) with "they will keep the ingredient without a food." Deleting "red cabbage", used by the slaw:

```
before:  "1/4 red cabbage, shredded"   food red cabbage   shown "0.25 red cabbage, shredded"
after:   "1/4 red cabbage, shredded"   food none         shown "1/4 red cabbage, shredded"
```

The line becomes a text-only line: the recipe page shows the original text, and the line no longer scales or merges on the shopping list. The food's conversions, pack sizes and library link go with it, and an alternative item naming it is removed. A shopping-list line of the food keeps reading as it did: its words become the line's own text before the food goes, so it is left as a plain line rather than a blank one. Deleting the whole-egg mayonnaise with the slaw on the list:

```json
before: { "food": "whole-egg mayonnaise", "quantity": 2, "unit": "tablespoon", "text": "" }
after:  { "food": null, "quantity": null, "unit": null, "text": "2 tbsp whole-egg mayonnaise" }
```

### Deleting a unit, and where new units come from

Settings › Units has no **Add** button. Beyond the fifteen seeded units, a unit arrives only through a recipe, when a person approves one: in the editor, or on an import's Check. An unattended save never makes one (decisions.md row 238). An onion soup with `2 large onions, diced` imported through the connector keeps the word on the line, in the note:

```json
{ "unitsCreated": [], "rows": [{ "originalText": "2 large onions, diced", "food": "onion", "unit": null, "note": "large, diced",
                                 "shown": "2 onions, large, diced" }] }
```

Deleting a unit (`usingUnit` names the recipes first, "they will keep the ingredient or yield without a unit.") leaves each line without it, with the original text still stored. Ingredient rows, shopping lines and recipe yields that used the unit lose it.

Merging units (`mergeUnit`) repoints everything that used the source: ingredient rows, recipe yields, alternatives, shopping lines and their sources, food conversions, pack sizes, and other units' standard links. Only what would double up is dropped: a conversion or pack size the target already has, and a conversion between the two units themselves, which would now run from a unit to itself. The source's own standard link passes to a target that has none. In a test run, a household unit "Cups" carried plain flour's "1 Cups = 125 g"; after merging "Cups" into "cup" the flour read "1 cup = 125 g".

The fifteen seeded units are given to a database once (decisions.md row 239), so a unit the household deletes, merges away or renames stays that way: "pound", deleted and the seed run again, did not come back.

### A conversion

A conversion is a measuring fact about one food (decisions.md row 69), typed in the food's full editor as two amounts and two units. With "1 cup = 125 g" on plain flour, `convert` in `src/domain/recipes/reference/convert.ts` gives:

| Asked | Answer |
|---|---|
| 2 cups plain flour in g | 250 |
| 300 g plain flour in cups | 2.4 (the reverse is worked out, not stored) |
| 2 cups caster sugar in g | none: the sugar has no conversion of its own |
| 2 cups plain flour in kg | 0.25: cups to grams by the flour's conversion, grams to kilograms by the kilogram's standard link |
| 1 tbsp caster sugar in tsp | 4: both spoons are linked to millilitres |
| 1 tbsp plain flour in g | none: the tablespoon's link goes to millilitres, and the flour's conversion is from cups |

`convert` builds a small map of which units connect for this food: the food's own conversions, in both directions, plus each of the two units' own "standard" link ("1 kg is 1000 g", `unit.standard_quantity` and `standard_unit_id`). Then it looks for the shortest route. Only the two units' own links go in, which is why the tablespoon does not reach the flour's cup above: the cup's link to millilitres is not on the map.

The seeded units carry Australian metric links (decisions.md row 239): a kilogram is 1000 g, a litre 1000 ml, a teaspoon 5 ml, a tablespoon 20 ml, a cup 250 ml, an ounce 28.35 g and a pound 453.6 g. A database made before them gets the same links from `039_unit_standard_links.sql`, which fills a link only on a unit still called by its seeded name, with no link of its own, whose base unit is still there. Settings › Units' edit sheet has a **Standard** field to set or clear one ("1 kilogram is 1000 gram"). So grams and kilograms of the same food join on the shopping list from the first week, and "1 cup flour" and "300 g flour" join once the flour has its conversion (see [shopping.md](shopping.md) and [scaling.md](scaling.md)).

### Pack sizes, on hand, made by a recipe and the library

These are extra facts about a food, each edited in the full food editor:

- **Sold in** (`food_pack`, row 184): the sizes the shopping list rounds a line up to. Saved with `setFoodPacks`, which replaces the whole set. Some forty starter foods have Australian sizes from the start (butter: 250 g, 500 g).
- **On hand** (`skip_shopping`, rows 23 and 175): the food goes onto the shopping list already ticked. Twelve starter foods are on hand: salt, black and white pepper, salt and pepper, water, ice, caster and white sugar, and four oils.
- **Made by a recipe** (`recipe_id`, row 70): a food such as "hollandaise" can point at the recipe that makes it, and a parent recipe's line then links to it and scales it. A recipe's own menu has "Make this a food" (`foodForRecipe`), which finds or makes a food named as the recipe with its first letter lowered, as foods are written ("Chicken stock" makes "chicken stock"; an all-capitals first word stays, "XO sauce"; `foodNameOf` in `src/lib/names.ts`), and points it back.
- **In the library** (`food_library`, row 233): the library matches a food to an article by its names; when it is wrong the household picks the right one, or none, and the link wins.

### An aisle reorder

The Aisles tab is a drag list (`ReorderList`), not a table. A drop sends the full new order to `reorderAisles`, which sets every aisle's `position` to its place in the list, in one transaction. Moving Pantry to the top:

```
0 Pantry · 1 Fruit & veg · 2 Bakery · 3 Deli · 4 Butcher · 5 Seafood · 6 Dairy & eggs · 7 Baking · 8 Spices · 9 International · 10 Drinks · 11 Freezer
```

The shopping list groups lines by their food's aisle in that order, with lines whose food has no aisle under **Other**, after the aisles. The tab has Rename and Delete but no Add. New aisles are made from a food's editor, whose Aisle field offers to create what is typed (`findOrCreateAisle`, which reuses an aisle of the same name in any case and otherwise puts the new one at the end: "asian grocer" went in at position 12). Deleting an aisle leaves its foods with no aisle, and the confirm says "Foods in this aisle keep their place on the shopping list with no aisle."

### Tags

Tags follow one naming rule wherever they come in (`tagName`, row 170): spaces collapsed, a leading `#` dropped, the first letter capitalised and the rest left as typed. Two names are the same tag when they match ignoring case (`tagKey`). `findOrCreate("#one  pot")` and `findOrCreate("One Pot")` both gave the tag **One pot**, slug `one-pot`.

An import never makes a tag (row 275). A page's keywords are not tags; with a model, an import sets only those of the household's own tags that the recipe's words say, and without one it sets none, so a dal page whose keywords were "vego, curry" is saved with no tags at all. Tags are made when a recipe is saved with them, from the editor's tag picker (row 172), and the Tags tab has no Add.

Merging tags (`mergeTag`) gives every recipe carrying the source tag the target tag as well (a recipe that already had both is left with one) and deletes the source. A dal tagged both *Vego* and *Vegetarian*, merged Vego into Vegetarian, ended with `["Vegetarian"]`. Renaming a tag onto a name another tag already has asks to merge into it instead of failing (`renameClash` in `TagsTab.tsx`, row 174).

---

## 5. Where the vocabulary comes from, and why the household's names win

### The seed

`seed()` (`src/db/seed/seed.ts`) runs in one transaction every time the server opens its database, and from `bun run seed`. A fresh database comes out with:

```
units 15 · foods 755 · aisles 12 · tags 0
seed_batch: default-units-1, starter-foods-1, starter-foods-2, starter-packs-1
```

Everything the seed gives is applied **once per database**, as named batches recorded in `seed_batch` (`018_seed_batch.sql`). A merged-away food or a deleted unit that came back each morning would undo the household's work (rows 121, 128, 239).

- **Units** (`default-units-1`, `seedDefaultUnits` in `seed.ts`): the fifteen of `DEFAULT_UNITS` (`src/domain/recipes/reference/units.ts`, where the library's lessons read them too; `src/db/seed/units.ts` re-exports them), each skipped when the database already has a unit of that name in any case, and each given its standard link when its base unit is there. Metric first; imperial ounce and pound exist but are never the default; weights and volumes show decimals, spoons and cups show fractions; piece and slice are "portion" units.
- **Starter foods**, in three batches:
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
| Unattended import (`import_recipe`, whole-library import, a library lesson's practice recipe) | The reader matched name, plural and aliases first | An unmatched food read plainly (`review.acceptUnattended`, row 238), via `foods.findOrCreate`, under its singular with the line's word as the plural; the whole-library import makes every food its export names. Never a unit |
| MCP `create_recipe` / `update_recipe` | The reader; the model may also name the food outright | An unmatched name of four words or fewer; longer is kept as text ([mcp.md](mcp.md)) |
| Cooking review's kept swap | `foods.findOrCreate` by name | A swap whose food name is new |
| "Make this a food" | `foods.findOrCreate` with the recipe's name, first letter lowered | When no food answers to that name |

A recipe write never changes an existing food, unit or aisle row: it only points at it. A backup restore writes the backup's rows exactly as they are. And the connector's instructions tell a model to call `list_foods` first and use the household's own name ("if the household calls it 'spring onion', write 'spring onions', not 'scallions'"). Together these are what "the household's names win" means in practice: the household's spelling is the one recipes are shown in, and nothing garnish does later overwrites it.

`findOrCreate` itself looks a word up as the reader does: by name, then plural, then alias, each ignoring case, and when it is handed a plural too it looks that up the same way before making anything. `foods.findOrCreate("Spring Onion")`, `foods.findOrCreate("spring onions")` and `foods.findOrCreate("scallions")` all returned the existing spring onion. So "Make this a food" and the cooking review, which call it with a raw name, find the household's food as an import would.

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
| Food, **deleted** | lose their food (text kept) | become plain text of their words ("2 tbsp whole-egg mayonnaise") | conversions, packs, library link and alternative items naming it are deleted |
| Food, **merged** | repointed to the target | repointed to the target | alternative items repointed; the source's name, plural and aliases become the target's aliases; its conversions, packs and link deleted |
| Unit, **deleted** | lose their unit | lose their unit | recipe yields lose it; conversions and packs in it are deleted; another unit's standard link to it is cleared |
| Unit, **merged** | repointed | repointed | yields, alternatives, conversions, packs and other units' standard links repointed; only duplicates and conversions to itself dropped |
| Aisle, deleted | — | food falls under Other | foods keep existing with no aisle |
| Tag, deleted or merged | — | — | its `recipe_tag` rows go; a merge first adds the target tag |

---

## 7. What can go wrong

| What happens | Why | What to do |
|---|---|---|
| The same food appears twice under two names | An unattended import or a quick "Add" made a food for a name the household's food did not answer to | Merge (§3); the merge keeps the name as an alias |
| An imported line is plain text, with no food | An unattended save makes a food only of a plain read; "3 sprigs of thyme" and "Zest of 1 lemon" are kept as their text | Fix the line in the editor (Parse all), or teach the word as an alias |
| An unattended import puts a size or colour word in the note | No unit is made for a word in the unit's place: "2 large onions, diced" is saved as `2 onions, large, diced`, and "4 green shallots" as shallots with the note "green" | Add the alias ("green shallots" to spring onion) or fix the line in the editor |
| Renaming a food fails with "A food called … already exists — merge them instead?" | Another food already has that name, ignoring case | Merge into that food; the full editor opens the merge for you |
| A rename leaves a doubled word on a line | Only a leading note clause made of the new name's words is dropped; a repeat elsewhere in the note stays | Parse the line again in the editor |

---

## 8. Limits

- No learning on Check: picking a food for an unknown word there never adds an alias (decisions.md row 47: fuzzy matching and learning from corrections are deferred). A merge does keep the merged-away names.
- Matching is exact, so every number of a countable alias must be listed ("green shallot" and "green shallots").
- Settings has no Add for units, aisles or tags. A `createAisle` server function exists but nothing in the app calls it.
- The merge dialog does not list the recipes it will touch, though the delete dialog does.
- A food's merge or delete does not reach a plan entry's saved choices (JSON, not a foreign key). A choice naming a food that is gone is ignored and the line keeps its own food ([scaling.md](scaling.md)).
- Unit and food names are unique only by name: nothing stops a unit called "cups" beside "cup", whose plural is "cups".

---

## 9. Map of the code

```
src/domain/recipes/reference/
  reference.ts        the types (FoodRow, Unit, Aisle, Tag…) and the zod inputs (FoodCreate, FoodMerge, AisleReorder…)
  convert.ts          convert(): a food's conversions plus the units' standard links, shortest route
  units.ts            DEFAULT_UNITS: the fifteen seeded units and their standard links
  tagName.ts          tagName, tagKey, tagNamesFrom: the one rule for a tag's name (row 170)

src/db/models/
  food/schema.ts      food, food_conversion, food_pack
  food/repo.ts        list, usage, summaries, create, update, setConversions, packs, setPacks,
                      remove, findOrCreate, merge; foodNameTaken, noteAfterRename
  unit/repo.ts        list, create, update, remove, findOrCreate, merge
  aisle/repo.ts       list, create, update, remove, findOrCreate, reorder
  tag/repo.ts         list, usage, create, update, remove, findOrCreate (by tag key), merge
  library/repo.ts     links, setLink (food_library)
  recipe/repo.ts      resolveFood / resolveUnit / resolveTag: how a recipe save finds or makes a row

src/db/seed/
  seed.ts             seed(): seedDefaultUnits (default-units-1), then the three food batches, then the guides, in one transaction
  units.ts            re-exports DEFAULT_UNITS from src/domain/recipes/reference
  foods.ts            STARTER_AISLES, STARTER_FOODS (starter-foods-1)
  foodPlurals.ts      FOOD_PLURALS (starter-foods-2)
  packs.ts            STARTER_PACKS and seedStarterPacks (starter-packs-1)
  starter.ts          seedStarterFoods, seedFoodPlurals: the household-wins rules

src/domain/recipes/import/review.ts   acceptUnattended, readConfidently: what a save nobody reviews makes (row 238)
src/domain/recipes/ingredient/singular.ts   singularFood: a new food's singular and plural
src/lib/names.ts                      cleanName; foodNameOf for "Make this a food"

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
  food/useFoodActions.tsx                         edit, delete and merge, shared by both layouts; a rename clash opens the merge
  tabs/UnitsTab.tsx, UnitEditSheet.tsx            Units, over DataTable; the sheet's Standard field
  tabs/AislesTab.tsx                              Aisles, a drag list
  tabs/TagsTab.tsx                                Tags, over DataTable
  MergeDialog.tsx                                 the merge confirm for foods, units and tags
src/components/ui/UsageConfirmDialog.tsx          the delete confirm that lists the recipes affected

src/db/migrations/001_init.sql (food, unit, aisle, tag), 006_conversions.sql, 018_seed_batch.sql,
  026_food_pack.sql, 038_food_library.sql, 039_unit_standard_links.sql
```
