# Data model

The tables and the rules that hold them together, then how an amount is scaled and shown, and the units a database starts with. How a recipe is saved is explained in [The recipe and its editor](../understanding/recipe.md), and the household's ingredients and units in [Ingredients, units, aisles and tags](../understanding/vocabulary.md). Why the shapes follow Mealie, and why a recipe has parts, is in [From a recipe to the shopping list](../design/recipes.md).

## Tables

The tables, as the migrations build them (`?` is nullable; every `id` is the primary key):

```
recipe              id, slug, name, description, image?, rating?, last_made?, favourite,
                    servings, yield_quantity, yield_unit_id?, yield_text,
                    prep_minutes?, cook_minutes?, source_url?, created_at, updated_at,
                    restyled_at?, source_parts? (JSON), equipment (JSON), keeping (JSON),
                    source_lists? (JSON)
recipe_note         id, recipe_id, position, title, text
recipe_tag          recipe_id, tag_id
recipe_facet        recipe_id, layer, value
part                id, recipe_id, position, name
ingredient          id, part_id, position, quantity?, unit_id?, definition_id?,
                    note, original_text, fixed, quantity_max?, note_ids? (JSON)
step                id, part_id, position, title, text, summary, image?, actions? (JSON)
step_ingredient     step_id, ingredient_id, position
alternative         id, ingredient_id, position, basis_quantity?, basis_unit_id?, note, plan_picks
alternative_item    id, alternative_id, position, definition_id, quantity?, unit_id?
timeline_event      id, recipe_id, occurred_on, message, image?, servings?, created_at
cook_session        id, recipe_id, servings?, choices?, adjustments, notes, messages,
                    started_at, updated_at

ingredient_definition     id, name, plural_name?, aliases, aisle_id?, recipe_id?, check_in?, last_got_at?, image?
definition_conversion     id, definition_id, unit_id, quantity, to_unit_id, to_quantity
definition_pack           id, definition_id, quantity, unit_id?, name
definition_library        definition_id, entry?
unit                id, name, plural_name?, abbreviation, use_abbreviation, fraction,
                    standard_quantity?, standard_unit_id?, portion
aisle               id, name, position
tag                 id, name, slug

shopping_item       id, position, definition_id?, unit_id?, quantity?, text, ticked, created_at, updated_at,
                    assumed, got_before?, wanted
shopping_item_source id, item_id, recipe_id?, recipe_name, part_name, servings?, quantity?,
                    unit_id?, plan_date?
meal_plan_entry     id, date, position, recipe_id?, text, servings?, meal?, choices (JSON),
                    added_to_list_at?
plan_rule           type, position, params, enabled, updated_at
plan_auto           id (always 1), enabled, weekday, hour, minute, time_zone, last_monday?, updated_at
plan_suggestion     monday, nights, lines, created_at
notebook_note       id, text, created_at, updated_at
ai_setting          use, model, updated_at
ai_connection       id (always 1), base_url, api_key, updated_at

diagnostic_event    id, occurred_at, source, level, name, message, detail?, version
push_vapid          id, public_key, private_key, created_at
push_subscription   id, endpoint, p256dh, auth, created_at
timer_alarm         id, subscription_id, timer_id, label, url, ends_at, created_at
mcp_pairing         id, code, created_at
oauth_client        id, name, kind, redirect_uris, secret_hash?, created_at
oauth_grant         id, client_id, scope, created_at, last_used_at?
oauth_token         hash, grant_id, kind, resource, expires_at, used_at?, created_at
restore_generation  id (always 1), generation
seed_batch          name, applied_at
migration           id, name, applied_at
```

What a backup carries of these is in [reference › Backup](backup.md). The migrations are `src/db/migrations/NNN_name.sql`, applied in order by `src/db/migrations/migrate.ts`. Each file opens with a comment saying what it changes. Each domain's Drizzle tables are declared in `src/db/models/<domain>/schema.ts`.

### Keys, deletes and merges

- Ids are UUID text, and timestamps are ISO 8601 UTC text.
- `ingredient_definition`, `unit`, `aisle` and `tag` names are unique ignoring case (`COLLATE NOCASE`). `recipe.slug` and `tag.slug` are unique.
- `position` is unique within its parent for a recipe's parts and notes, a part's ingredients and steps, and an alternative's items. A step links an ingredient at most once.
- Deleting a recipe cascades to its parts, ingredients, steps, notes, facets, tag links, timeline events and cooking session, and sets `ingredient_definition.recipe_id`, `meal_plan_entry.recipe_id` and `shopping_item_source.recipe_id` to null. Deleting a part cascades to its ingredients and steps. A step link goes with either the step or the ingredient.
- Deleting an ingredient, unit or aisle sets the references to it to null, except what cascades: an ingredient's `definition_conversion`, `definition_pack`, `definition_library` and `alternative_item` rows, and a unit's `definition_conversion` and `definition_pack` rows. A trigger deletes an `alternative` left with no items.
- An ingredient delete first turns each of its shopping lines into plain text in the words it showed ("250 g plain flour"), so the line isn't left blank.
- An ingredient merge repoints `ingredient.definition_id`, `alternative_item.definition_id` and `shopping_item.definition_id`, drops an alternative item that would offer the kept ingredient as an alternative to itself, and adds the merged-away ingredient's name, plural and aliases to the kept ingredient's aliases.
- A unit merge repoints `ingredient.unit_id`, `recipe.yield_unit_id`, `alternative.basis_unit_id`, `alternative_item.unit_id`, `shopping_item.unit_id`, `shopping_item_source.unit_id`, ingredient conversions, pack sizes and other units' standard links. It drops only a conversion or pack size the kept unit already has, and a conversion that would now run from a unit to itself. The merged-away unit's standard link passes to a kept unit that has none.
- Ingredient `findOrCreate` matches the name, then the plural, then an alias, each ignoring case ("spring onions" finds "spring onion"). Unit and aisle `findOrCreate` match the name only, ignoring case. Tag `findOrCreate` matches by `tagKey`.
- An ingredient create or rename onto a name another ingredient has is refused with "An ingredient called X already exists — merge them instead?". A rename drops an alias equal to the new name or plural, and a line's leading note clause the new name now says (`noteAfterRename`: "whole-egg" once the ingredient is "whole-egg mayonnaise").

### The recipe document

The document the API reads and writes (`src/domain/recipes/recipe/recipe.ts`: `recipeSchema` to read, `recipeInputSchema` to write) mirrors the columns in camelCase, with Mealie's names where Mealie has the concept: `servings` is `recipeServings`, `yield_quantity` is `recipeYieldQuantity`, `yield_text` is `recipeYield`, `prep_minutes` is `prepTime`, `cook_minutes` is `performTime`. The two times are integer minutes, not Mealie's free-text strings.

- Array order carries `position`, so the document has no position fields.
- Foreign keys come back as nested objects (`unit`, `definition`, `yieldUnit`, `tags`). Writes use only the nested `id`, and a write may omit an id, which the server then makes.
- The read shape adds the slug and `createdAt`, `updatedAt` and `restyledAt`, which only the server sets.
- Steps exist only inside `parts`. The document has no recipe-level `steps` array. A step carries `ingredientIds`, the ingredients it uses in link order, and `actions`, its form ([the fields](recipes.md#an-action)), null for a step in words.
- A read fills a form step's `text` and `summary` with what its actions print. A write with those words, or with both `''`, keeps the actions. Any other words replace them ([Words or a form](recipes.md#words-or-a-form)).
- `equipment` and `keeping` are lists of plain lines, `[]` when nothing is said.

### Recipe rows

- A recipe is an ordered list of parts. Every recipe has at least one. A single unnamed part is a flat recipe.
- Each part owns its ingredients and its steps. The same ingredient in two parts is two rows.
- The unnamed part (`name = ''`) is the recipe's main body, printed without a heading.
- Steps link ingredients many to many, **across the whole recipe**. A link naming a row outside the recipe, or a repeat, is dropped on save rather than failing it, so the repository writes every part's rows before any step. The matcher (`suggestLinks`) tries the step's own part first, so an ingredient listed in two parts goes to the step's own row. A link carries the whole row: splitting one amount across steps takes two rows.
- `quantity` null means no amount ("salt, to taste"). `fixed` true means the amount doesn't scale (one egg for the egg wash), written with Cooklang's leading `=`. `quantity_max` is a range's upper bound, above `quantity` (a `CHECK` refuses one that doesn't rise); null is a single amount. It scales with `quantity`, and the shopping list and a sub-recipe's servings take it.
- `step.actions` is the step in the house style, NULL for one in words. A step with actions stores `''` in `text` and `summary`. An action's `uses` names ingredient rows by id inside the JSON, so the database doesn't enforce it: a use of a row the recipe lacks is dropped on save.
- `ingredient.note_ids`, and `noteIds` on an action, are the ids of the recipe's notes the line points at; NULL or absent is none. The database doesn't enforce them either: every write of a recipe or its notes keeps only the ids of notes it has. A note's number is never stored (`noteNumbers`).
- `recipe.equipment` and `recipe.keeping` are JSON lists of strings, `[]` by default. `source_parts` and `source_lists` keep the recipe's parts, and those two lists, as they stood before its first restyle, and the author's notes where an import shared them out. Both are NULL until then and after a restore of the original ([The save and the restore](recipes.md#the-save-and-the-restore)).
- `definition_id` and `unit_id` are nullable, so a line that is only text still saves. `original_text` is always kept.
- `servings` and `yield_quantity` are numbers and scale. `yield_text` is for display. `yield_unit_id` lets a parent recipe ask for "150 ml of this".
- A whole-recipe save (`ref(id).replace`) with `expectedUpdatedAt` is refused with "This recipe changed elsewhere — reload" when the stored `updated_at` differs. Without `expectedUpdatedAt` it replaces whatever is stored: every MCP write (`update_recipe`, `match_ingredients`, the layers sent with `import_recipe`) and the review after cooking call it that way. It never writes `last_made`.
- `favourite` is a 0/1 flag on the recipe, not a tag.
- `timeline_event` is one logged cook: `occurred_on` is a calendar date (`YYYY-MM-DD`), `message` a comment, `image` an optional photo file name. Creating or deleting an event sets `recipe.last_made` to midnight UTC of the latest `occurred_on`, or null. Events are listed by `occurred_on DESC, created_at DESC`.
- `ingredient_definition.check_in` is how long the shopping list assumes the ingredient is in the house after `ingredient_definition.last_got_at`: `2w`, `1m`, `3m`, `6m`, `never`, or NULL for an ingredient listed every time. `never` is what Mealie's `onHand` says. `last_got_at` is a UTC timestamp, set by a tick on the shopping list or by **I have this now**; the next check-in is worked out from the two and stored nowhere.
- `shopping_item.assumed` marks a ticked line the list leaves out because its ingredient is assumed to be in the house. `shopping_item.got_before` is a tick's undo: the ingredient's `last_got_at` from before the tick, `''` for none, NULL when the tick stamped nothing. `shopping_item.wanted` says the household is out of it, so an ingredient with a check-in is one to buy rather than one to look in the cupboard for.
- `ingredient_definition.image` is a file name under `images/ingredients/`, as `recipe.image` is under `images/`. The starter ingredients' pictures are copied there under each ingredient's own id, so a household's photo replaces one the same way.
- `definition_pack.name` is what a shop calls a size, singular ("head", "bunch"). Empty says it by its amount.

### Facets

A recipe's facets (`recipe_facet`) say what it is, in eight layers, each a fixed list in `src/domain/recipes/recipe/facets.ts`:

| Layer | Constant | Values |
|---|---|---|
| course | `COURSES` | main, soup, salad, side, starter, dessert, baking, snack, drink, and the building blocks sauce, condiment, spice-mix, stock, dough |
| meal | `MEAL_TIMES` | breakfast, lunch, dinner |
| week | `WEEK_PARTS` | weeknight, weekend |
| cuisine | `CUISINES` | see the file |
| diet | `DIETS` | see the file |
| main ingredient | `MAIN_INGREDIENTS` | see the file |
| method | `METHODS` | see the file |
| season | `SEASONS` | see the file |

- One row per value. Every layer is a set and empty until something is said. The document carries them as `facets: { course, meal, week, cuisine, diet, mainIngredient, method, season }`.
- The table checks the layer and the app checks the value, so a list can grow without a rebuild. A read drops a stored value the lists no longer hold.
- A filter matches any of a layer's values given, and every layer given.
- The week layer is set by the household and never inferred, not even by an import. The planner reads the facets (`src/domain/plan/planner/rules/`). A value nobody has set counts as neutral.
- Tags are for whatever fits no layer.

### Sub-recipes, alternatives and choices

- A sub-recipe attaches to the **ingredient definition**, not the recipe's line: `ingredient_definition.recipe_id` (Tandoor's shape). `subRecipeScale` in `src/domain/recipes/recipe/subRecipe.ts` puts the row's amount (its upper bound for a range) in the child's yield unit, through the same unit, the ingredient's conversions or the units' standard links, and returns `(amount / yield_quantity) * servings`. It returns null when nothing relates them, or the child has no yield or no servings. That figure is the hint on the recipe page ("Make 4.5 servings"), the child link's servings, and the servings the shopping sheet fetches the child at. One level only, and a parent follows its child's yield live. **Make this an ingredient** (`definitionForRecipe`) makes or finds the ingredient, named with the recipe's name, its first letter lower-cased (`definitionNameOf`), unless the first word is all capitals ("XO sauce").
- An `alternative` belongs to one ingredient line and cascades from it. Its `alternative_item` rows are what goes in, each an ingredient with an amount measured against the alternative's basis (`basis_quantity` of `basis_unit_id`, "per 1 cup"). With no basis it is a straight swap: an item's own amount scales with the line, and an item with no amount takes the line's. `plan_picks` marks the ones the plan rotates through, each a single ingredient. An ingredient has no alternatives of its own. In the document they are the line's `alternatives`. `alternativeText` (`src/domain/recipes/recipe/alternatives.ts`) writes each one under the line at the line's amount.
- `meal_plan_entry.choices` (JSON, a line's id to the id of the ingredient chosen for it) is the ingredient each line takes for that entry ([why JSON](../design/recipes.md#when-the-plan-chooses-the-cheese)). A choice naming no line, or an ingredient that isn't one of the line's plan picks, is ignored. The entry also reads `chosen` (the chosen ingredients' names) and `choosable`.
- `src/domain/recipes/recipe/choices.ts`: `withChoices` makes the recipe with the choices, and `rotateChoices` gives a new entry the ingredient the recipe's earlier entries used least, then the one used longest ago, then the first listed. `src/server/plan/choices.ts` applies it when an entry is added, by **Plan the week** and from the MCP connector.
- Backups carry alternatives and choices. Cooklang export drops them.

### Conversions

- Conversions are per ingredient: `definition_conversion` reads "1 cup of plain flour is 125 g", one row per ingredient for each pair of units, cascading from both units. The ingredient document carries them as `conversions`.
- `unit.standard_quantity` and `unit.standard_unit_id` are the unit-to-unit conversions that hold whatever is measured (1 l is 1000 ml).
- `convert` (`src/domain/recipes/reference/convert.ts`) finds the shortest route through the ingredient's conversions, both ways, and the two units' own standard links. A volume and a weight relate only through an ingredient's conversions.

### Images on disk

- Photos live on the data volume: `DATA_DIR/images/<recipeId>.<ext>`, one per recipe; `DATA_DIR/images/steps/<stepId>.<ext>`, one per step; and `DATA_DIR/images/timeline/<eventId>.<ext>`, one per logged cook. `recipe.image`, `step.image` and `timeline_event.image` hold only the file name.
- A stored name is a bare `<uuid>.<ext>` that exists in its folder (`checkRecipeImages` in `src/server/core/imageRefs.ts`). A save may keep a name the row already has even if the file is missing.
- A file is deleted once no row names it any more, after the write that let go of it has committed (`releaseImages`). A file another row still names, such as a duplicate's or a merged step's, stays. `src/db/models/image/repo.ts` answers whether any row names a file (`inUse`) and has no tables of its own.
- How photos are taken in and stored is [Cook log and photos](../understanding/timeline.md).

## Scaling

- `factor = target_servings / recipe.servings`.
- Linear amounts multiply by `factor`, at both ends of a range, and so does `recipeYieldQuantity`. Fixed and null amounts don't. A fixed line's alternatives don't scale either. Times in step text and notes never scale.
- Choices are applied before scaling everywhere (recipe page, plan week, cooking assistant: adjustments, then `withChoices`, then `scaledForServings`). A choice's amount is written at the recipe's own size. `chooseOption` fixes the other alternatives at the line's original amount first, so choosing "300 g ricotta" on a 250 g mozzarella line leaves "250 g cheddar", not 300 g.
- A per-basis alternative is worked out from the line's amount (`alternativeAt`), not multiplied by the factor. When the line can't be put in the basis unit, it is shown as written with "per" its basis.
- `nextServings` steps in whole servings and never goes below 1, snapping a fractional value first (4.5 goes to 5 or 4). The sub-recipe link passes servings rounded to 2 decimal places.
- A recipe stored with 0 servings has no factor. `scaledForServings` and `getRecipe` return it as stored, and the page shows "Servings not set".
- Nothing scaled is ever stored.
- Where it happens: **in the browser**. The recipe and cook loaders fetch the stored document once (`?servings=` isn't a loader dependency), and each page applies `scaledForServings(doc, servings)` from the search parameter, so − and + repaint without a request. `getRecipe({ slug, servings })` scales the same way on the server for outside callers. In the app, only the shopping sheet passes `servings`, when it fetches a sub-recipe. Both call the one pure function in `src/domain/recipes/recipe/scale.ts`.

## Showing an amount

- Amounts are stored as decimals. `unit.fraction` decides how one is shown (`formatQuantity` and `formatAmount` in `src/domain/recipes/ingredient/format.ts`).
- With `fraction`: a whole number and the nearest of 18 fraction characters (⅒ to ⅞), or the whole number when that's closer (0.9 shows "⅞", 2.96 shows "3"). An amount too small for any fraction falls back to decimals.
- Without `fraction`, and a line with no unit: decimals to 2 places, trailing zeros dropped ("937.5", "0.75").
- A range is "low–high" with an en dash, and collapses to one number when both ends read the same once rounded. The upper end decides the plural ("1–2 limes").
- The ingredient agrees in number with its amount: a bare count is singular at 1 or below; a measure takes the plural; a `portion` unit (slice, piece) keeps the ingredient singular.
- No rounding to kitchen quantities, and scaling never changes a line's unit. Only the shopping list words an amount for buying (`shoppingAmount`): a count with no unit rounds up to a whole one, and 1000 or more of a unit steps up to the unit whose standard link is exactly 1000 of it (1500 g reads 1.5 kg).

## Seeded units

`DEFAULT_UNITS` in `src/domain/recipes/reference/units.ts` (re-exported by `src/db/seed/units.ts`), applied once per database as the `seed_batch` `default-units-1`, so a unit the household removes stays removed:

| Unit | Shown | Fractions | Standard link |
|---|---|---|---|
| gram | g | no | — |
| kilogram | kg | no | 1000 g |
| millilitre | ml | no | — |
| litre | l | no | 1000 ml |
| teaspoon | tsp | yes | 5 ml |
| tablespoon | tbsp | yes | 20 ml |
| cup | cup | yes | 250 ml |
| ounce | oz | no | 28.35 g |
| pound | lb | no | 453.6 g |
| pinch | pinch | yes | — |
| piece | piece (abbreviation `pc`, not shown) | yes, portion | — |
| slice | slice | yes, portion | — |
| clove | clove | yes | — |
| can | can | yes | — |
| bunch | bunch | yes | — |

`039_unit_standard_links.sql` fills the links into an older database, for a unit still under its seeded name, with no link of its own, whose base unit is still there. Settings › Units' edit sheet has a **Standard** field to set or clear one.
