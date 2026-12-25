# Intent

A feature earns its place in Garnish by helping one household cook, plan and shop from its own collection, kept on a computer at home, and not because other recipe managers have it. Garnish is a personal project, built for that household. The [principles](principles.md) turn this into rules for design and review. The [walkthroughs](../understanding/README.md) and the [reference](../reference/README.md) describe what Garnish does today.

## Which feature fits?

Most proposals that don't fit fail one of two questions. Would Garnish have to know which person is asking? Nobody signs in, so it can't tell one person from another. Would Garnish have to keep a record that stays true only if someone updates it by hand, such as how much butter is left in the fridge? Garnish keeps no record of that kind. Here is how those questions apply.

| Proposal | Fits? | Why |
|---|---|---|
| A favourites list for each person | No | Nobody signs in, so Garnish can't tell people apart. A favourite is one flag on the recipe, shared by the household. |
| Remembering what a pack leaves over, or how much is left in the cupboard | No | That is inventory. The shopping list says that 400 g of butter means two 250 g blocks with 100 g over, and keeps no record of the 100 g. |
| An assistant's import that saves every ingredient and unit it guessed | No | With nobody reviewing, a line Garnish can't read plainly is kept as text, instead of becoming an ingredient or unit that someone has to find and clean up later. |
| A public link to share one recipe | No | There is no public instance. **Download JSON**, **Download Cooklang** and **Copy as Cooklang** give someone a copy instead ([one recipe](../guides/backup.md#one-recipe)). |
| A week planned automatically for the household to review | Yes | It stays a suggestion until someone presses **Add**, and it needs no model. |

## Who can reach it

Garnish has no sign-in screen and doesn't check where a request comes from, so anyone who can reach the app can change or delete anything in it. Where it can be reached is up to how the household serves it. [Run Garnish at home](../getting-started/install.md) keeps it on the home network, with no port forwarding.

The [MCP connector](../understanding/mcp.md), which lets an assistant work with the recipes, is the one exception, and only if the household chooses. Assistants on the web and on phones call it from their makers' servers, so for those it needs a public https address. The household sets up a tunnel that forwards only the connector's paths: `/.well-known/oauth-*`, `/api/oauth/*` and `/api/mcp` ([Configuration › MCP](../reference/configuration.md#mcp)). The app's pages and Settings stay on the home network. An assistant gets in through OAuth with a pairing code that only someone who can open **Settings › Assistants** can read, and the code changes every time a connection is allowed. What a connection lets in is a client, never a person. Without a tunnel, only an assistant running on the home network, such as Claude Code, can connect.

## Why build another recipe manager?

The household needs to cook from a phone with one hand free. A pie's filling and pastry each need their own ingredients and steps, and the cook needs to scale both together. A heading in a list can separate the ingredients visually, but it can't tell the editor which steps belong to the pastry.

Garnish borrows Mealie's conventions where they fit and Tandoor's idea of [recipe parts](recipes.md). The household can [import a recipe](import.md) even when it has no model configured.

## Load-bearing decisions

These choices shape the [architecture](architecture.md).

- SQLite holds the recipes. You can download a recipe as Cooklang, but editing the downloaded file leaves the household's copy unchanged.
- There are no accounts and no users. The MCP connector doesn't change that, because it lets in a client, never a person.
- AI is optional. The provider and each use's model are chosen in **Settings › AI model**, and every answer is validated into the same documents the editor saves.
- Garnish runs in one Docker container with one volume.

## Won't do

A proposal to change these limits needs to explain which household need has changed.

- Accounts, several households on one server, or a public instance. Nothing in Garnish can tell people apart.
- Inventory: tracking how much of an ingredient is in the cupboard, or what a pack leaves over. An ingredient's check-in is not that: it keeps when the ingredient was last got and how long to assume it is there, never an amount ([From a recipe to the shopping list](recipes.md)).
- A native app. Garnish is a phone-first web app that can be installed, that keeps the screen on while a recipe is open and rings timers with the screen off.
- Features copied from other apps only to match them.
- Sub-recipes nested more than one level deep, or a parent recipe pinned against later edits to its child.
- Sale prices as an input to the planner.

## Known limits

Garnish has one maintainer, who may lose interest, while a household's recipes last for decades. That is why a backup is a zip of everything the household made, photos included, in Garnish's own documented format, and a restore reads it back.

A cook often has only one hand free. The [phone layout](adaptive.md) has to work at the stove and in the shop.

The name is wrong on purpose. A garnish is the least essential part of a dish, and the name was chosen for its sound.

## Open

These are the pieces the household expects next, roughly in this order. None of them is built yet.

- More drawings in the Library: the diagrams for the first chapter, and a cut map for chicken like the ones for beef, lamb and pork.
- The Library meeting the household's own kitchen: a note the household can add to any entry, an ingredient line that opens its ingredient's entry, what is in season shown on Home, and **Plan, add or find** finding Library entries as well as recipes.
- AI help in the editor: converting units, rewording, and suggesting alternatives.
- Recipe variants: a choice that changes the steps as well as the ingredient, such as prawns cooked for 2 minutes where beef is seared in batches. Variants would be built on [recipe parts](recipes.md).
- Choosing an alternative while cooking or shopping. While cooking, the swap would be a change the review at **Finish** asks about. On the shopping list, the line would be swapped for the alternative. The review can already save a swap made while cooking as a new alternative.

Writing recipes outside Garnish, as files in an editor, is closed for now, because the database is the only store. It would reopen only if export worked in both directions, so that an edited file could come back into Garnish.
