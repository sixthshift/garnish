# How much can an import decide?

A recipe site can supply a perfectly good list of ingredients and lose the headings that separate a cake from its icing. Garnish can ask a model to recover those headings without giving it permission to change the amounts.

## Separate the words from the layout

Garnish looks for structured recipe data shared by many sites. Site-specific readers would need repair whenever a publisher rearranged a page. Mealie and Tandoor, the apps Garnish copies by default, both run several hundred per-site readers before anything else, so switching to either wouldn't remove that weakness. The standard recipe data is the part of their approach that doesn't decay site by site. The same test admits one plugin's markup: Garnish reads the ingredient groups WP Recipe Maker writes, because that is one plugin's standard output used across many sites, not one site's layout.

Fetching the page directly also avoids starting a browser for every recipe. When that misses content rendered by scripts, a browser can give the reader another view of the same page. A missing page never goes to the browser, because a drawn "Page not found" carries link-preview tags that the rules would read as a recipe of that name.

When Garnish already has the lines, it can check a proposed arrangement. Every original line must come back exactly as often as it appeared. Checking only the number of lines would let a duplicate hide an omission. A failed sort leaves the original reading available. When the page supplies no structured recipe, there is no equivalent list to compare against. The [import walkthrough](../understanding/import.md) explains what to check in that case.

The site's labels are weak evidence for how a household organises its collection. A model can suggest classifications from the recipe and choose from the household's tags. Without a model, the household can fill them in. Only the household knows whether a forty-minute roast belongs on a weeknight.

## Who can correct a guess?

An ingredient line has two jobs. A cook must be able to read it even when Garnish can't parse it. The shopping list needs a known food and unit before it can combine amounts reliably. No set of fixed rules reads every line a recipe site writes, and switching apps doesn't change that. Keeping the author's text lets one job succeed when the other can't.

A person reviewing an import can spot that “large” isn't a unit. An unattended save has no such check. Creating that unit would affect the next recipe the household imports. Garnish therefore creates no units on that path and only creates foods from lines it can read confidently. [Ingredient lines](../reference/recipes.md) gives the matching rules.

An assistant can find a page and ask for it to be imported. Garnish reads the page itself so the same checks apply whichever assistant found it. The [architecture walkthrough](architecture.md#following-an-assistants-import) shows which requests cross the home network boundary.

## Restyling is a different promise

A restyle deliberately changes wording and regroups steps, sorting the author's sentences into a form that Garnish prints. An exact text comparison would reject the work the cook asked for. Instead, Garnish checks facts that must survive it. Dropping “if the sauce is too thick” can change the dish even if every quantity survives. The [house style walkthrough](../understanding/restyle.md) covers the limits of those checks and how the cook compares versions.

## The provider

The household chooses which provider can receive a request, in Settings › AI model. There is one kind: any model API that accepts OpenAI-style requests, reached with a key. Garnish once also offered a Claude subscription through Claude Code. It was removed in December 2026. It added a 230 MB program to the image, and that program was an agent that could read files and run commands, so every question had to lock it down. Its connection test couldn't prove the token without spending usage. Claude stays reachable through any OpenAI-compatible gateway that takes a key.

Until December 2026 the provider was set by three environment variables, `AI_PROVIDER`, `AI_API_KEY` and `AI_BASE_URL`, on the argument that a deployment should say in one deliberate line which AI it uses and where its recipes go. That put the choice out of reach of the screen where every other AI choice is made: changing a key meant a terminal, an edited file and a recreated container, while changing a model was a dropdown. The endpoint and the key are now entered in Settings › AI model and kept in the database, and the variables are no longer read (`test/server/ai/provider/index.test.ts`, "the environment sets nothing…"; `test/docker/compose.test.ts` keeps them out of the compose file). With one kind of provider, a saved key says everything `AI_PROVIDER=api` did.

Three things follow from keeping a secret in the database of an app with no accounts.

- **The key is stored as itself.** Garnish has to send it to the provider, so it can't be a hash. Encrypting it would need a second secret kept outside the database, which is the environment variable again. The database file already holds everything the household has, on the same disk a `.env` would be on.
- **A backup leaves it out.** A backup is a file the household copies elsewhere, and a key shouldn't travel in it. A restore keeps the key the server has, as it keeps the chosen models. `test/server/backup/backup.test.ts` ("the provider's key and endpoint stay out of a backup…") checks both. The copies Garnish makes of the whole database before a migration or a restore, in `backups/` beside it, do hold the key.
- **Anyone on the network can change the provider, and nobody can read the key.** Settings shows only its last four characters, and no server function returns it (`test/api/rpc/ai.test.ts`, "nothing a browser is sent holds the key…"). Every save asks for the key again, including one that changes only the endpoint. Otherwise someone on the network could point the stored key at an address of their own and collect it. The same test file checks that a save without a key changes nothing. The MCP connector, the one door open to the internet, has no tool that reads or sets the provider.

What this gives up is the operator's control. Before, only someone with access to the server could decide where recipes are sent. Now anyone in the household can, which fits [the household decides](principles.md) and the absence of accounts, and costs a deployment where the operator and the household are different people.

The household chooses a model for each use in Settings so it can change one without changing the others. [What Garnish asks a model to do](../understanding/ai.md) describes what leaves the household for each use.
