# Finding a recipe

Everything you choose on the Recipes page is written into its address, the part after `?` in `/recipes?…`, and nothing else holds it. When the address changes, the page asks the server for the recipes that match, and the server answers with one database query. Because the address is the whole state, **Back** from a recipe returns to the filtered list, a link opens the page already filtered, and a link copied on a phone opens the same list on a desktop.

## One search, start to finish

The household wants a vegetarian weeknight main with garlic in it, best rated first. On a desktop that is four presses in the filter column and a choice in the sort menu. On a phone the same presses are made in the **Filters** sheet. Each press rewrites one part of the address and keeps the rest, so after five presses the address reads, decoded:

```
/recipes?course=["main"]&week=["weeknight"]&diet=["vegetarian"]&ingredients=["5c61c087-…"]&sort=rating&dir=desc
```

An ingredient is named by its id, not its name. The chip shows "garlic" because the page looks the id up in the ingredient list it loaded. A filter that is cleared leaves the address rather than staying as an empty list, so a library with no filters is a bare `/recipes`.

The page reads the filters out of the address and asks the server for the matching recipes. Beside the recipes, it reads four lists the filter controls are built from: tags with their counts, ingredients, how many recipes there are and how many have never been made, and how many recipes carry each facet value. Only the recipes depend on the filters. The four lists are read when you arrive at the page or reload it, and reused while you change filters.

On the server, the filters become one query with one condition per filter that is set, joined by AND. Each condition asks "does this recipe have a matching row?", so a recipe with garlic in three lines is still listed once. In words, the query is: some ingredient in any part is garlic, and the recipe has course *main*, and week *weeknight*, and diet *vegetarian*. Unrated recipes go last, then the highest rating first, then the name, then the id, so the order never depends on chance. Every "which recipes" question in Garnish goes through this one query.

Each match comes back as a summary: enough to draw a card, with its facets, tags and first six ingredient lines, read in three batched queries for the whole list. A dal can match although garlic isn't among its first six lines. The ingredient filter looks at every line of every part, and the card shows only the first six.

## How do the filters combine?

Every filter that is set must hold. Inside one filter, the rule differs:

| Filter | Address | Matches when |
|---|---|---|
| Name | `q` | Every word typed is found in the name, in any order (see below) |
| Tags | `tags` (and the older `tag`), `match` | With `match` unset or `any`, the recipe has one of the tags; with `all`, every one |
| Ingredients | `ingredients` | Some ingredient line, in any part, uses one of the ingredients |
| Favourites | `favourite=true` | The recipe is a favourite |
| To try | `shelf=try` | The recipe has never been made |
| Facets | one parameter a layer: `course`, `meal`, `week`, `cuisine`, `diet`, `mainIngredient`, `method`, `season` | Within a layer, any of the values ("Italian or Indian"); across layers, all of them ("a vegetarian main") |

## How is the name matched?

The search text is cut into words, and each word is folded and stemmed, as is the name:

- Folding lowers the case in any script and drops accents, so "CRÈME" and "creme" are the same.
- Stemming drops one common ending, the longest that fits of "-ing", "-ies", "-ed", "-es" and "-s", then a final "e", never leaving fewer than three letters. "braise", "braised" and "braising" all become `brais`, and "red" stays `red`.
- A word matches when its stem appears anywhere in the name. "roast" finds "Slow-Roasted Lamb", and "bread" finds "Flatbread".

Only the name is searched, not ingredients, tags or notes; the ingredient filter and the tags cover those. There is no typo tolerance and no irregular forms: "chiken" finds nothing, and "leaf" doesn't find "Leaves". A short word can match more than meant: "tart" finds "Tartare". The name is matched after the database has applied the other filters, because the database's own lower-casing knows only A to Z and would miss "CRÈME". The Library section's search matches names the same way.

## Why doesn't a recipe with a *Weeknight* tag show under the weeknight filter?

Because a tag and a facet are different things. A **facet** is a fixed vocabulary that Garnish itself relies on. The planner fills a dinner from mains and never from a chutney, Home's "Haven't made in a while" reads the Week layer, and an assistant connected through MCP can trust that "main" means one thing. Each layer is a set, so a salad can be both a main and a side. A layer left empty means nothing has been said, and a filter on that layer doesn't find the recipe. A **tag** is anything the household types. A recipe can carry a *Weeknight* tag with an empty Week layer, and then it isn't a weeknight recipe to the filter, Home or the planner.

Facets are set on the recipe's page through its facet sheet, which saves at once, and in the recipe editor, which saves them with the recipe. There is no bulk marking in the library. An import with a model starts the layers from the model's reading of the whole recipe, for someone to correct on Check, and never from the page's own labels. A recipe imported with 1.13.3 or earlier may still carry layers taken from the site's category, cuisine and keywords, which is why it can turn up under a filter nobody chose for it. An assistant can set them through the connector. Each layer's values are listed in [reference › Facets](../reference/data-model.md#facets).

The facet filters offer only values some recipe carries, each with its count, so a library nobody has marked shows no facet filters at all. A value asked for in the address but no longer carried is still shown, so it can be turned off.

## What order do recipes come in?

With no sort chosen, the newest created comes first. Name defaults to A–Z and every other key to newest or highest first, and the sort menu offers each key in both directions. Last made and rating put recipes with no value last whichever way you sort. Ties go to the name, ignoring case, and then the id, so the same question always gets the same order.

**Random** is the one order SQLite doesn't produce. The page writes a random **seed** into the address, and the server ranks each recipe by a hash of the seed and the recipe's id. The same seed always gives the same order, so a reload, Back or a shared link shows the same shuffle. Choosing Random again writes a fresh seed and reshuffles. The dice button is different: it opens one of the recipes currently listed at random and changes no order.

## What happens while I type?

The search box keeps the text itself while you type, and writes it to the address 300 ms after you pause. That write replaces the current history entry, so Back doesn't step back through each word. **Enter** writes the text at once and replaces the same entry. If you leave the page before the 300 ms are up, the pending write is dropped. Writing it then would rewrite the new page's address and pull you back to the library.

## What happens with a damaged or old link?

Every parameter is checked on its own, so a value that doesn't parse (`sort=sideways`, a hand-edited list) is dropped and the rest of the address still applies. A facet value Garnish no longer knows narrows by nothing. An ingredient or tag deleted since the link was made is removed from the address by a redirect that replaces the history entry, so Back doesn't return to it. An old `?shelf=rotation` or `?shelf=weekend` link goes on to `week=["weeknight"]` or `week=["weekend"]`.

## Why don't the counts change as I filter?

The numbers beside tags, facet values and collections are over the whole library, not the filtered list. They are read when you arrive at the page and reused while you filter, so if another device changes the library meanwhile, a count can be stale until you next open or reload the page.

Every match is returned at once, with no paging. For one household's library of a few hundred recipes, that is fine.

## Who else asks the same question?

The same request to the server is how every screen in the app asks for recipes, each with different questions. Home asks for every recipe, newest first, and picks **To try** and **Haven't made in a while** in the browser. **Plan, add or find** (the round button in the middle of the tab bar on a phone) asks by name as you type. The plan's add row and its desktop shelf, Plan the week, a Library article (the recipes using its ingredients) and Settings each ask too. There is no app-wide search page.

An assistant connected through MCP uses `search_recipes`, which calls the same repository query directly, so a facet means the same there. It takes the name, tag names (any of them, matched ignoring case), favourites, the facet layers and a sort. It has no ingredient filter, no "all tags", no never-made, no direction and no random order. [The MCP connector](mcp.md) covers the connector.

[Checks for contributors](../development/checks.md#recipe-search)
