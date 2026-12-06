# How finding a recipe works

A walkthrough of how the household finds a recipe in garnish, for someone who has to read, run or change it: what happens between pressing a filter on the Recipes page and the cards that come back, and the other places that ask the same question. [reference › API](../reference/api.md) and [reference › Frontend](../reference/frontend.md) are the reference, and [decisions.md](../decisions.md) rows 90 (one query for every "which recipes"), 134 (the filters in the address and, on a phone, in a sheet), 209 and 219 (facets) and 254 (the stemmed, accent-folded name search) record why it was built this way. This page explains how it works. How the page reaches the server at all (the shell, server functions, the service worker) is in [runtime.md](runtime.md).

Each section describes the idea in plain words first and then points to the code. The examples were captured by running the code under vitest against the dev library (`bun run dev:seed`'s twenty recipes, `src/db/dev/`), with long output cut short.

---

## 1. The idea in one paragraph

The Recipes page answers one question, "which of our recipes?", with a set of narrowing choices: words in the name, tags, foods it is made with, favourites only, recipes never made, and what a recipe *is* (a main or a side, vegetarian or not, Italian or Indian, a weeknight dish or a weekend one). Every choice the household makes is written into the page's **address**, the part after `?` in `/recipes?…`, and nothing else holds it. Whenever the address changes, the page asks the server for the recipes that match, and the server turns the choices into one database query that returns a short summary of each recipe, enough to draw a card. Because the address is the whole state, Back undoes a filter, a link can open the page already filtered, and the same question can be asked from elsewhere: Home, the plan, the command bar and the AI connector all call the same server function or the same repository method.

Everything below is detail on that paragraph.

---

## 2. What is involved

```
  You press a filter
        │
        ▼
 ┌───────────────────────┐  navigate(search)   ┌────────────────────────────────────┐
 │ The Recipes page       │───────────────────▶│ The address                         │
 │ phone: chips, sheet,   │                    │ /recipes?diet=["vegetarian"]&sort=… │
 │ search at the foot     │◀───── redraw ──────│ checked by RecipeListSearch (zod)   │
 │ desktop: filter column │                    └──────────────┬─────────────────────┘
 └───────────────────────┘                                    │ loaderDeps: only the filter params
        ▲                                                     ▼
        │ cards                                 ┌────────────────────────────────────┐
        │                                       │ The loader (recipesIndex.ts)        │
        │                                       │ listRecipes(filters), and beside it │
        │                                       │ (on arrival; reused while filtering)│
        │                                       │  listTagUsage, listFoodSummaries,   │
        │                                       │  recipeShelfCounts, recipeFacetCounts│
        │                                       └──────────────┬─────────────────────┘
        │                                                     │ GET /_serverFn/…
        │                                                     ▼
        │                                       ┌────────────────────────────────────┐
        │                                       │ listRecipes (src/api/rpc/recipes.ts)│
        │                                       │ ListRecipesInput: tidy the params   │
        │                                       └──────────────┬─────────────────────┘
        │                                                     ▼
        │                                       ┌────────────────────────────────────┐
        └───────────── RecipeSummary[] ─────────│ recipes.query({ by: "filter", … })  │
                                                │ one SELECT with a clause per filter,│
                                                │ the name words matched after it,    │
                                                │ then three reads for every card's   │
                                                │ facets, tags and first lines        │
                                                └──────────────┬─────────────────────┘
                                                               ▼
                                                     SQLite: recipe, recipe_tag, tag,
                                                     part, ingredient, recipe_facet
```

| What | In plain words | In the code |
|---|---|---|
| **The Recipes page** | The library of the household's own recipes. A phone shows two columns of photos with the search at the bottom of the screen and the filters in a sheet; a desktop shows a filter column, a wall of photos and a side panel. | `src/domain/recipes/pages/RecipesPage.tsx`, drawing `PhoneLibrary` or `DesktopLibrary` from `src/domain/recipes/components/library/` |
| **The address** | Where every filter, the search text and the order live. | The route `recipesIndex` (`src/domain/recipes/routes/recipesIndex.ts`) and its search schema `RecipeListSearch` |
| **The loader** | What runs before the page draws: it fetches the matching recipes and the lists the filters are built from. | `recipesIndex`'s `loaderDeps` and `loader` |
| **The server function** | The request the loader makes. It tidies the filters and hands them to the repository. | `listRecipes` and its validator `ListRecipesInput`, `src/api/rpc/recipes.ts` |
| **The repository** | The only code that reads recipes from the database. One method answers every "which recipes" question. | `query()` in `src/db/models/recipe/repo.ts`; the facet clauses in `src/db/models/recipe/facets.ts`; the card's shape in `summary.ts` |
| **Facets** | What a recipe is, in eight layers of fixed values. | `src/domain/recipes/recipe/facets.ts`; stored in the `recipe_facet` table |
| **Tags** | The household's own free labels ("Freezer", "Kids"), for whatever no facet layer covers. | `tag`, `recipe_tag`; ranked by use in `tagUse.ts` |
| **A summary** | What a card needs of a recipe, not the whole recipe. | `RecipeSummary`, `src/domain/recipes/recipe/summary.ts` (decisions.md row 164) |

---

## 3. One search, end to end

The household wants **a vegetarian weeknight main with garlic in it, best rated first**. (The dev library has no chickpea recipe, so garlic stands in for the food.) On a desktop that is four presses in the filter column and one choice in the sort menu; on a phone the same presses are made in the Filters sheet. Every press goes through the same place, and nothing is fetched until the address has changed.

### 3.1 A press becomes an address

Each control on the page calls a small function that rewrites one part of the address and keeps the rest (`filterBar` in `RecipesPage.tsx`):

```ts
onFacetsChange: (next) => void navigate({ search: (prev) => ({ ...prev, ...facetSearch(next) }) }),
onFoodsChange:  (next) => void navigate({ search: (prev) => ({ ...prev, foods: arrayParam(next) }) }),
```

A filter that is cleared is removed from the address rather than left empty (`arrayParam` turns an empty list into "no parameter"), so a clean library is a clean `/recipes`. Choosing "Highest rated" writes `sort=rating&dir=desc` (`onSortChange`).

After the five presses, the router writes this address. It is captured from TanStack Router's own serialiser; it stores each list as JSON, which the browser shows percent-encoded:

```
/recipes?course=%5B%22main%22%5D&week=%5B%22weeknight%22%5D&diet=%5B%22vegetarian%22%5D
        &foods=%5B%225c61c087-dddb-4559-bdf9-d82c60c928a4%22%5D&sort=rating&dir=desc
```

Decoded, that is `course=["main"]&week=["weeknight"]&diet=["vegetarian"]&foods=["5c61c087-…"]&sort=rating&dir=desc`. A food is named by its id, not its name; the page shows the chip as "garlic" by looking the id up in the food list it loaded.

### 3.2 The address is checked

`RecipeListSearch` is the zod schema for everything the Recipes page's address may hold: `q`, `tag`, `tags`, `match`, `foods`, `favourite`, `shelf`, one parameter per facet layer, `sort`, `dir` and `seed`. Anything else is ignored. Every parameter has its own `.catch`, so a value that does not parse (`sort=sideways`, `favourite=maybe`, a hand-edited list) is dropped on its own and the rest of the address still applies, rather than the page failing. The facet parameters are accepted as plain lists of strings on purpose: a value garnish no longer knows (an old bookmark's `diet=["paleo"]`) is dropped later rather than failing the page. Run through the loader, `diet=["vegetarian","paleo"]` comes out as `["vegetarian"]` (`facetsFromSearch` in `src/domain/recipes/components/facets/facetSearch.ts`).

Before the loader runs, `beforeLoad` forwards two old shapes of link. The Rotation and Weekend shelves became the Week facet in row 219, so `?shelf=rotation&q=dal` is redirected (a 307) to `/recipes?q=dal&week=["weeknight"]`, and `shelf=weekend` to `week=["weekend"]`.

### 3.3 The loader

`loaderDeps` picks out what the recipe list depends on and reshapes it: `shelf=try` becomes `neverMade: true`, and the eight layer parameters become one `facets` object. This is the captured result for our address:

```json
{ "foods": ["5c61c087-…"],
  "facets": { "course": ["main"], "meal": [], "week": ["weeknight"], "cuisine": [], "diet": ["vegetarian"],
              "mainIngredient": [], "method": [], "season": [] },
  "sort": "rating", "dir": "desc" }
```

The router reruns the loader only when this object changes. The desktop's side panel (`?panel=…`, on the root route) is not part of it, so opening a recipe beside the wall does not refetch the wall.

The loader then asks for the recipes, and beside them the four lists the filters are built from:

| Request | What it is for |
|---|---|
| `listRecipes(deps)` | The matching recipes, as summaries. |
| `listTagUsage()` | Every tag with how many recipes carry it, for the tag toggles and their counts. |
| `listFoodSummaries()` | Every food's id and name, for the "Filter by food" picker and the food chips. |
| `recipeShelfCounts()` | How many recipes there are, and how many have never been made, over the whole library. |
| `recipeFacetCounts()` | How many recipes carry each facet value, over the whole library. A value no recipe carries is not offered as a filter. |

Only the first depends on the filters. The other four are read when the page is arrived at, and when it is reloaded as it stands (after a change made on the page); a change of filters on a page already open reuses them (`referenceReads` in `recipesIndex.ts`). A failed read is not kept, so the next load asks again.

Two clean-ups happen here too. A `foods` value that could not be a food's id is left out of the request, and once the lists are back, a tag or food in the address that no longer exists (deleted since the link was made) is removed by a redirect that **replaces** the history entry, so the chip of a bare id never appears and Back does not return to it.

### 3.4 The server function tidies the request

`listRecipes` is a `GET` server function. Its validator, `ListRecipesInput`, accepts the URL-shaped input and turns it into the repository's question: it trims `q` and drops it when empty, folds the old single `tag` into `tags`, trims and de-duplicates the tag slugs, de-duplicates the food ids, and checks that each food id is a UUID and each facet value is one garnish knows. Row 90 puts this here so that the repository can trust what it is given. Captured:

```json
{ "by": "filter", "facets": { "course": ["main"], "week": ["weeknight"], "diet": ["vegetarian"], … },
  "sort": "rating", "dir": "desc", "tags": [], "foods": ["5c61c087-…"] }
```

The handler is a single line: `recipes.query(data)`.

### 3.5 The repository builds one query

`query()` takes a `RecipeQuery`, a union of the ways the app asks for recipes (row 90). `{ by: "filter", … }` is the faceted question; the others (`food`, `unit`, `tag`, `url`, `name`) serve Settings' delete warnings and the import's duplicate check. For a filter, `filterRows` collects one SQL condition per filter that is set, joins them with AND, and adds the order. The name is the exception: it is matched in JavaScript over the rows the query returns (section 4), because SQLite's `lower()` folds only A–Z and the words are stemmed. Each condition is a sub-question of the form "does a matching row exist for this recipe?" (`EXISTS (SELECT 1 …)`), so a recipe with three garlic lines is still listed once.

This is the statement bun:sqlite received, exactly as Drizzle generated it (line breaks added). The `?` placeholders are bound in order to the garlic id, then `course`/`main`, `week`/`weeknight`, `diet`/`vegetarian`:

```sql
select "id", "slug", "name", "image", "rating", "prep_minutes", "cook_minutes", "last_made", "favourite"
from "recipe"
where (
  exists (select 1 from "part" inner join "ingredient" on "ingredient"."part_id" = "part"."id"
          where ("part"."recipe_id" = "recipe"."id" and "ingredient"."food_id" in (?)))
  and exists (select 1 from "recipe_facet"
          where ("recipe_facet"."recipe_id" = "recipe"."id" and "recipe_facet"."layer" = ? and "recipe_facet"."value" in (?)))
  and exists (select 1 from "recipe_facet"
          where ("recipe_facet"."recipe_id" = "recipe"."id" and "recipe_facet"."layer" = ? and "recipe_facet"."value" in (?)))
  and exists (select 1 from "recipe_facet"
          where ("recipe_facet"."recipe_id" = "recipe"."id" and "recipe_facet"."layer" = ? and "recipe_facet"."value" in (?)))
)
order by ("recipe"."rating" IS NULL), "recipe"."rating" DESC, "recipe"."name" COLLATE NOCASE, "recipe"."id"
```

Reading it in plain words: a recipe qualifies if some ingredient in any of its parts is garlic, and it has a course of main, and a week of weeknight, and a diet of vegetarian. The order puts unrated recipes last, then the highest rating first, then the name (ignoring case), then the id so that the order never depends on chance.

### 3.6 Each match becomes a card

The first query returns only the recipe's own columns. `summariseAll` (`src/db/models/recipe/summary.ts`) then completes the rows with three reads for the whole list, however long it is: every listed recipe's facets, every one's tags, and every one's ingredient lines, of which each card keeps the first six, formatted as the recipe page formats them. For our three matches that made four statements in all: the one above and the three batched reads.

The answer, with ids cut short and one recipe shown in full:

```json
[
  { "id": "e2bcf0f6…", "slug": "dal-tadka-with-jeera-rice", "name": "Dal Tadka with Jeera Rice",
    "image": "e2bcf0f6-3667-4c27-ae2b-36678c27f0f6.jpg", "rating": 5,
    "prepTime": 15, "performTime": 35, "totalTime": 50, "lastMade": "2026-11-30T00:00:00.000Z", "favourite": false,
    "facets": { "course": ["main"], "meal": ["lunch", "dinner"], "week": ["weeknight"], "cuisine": ["indian"],
                "diet": ["vegetarian", "vegan", "gluten-free", "dairy-free", "nut-free"], "mainIngredient": ["legumes"],
                "method": ["stovetop", "pressure-cooker"], "season": ["autumn", "winter"] },
    "tags": [{ "name": "Freezer", "slug": "freezer", … }, { "name": "Weeknight", "slug": "weeknight", … }],
    "ingredientPreview": ["1½ cups red lentils, rinsed", "1 l water", "½ tsp ground turmeric", "1 tsp salt",
                          "2 tomatoes, chopped", "1 tbsp ginger, finely grated"] },
  { "slug": "mushroom-risotto", "name": "Mushroom Risotto", "rating": 4, … },
  { "slug": "shakshuka", "name": "Shakshuka", "rating": 4, … }
]
```

The dal matched although garlic is not among its first six lines: the food filter looks at every line of every part, while the preview shows only the first six. Mushroom Risotto and Shakshuka are both rated 4, so they are ordered by name.

### 3.7 Back on the page

The page receives the summaries and sorts each card's tags so that the household's most used tags come first (`tagsByUse`, row 173). The phone draws two columns of photos (`PhotoGrid`), with a removable chip under the collections for each filter in force (`ActiveFilters`); the desktop draws the photo wall (`PhotoWall`) beside the filter column. If nothing matches, the page says "No recipes match that search." and offers Clear filters, a link to a bare `/recipes`.

---

## 4. The filters, and how they combine

Every filter that is set must hold; that is the AND between the clauses in 3.5. Inside one filter, the rule differs:

| Filter | In plain words | Address | How it matches |
|---|---|---|---|
| **Name** | Words typed in the search box. | `q` | Every word must appear somewhere in the name, in any order, ignoring case and accents, and a regular ending is dropped first (see below). "CHICK" finds Buttermilk Roast Chicken with Salsa Verde, Chicken Stock and Thai Green Chicken Curry; "roast chicken" and "chicken roast" both find the roast chicken; "roasted" finds the roast chicken, the roast pumpkin salad and the slow-roasted lamb. Only the name is searched. |
| **Tags** | The household's labels. | `tags` (and the older `tag`), `match` | By slug. With `match` unset or `any`, a recipe needs one of the tags; with `all`, every one. In the dev library, Weeknight *or* Freezer finds fifteen recipes; Weeknight *and* Freezer finds the dal and the minestrone. |
| **Foods** | "Made with". | `foods` | By food id. A recipe needs at least one ingredient line, in any part, using one of the foods. |
| **Favourites** | The heart. | `favourite=true` | `recipe.favourite` is set (row 43). |
| **To try** | Recipes kept but never cooked. | `shelf=try` | `recipe.last_made` is empty (row 41: "Made this" sets it). |
| **Facets** | What the recipe is. | one parameter per layer: `course`, `meal`, `week`, `cuisine`, `diet`, `mainIngredient`, `method`, `season` | Within a layer, any of the values ("Italian or Indian" finds the ragu, the dal, the risotto and the minestrone); across layers, all of them ("a vegetarian main"). |

### How the name is matched

The search text is cut into words, and each word is **folded** and **stemmed** the same way on both sides (`searchTerms`, `searchStem`, `foldText` and `matchesSearch` in `src/lib/search.ts`):

- Folding lowers the case in any script and drops accents, so "CRÈME" and "creme" are both `creme`.
- Stemming drops one common ending, the longest that fits of "-ing", "-ies", "-ed", "-es" and "-s", then a final "e", never leaving fewer than three letters. "braise", "braised" and "braising" all become `brais`; "tacos" becomes `taco`; "red" stays `red`.
- A word matches when its stem appears anywhere in the folded name, so a stem is found inside its word ("roast" in "Slow-Roasted") and a word inside a longer one ("bread" in "Flatbread"), as the plain substring search before it did.

The query still narrows by every other filter in SQL; the name is checked over the rows it returns, keeping their order (or before a random shuffle). The library's search uses the same helpers ([library.md](library.md#4-searching)).

### Facets and tags are different things

A **facet** is a fixed vocabulary that the app itself relies on (row 209): the planner fills a dinner from mains and never from a chutney, the import keeps the category a page states, and the connector can trust that "main" means one thing. Each layer is a set, so a salad can be both a main and a side. A layer left empty means nothing has been said, and a filter on that layer does not find the recipe. A **tag** is anything the household types. The two can look alike. The dev library has both a *Weeknight* tag and a *weeknight* value in the Week layer, and it gives them to the same eleven recipes, so a demonstration of either reads the same; in a household's own library they may well disagree, and only the Week facet is what the planner and Home read (row 219). Each layer's exact values, and the labels the screens show for them, are in `src/domain/recipes/recipe/facets.ts`; the table that stores them is in [reference › Data model](../reference/data-model.md).

The facet filters only offer values that some recipe carries, each with its count over the whole library (`offeredValues`), so a library that nobody has marked shows no facet rows at all. A value that is asked for in the address but no longer carried is still shown so that it can be turned off.

### Tags shown by use

There can be many tags, so the filters show the eight most used, each with its count, plus any tag that is already selected; "More tags (N)" opens the rest in place with a Find a tag field (`tagShelves`, row 173).

### Where facets are set

Facets are set on the recipe's own page, through its facet sheet (`FacetSheet`, saved by `setFacets`), and nowhere else. Row 195 once added a marking mode to the library that put a toggle under every card so recipes could be marked in bulk; row 210 removed it, because one place to set a thing is one place to look for it. An import can also set facets that the page states, and the connector can set them on request (see [mcp.md](mcp.md)).

---

## 5. Order

The order is part of the address too: `sort` and `dir` (`src/domain/recipes/recipe/sort.ts`).

- **Keys:** name, created, updated, last made, rating, random. With no `sort` the list is newest created first, which is what the page shows as "Newest created".
- **Direction:** name defaults to A–Z, every other key to newest or highest first. The sort menu offers each key in both directions as separate entries, as Mealie's does.
- **Nulls last, both ways.** An unrated or never-made recipe counts as "not applicable", not as the lowest value. Captured with mains sorted by rating ascending: the 4s, then the 5s, then the three unrated recipes at the end.
- **Ties** are broken by name, ignoring case, and then by id, so the same question always gets the same order.

### Random, with a seed

"Random" is the one order SQLite does not produce. The repository fetches the matches in no particular order and shuffles them in JavaScript (`seededOrder` in `src/lib/lists.ts`): each recipe is ranked by a hash of `seed:id`. The **seed** is a random string the page writes into the address when Random is chosen (`newSeed()`, a UUID). The same seed always gives the same order, so a reload, Back or a shared link shows the same shuffle; a different seed gives a different one. Captured: seed `abc` gave the dal, the bulgogi, the banana bread… twice in a row, and seed `xyz` gave the roast chicken, the noodle salad, the bulgogi…. Choosing Random again writes a fresh seed and so reshuffles: from the desktop's sort menu, and on a phone by tapping Random again in the Filters sheet, although it is already the chosen option (`FiltersSheet.tsx`).

### The dice

"Open a random recipe" (the dice) is not a sort. It picks one of the recipes currently listed, with `Math.random`, and opens it (`onDice` in `RecipesPage.tsx`).

---

## 6. Typing in the search box

The search box does not write the address on every key. It keeps the text locally so that typing is instant, and the address follows **300 ms** after typing pauses (`SEARCH_DEBOUNCE_MS` in `src/lib/search.ts`; `useSearchText` in `src/domain/recipes/components/library/useSearchText.ts`). That write *replaces* the current history entry rather than adding one, so Back does not step back through each word. Pressing Enter writes the text at once as a new entry, which Back can undo. Blank or whitespace-only text removes `q` from the address (`searchParam`).

One guard matters: if the reader leaves the page before the 300 ms are up (opening a recipe, pressing Back), the pending write is dropped. Writing it then would rewrite the *new* page's address and pull the reader back to the library.

---

## 7. Two layouts, one address

Below 64rem the page is the phone's (`PhoneLibrary`, row 208): the collections as chips (Everything, To try, and Favourites beside them), active filters as removable chips, two columns of photos, the search held at the foot of the screen and a Filters button that opens a sheet from the bottom (`FiltersSheet`: facets, tags with Match all, food, the order, the dice, Clear filters, and "Show N recipes", which only closes it). From 64rem it is the desktop's (`DesktopLibrary`, row 207): a filter column (`FiltersColumn`) with the search, the collections with their counts, the facets, the tags, the food, Favourites only and the sort menu; a photo wall; and the side panel. `useLayout()` picks one; the other is not drawn.

Both write the same parameters. A link copied on a phone opens the same list on a desktop.

---

## 8. Other ways in

Several links land on the Recipes page already filtered, because a filter is only an address:

- A tag chip on a recipe page and a tag in Settings › Tags open `/recipes?tag=<slug>` (the older single `tag` parameter, which the page folds into `tags` as soon as another tag is pressed).
- A facet chip on a recipe page opens `/recipes?<layer>=["<value>"]` (`FacetDetails`).
- `/` was the recipe grid until row 190. Home's `beforeLoad` sends an old link that carries any of `RecipeListSearch`'s keys (`/?tag=weeknight`) on to `/recipes` with them, dropping a value that no longer parses (row 195).
- An old `?shelf=rotation` or `?shelf=weekend` is redirected to the Week facet (3.2).

### Home

Home does not filter on the server. Its loader asks `listRecipes({ sort: "created", dir: "desc" })` for every recipe, newest first, and picks from that list in the browser (`src/domain/home/home/`):

- **To try**: the recipes never made, newest first, at most twelve (`toTry`).
- **Haven't made in a while**: recipes in the Week layer's *weeknight*, never made first, then the longest since last made, leaving out any made in the last fourteen days; three on a phone, four on a desktop (`longestSinceMade`, row 219).
- **Tonight**: the summary of the recipe on tonight's plan entry, for its time and photo.

### Other callers of the same function

`listRecipes` is the one way the app's screens ask for recipes, with different arguments:

| Caller | Asks for |
|---|---|
| The command bar (Ctrl K on a desktop, the sprig on a phone) | `q` = the longest word typed, sorted by name, 300 ms after typing pauses; it then keeps only the names containing every word (`useCommands.ts`, `matchRecipes`) |
| The plan's add row | `q` only (`searchPlanRecipes`) |
| The plan's desktop shelf | every recipe by name, sorted into Weeknight, Weekend, To try and All in the browser (`shelfPlanRecipes`) |
| Plan the week (`/plan/fill`) | every recipe |
| A Library article | the recipes using the article's foods, by name (`src/domain/library/routes/entry.ts`) |
| Settings | every recipe by name |

---

## 9. The MCP connector's `search_recipes`

A connected assistant finds recipes through the read tool `search_recipes` (`src/server/mcp/tools.ts`; the connector as a whole is [mcp.md](mcp.md)). It skips the server function and calls the repository directly, with the same `{ by: "filter", … }` question, so a facet means the same over the connector as on the page.

The tool offers a narrower set of arguments than the page, written for a model:

- `query` for the name, `favourite`, one array per facet layer, and `sort`.
- `tags` are tag **names**, not slugs, matched ignoring case, and always "any of". An unknown name returns no recipes and a note: `{"recipes":[],"note":"No tag has that name. list_tags gives the household's tags."}`.
- There is no food filter, no "all tags", no never-made, no direction and no random order. `sort: "random"` is refused by the schema before garnish's code runs, and so is a facet value outside its list (`course: ["chutney"]`). The direction is each key's default, so `rating` is highest first.

Each answer is a smaller summary than a card's: id, slug, name, tag names, total minutes, rating, favourite, facets and last made. Captured, for vegetarian weeknight mains by rating (trimmed):

```json
{ "recipes": [
  { "id": "e2bcf0f6-…", "slug": "dal-tadka-with-jeera-rice", "name": "Dal Tadka with Jeera Rice",
    "tags": ["Freezer", "Weeknight"], "totalMinutes": 50, "rating": 5, "favourite": false,
    "facets": { "course": ["main"], … }, "lastMade": "2026-11-30T00:00:00.000Z" },
  …
  { "slug": "shakshuka", "name": "Shakshuka", …, "lastMade": "2026-11-28T00:00:00.000Z" } ] }
```

The connector's instructions tell the model to search before it changes or imports anything ("Never guess an id"; "First check search_recipes: the household may already have one", row 235).

---

## 10. What is kept where

| Thing | Where | Notes |
|---|---|---|
| Search text, tags, Match all, foods, favourites, To try, facets, sort, direction, seed | The address | The whole state of the list. Back, reload and a shared link all reproduce it. |
| The text while it is being typed | The search box's own state | Reaches the address after 300 ms or on Enter. |
| Whether the Filters sheet or More tags is open | The component's own state | Lost on navigation, on purpose. |
| What the desktop's side panel shows | The address, as the root route's `panel` | Not a dependency of the list's loader. |
| Grid or list view (desktop) | This device's `localStorage`, `garnish.viewMode` | A preference of the device, not of the household (`src/lib/prefs.ts`). Unset, a desktop starts with the grid. |
| The answers | The router's loader cache, and the service worker's data cache | `listRecipes` is a `GET`, so the service worker keeps the last answer to each exact request and can show it with no connection (see [runtime.md](runtime.md)). A combination of filters never loaded before has no copy. |
| Recipes, tags, foods, facets | The database | `recipe`, `recipe_tag` and `tag`, `part` and `ingredient`, `recipe_facet (recipe_id, layer, value)`. Nothing about searching is stored. |

---

## 11. What can go wrong

- **A damaged address.** A parameter that does not parse is dropped on its own, a `foods` value that is not a UUID is not sent, and an unknown facet value narrows by nothing. The page shows what the rest of the address asks for.
- **A food or tag that has since been deleted.** The loader removes it from the address with a replacing redirect, so the list is filtered by what is left.
- **An unmarked library.** Facet filters find only recipes that have something said on that layer. A recipe with an empty Week layer is not a weeknight recipe as far as the filter, Home and the planner are concerned, even if it carries a *Weeknight* tag.
- **The search box misses a spelling.** Word order does not matter and regular endings are dropped, but there is no typo tolerance and no irregular forms: "chiken" finds nothing, and "leaf" does not find "Leaves".

---

## 12. Limits

- **Name only.** The search box does not look at ingredients, tags, descriptions or notes; the food filter and the tags cover those.
- **The stem is light.** It drops one regular English ending; a short word can match more than meant ("tart" finds "Tartare"), and nothing is matched by meaning.
- **No paging.** Every match is returned at once, and the cards cost three further reads for the whole list (3.6), and the name is filtered in JavaScript over every row the other filters let through. For one household's library, a few hundred recipes, this is fine. The `seed` exists so that paging, if added, would keep a stable shuffle.
- **Counts are over the whole library.** The numbers beside tags, facet values and collections do not shrink as other filters narrow the list.
- **The four lists beside the recipes are kept while filtering** (3.3), so a count can be stale until the page is next arrived at or reloaded, if another device changed the library meanwhile.
- **No app-wide search page** (row 159). The command bar opens a recipe by name, and everything else is the Recipes page.

---

## 13. Map of the code

```
src/domain/recipes/routes/recipesIndex.ts      the address: RecipeListSearch (each param caught), beforeLoad (old shelves), loaderDeps, loader, referenceReads, the redirect for deleted tags and foods
src/domain/recipes/pages/RecipesPage.tsx        reads the address, writes it on every press, picks the layout
src/domain/recipes/components/library/
  FilterBar.tsx                                 facets, tags (top 8 + More), Match all, food, favourites: phone sheet's body
  FoodFilter.tsx                                "Filter by food" picker
  ActiveFilters.tsx                             the chips of what is in force
  SortMenu.tsx, shelf.ts, tagUse.ts             the desktop's order menu; Everything / To try; tags by use
  useSearchText.ts                              the search box: local text, 300 ms, replace, page-left guard
  mobile/  PhoneLibrary, CollectionChips, FiltersSheet, SearchPill, PhotoGrid
  desktop/ DesktopLibrary, FiltersColumn, PhotoWall
src/domain/recipes/components/facets/facetSearch.ts   facets ⇄ address params, counts, offered values
src/domain/recipes/recipe/facets.ts             the eight layers and their values and labels
src/domain/recipes/recipe/sort.ts               sort keys, default directions, the menu's entries
src/lib/search.ts                               SEARCH_DEBOUNCE_MS, searchParam, foldText, searchStem, searchTerms, matchesSearch, keyboard helpers
src/lib/lists.ts                                seededOrder, newSeed, pickRandom, arrayParam

src/api/rpc/recipes.ts                          listRecipes + ListRecipesInput; recipeShelfCounts; recipeFacetCounts
src/db/models/recipe/repo.ts                    RecipeQuery, filterRows (the name matched after the query), orderClause, shelfCounts
src/db/models/recipe/facets.ts                  facetClauses, facetCounts, selectFacetsOf
src/db/models/recipe/summary.ts                 summaryColumns, summariseAll (facets, tags, 6-line preview, three reads a list)

src/domain/home/routes/home.ts, home/          Home's every-recipe read and its To try / Haven't made picks
src/server/mcp/tools.ts                         search_recipes
```

Tests: the repository's filters in `test/db/recipes.test.ts`, the server function in `test/api/rpc/recipes.test.ts`, the address and its loader in `test/domain/recipes/routes/recipesIndex.test.tsx`, the address helpers in `test/domain/recipes/components/facets/facetSearch.test.ts`, the order in `test/domain/recipes/recipe/sort.test.ts`, the search box in `test/domain/recipes/components/library/useSearchText.dom.test.tsx`, and end to end in `e2e/desktop-library.spec.ts`, `e2e/phone-recipes.spec.ts` and `e2e/facets.spec.ts`.
