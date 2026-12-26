# MCP

The MCP connector's routes, the OAuth flow's documents and secrets, its limits, and each tool's behaviour. Any MCP client that does OAuth connects the same way.

## Routes

These are the paths a household's tunnel should forward, and the only ones it should. Garnish itself doesn't restrict where a request comes from: keeping the app, Settings and `/api/backup.zip` off the internet depends on the tunnel ([checking it](../guides/connect-an-assistant.md#set-up-the-tunnel)). Routes are in `src/api/rest/mcp.ts`, handlers in `src/server/api/mcp.ts` (`handleMcp`) and `src/server/mcp/oauth/server.ts`.

| Route | Standard | Does |
|---|---|---|
| `POST /api/mcp` | MCP Streamable HTTP | One JSON-RPC request with `authorization: Bearer gat_…`. Answers JSON, never a stream. `GET` and `DELETE` with a good token answer `405`, `allow: POST` |
| `GET /.well-known/oauth-protected-resource/api/mcp` and `/.well-known/oauth-protected-resource` | RFC 9728 | `{ resource, authorization_servers: [issuer], scopes_supported, bearer_methods_supported: ["header"], resource_name: "garnish" }` |
| `GET /.well-known/oauth-authorization-server` | RFC 8414 | `issuer`, the four endpoints below, `response_types_supported: ["code"]`, `grant_types_supported: ["authorization_code", "refresh_token"]`, `code_challenge_methods_supported: ["S256"]`, `authorization_response_iss_parameter_supported: true`, `client_id_metadata_document_supported: true` |
| `POST /api/oauth/register` | RFC 7591 | Registers a client: `201 { client_id, … }`, plus a `client_secret` when `token_endpoint_auth_method` is not `none` |
| `GET`, `POST /api/oauth/authorize` | OAuth 2.1 | The consent page, and its Allow or Deny. Allow redirects with `code` and `iss` (RFC 9207) |
| `POST /api/oauth/token` | OAuth 2.1, RFC 7636, RFC 8707 | Trades a code and its PKCE verifier, or a refresh token, for `{ access_token, token_type: "Bearer", expires_in: 3600, refresh_token, scope }` |
| `POST /api/oauth/revoke` | RFC 7009 | Deletes the token's grant and every token under it. Always 200 |

A request to `/api/mcp` without a good token gets `401` with `www-authenticate: Bearer resource_metadata="<origin>/.well-known/oauth-protected-resource/api/mcp", scope="read write delete"` and the body `{"error":"unauthorized","error_description":"garnish needs an access token. Connect it from your MCP client."}`.

## Addresses

The issuer, and every address in the metadata, is the origin the request reached (`requestOrigin`, `src/server/mcp/config.ts`): the `Host` or `X-Forwarded-Host` header, with https when `X-Forwarded-Proto` says so. `GARNISH_PUBLIC_URL` pins it instead, for every request, wherever it came from. It must be an https origin with no path (http is allowed only for `localhost` or `127.0.0.1`). A value that fails is ignored, and Settings › Assistants shows why. Settings › Assistants shows the address the browser opened Garnish at, or `GARNISH_PUBLIC_URL` when set. Tokens are bound to `<origin>/api/mcp` (RFC 8707), so a token from one address is refused at another.

With `GARNISH_PUBLIC_URL` set, a client given any other address, such as the LAN's, can't sign in. The protected-resource metadata names the pinned resource, so an MCP SDK client stops on the mismatch, and a client that sends its own address as `resource` gets `invalid_target` from `/api/oauth/authorize` (`readAuthorize`, `src/server/mcp/oauth/server.ts`).

## Clients

- **Registered** (RFC 7591): callbacks must be https, or http on a loopback address. A loopback callback may change its port (RFC 8252). A client secret is kept only as a hash.
- **Client ID Metadata Document**: the `client_id` is an https URL with a path, fetched by `fetchClientDocument` (`src/server/mcp/oauth/clients.ts`). The host must be a name, not an IP address, and must not resolve to a private address. No redirects, 5 seconds, at most 16 KB (`MAX_DOCUMENT_BYTES`). The document must name itself by the URL it was fetched from. Cached in memory for an hour, and saved to the database only when someone presses Allow.
- Registered clients never allowed in are swept after a day.
- The metadata-document fetch resolves the name, checks the addresses, then fetches, which resolves the name again. A DNS answer that changes between the two is not caught.

## The consent page

Plain server-rendered HTML (`consentPage.ts`), since the tunnel doesn't carry the app's assets. It names the client and, for a metadata client, its host. Headers: `x-frame-options: DENY` and a content security policy of `default-src 'none'` with `frame-ancestors 'none'`. Before drawing, `readAuthorize` checks the client, that `redirect_uri` is registered (otherwise the error stays on the page), PKCE with `S256`, that `resource` is this endpoint, and the scopes. Allow with nothing ticked asks again without spending the code. Deny redirects with `access_denied`.

| Scope | The box says |
|---|---|
| `read` | Read recipes, ingredients, the shopping list and the meal plan |
| `write` | Add and change recipes, the shopping list and the meal plan |
| `delete` | Delete recipes, and remove lines from the shopping list and the meal plan |

The page shows all three boxes, and each scope the client asked for starts ticked. A request naming no scope asks for all three, so the delete box starts ticked unless the client named only other scopes. Only ticked boxes among the requested scopes are granted: ticking a box the client didn't ask for grants nothing.

**The pairing code** (`mcp_pairing`, one row; made in `src/db/models/mcp/repo.ts`): twelve characters of Crockford base32 in groups of four, `K7QF-M2XP-9RTD`, 60 bits, made the first time it is asked for. Read in any case, dashes optional, O as 0, I and L as 1, compared in constant time. Every Allow replaces it with a conditional update on the code just checked, so two Allows can't both spend it. Settings › Assistants shows it hidden, with **Show**, **Copy** and **Regenerate**, and reads it again when the page comes back into view. Regenerating doesn't disconnect anyone.

## Secrets

All stored as SHA-256 hashes, never as themselves. Lifetimes are in `src/server/mcp/oauth/tokens.ts`.

| Prefix | What | Lifetime | Kept |
|---|---|---|---|
| `gac_` | Authorization code | 2 minutes, once, for its own client, callback and PKCE verifier | Memory (`CodeStore`, at most 100 pending) |
| `gat_` | Access token | 1 hour | `oauth_token` |
| `grt_` | Refresh token | 30 days, replaced on each use | `oauth_token` |
| `gcs_` | Client secret, for a client that asks for one | No expiry | `oauth_client` |

A refresh issues a new refresh token with a fresh 30 days, so a client that refreshes at least once every 30 days stays connected. A refresh token left unused for 30 days expires: the refresh answers `invalid_grant`, and the client has to go through the consent page again with a new pairing code. Its grant row stays, and Settings › Assistants keeps listing it until **Disconnect**. Expired tokens are deleted the next time any tokens are issued.

A spent refresh token presented again within 30 seconds (`REFRESH_GRACE_SECONDS`) gets a fresh pair. After that it revokes the whole grant. A grant (`oauth_grant`) is one Allow. **Disconnect** in Settings › Assistants deletes it, and its tokens go with it. Each authenticated request notes the time on its grant, which Settings shows as last used.

None of these tables, nor `mcp_pairing`, is in a backup, and a restore leaves them as they are ([backup reference](backup.md#what-a-backup-leaves-out)).

## Limits

| Limit | Value | Constant |
|---|---|---|
| Wrong pairing codes | 10 a minute for everyone together, then the page waits out the minute | `PAIRING_ATTEMPTS_PER_MINUTE` |
| Registrations | 30 an hour | `REGISTRATIONS_PER_HOUR` |
| Token requests | 30 a minute per client | `TOKEN_REQUESTS_PER_MINUTE` |
| Unallowed clients swept | after 24 hours | `STALE_CLIENT_SECONDS` |

Counters, codes and fetched client documents live in memory (`src/server/mcp/oauth/memory.ts`) and reset on a restart.

## Tools

One MCP server per request, holding only the tools the token's scopes allow (`buildMcpServer`, `src/server/mcp/tools.ts`). A tool outside the scopes is absent, and a call to it gets the SDK's `Tool <name> not found`. Arguments are checked against each tool's zod schema by the SDK before Garnish's code runs. Every answer is JSON text (`ok`) or an error result with a sentence (`fail`). The instructions sent at `initialize` are `src/server/mcp/instructions.ts`. The MCP SDK is `@modelcontextprotocol/sdk`, pinned in `package.json`.

| Scope | Tools |
|---|---|
| `read` | `search_recipes`, `get_recipe`, `list_ingredients`, `list_units`, `list_tags`, `get_shopping_list`, `get_meal_plan` |
| `write` | `create_recipe`, `import_recipe`, `match_ingredients`, `style_recipe`, `update_recipe`, `add_to_shopping_list`, `add_plan_to_shopping_list`, `tick_shopping_item`, `add_to_meal_plan` |
| `delete` | `delete_recipe`, `remove_shopping_item`, `remove_from_meal_plan` |

A grant with all three scopes has these 19 tools. Each tool carries MCP's annotations (`readOnlyHint`, `destructiveHint`, `openWorldHint`, `idempotentHint`).

### The recipe a model writes

`src/server/mcp/recipeDocument.ts`. Not the editor's document: an ingredient is a line as a person types it, parsed by `parseIngredient` against the household's units and ingredients (name, plural, other names), and a step is its text with an optional title and summary. A step in the house style reads as its print: a bullet list with a warning in bold, and its other notes in the summary.

- A line may name its ingredient (`{ text, ingredient }`, the household's name for it), which wins over the reading. A name the household lacks is refused.
- A line may say which notes it points at (`noteIds`, ids from `get_recipe`; `[]` for none). Left out, it keeps those it had. A step's are read only, and stay while its text does. A note sent without its id is matched by its words or its title, so what points at it still does.
- An unmatched ingredient name of four words or fewer becomes a new ingredient, and a longer one leaves the line as text. The answer lists both. A word read as a unit the household lacks leads the note, so no word is lost.
- An edit sends ids from `get_recipe`. `update_recipe` changes only the fields sent, but `parts`, if sent, replaces every part. A row whose id and text are unchanged is kept whole (its ingredient, links and photo). A step sent without its id is matched by its text to the first step still unplaced that says the same. An ingredient line sent without its id is matched by its text, in its own part first, or by its ingredient when the part has one such line left on each side; so it keeps its links, its alternatives and what each action uses. A step in the house style that loses a linked line with no match is linked to the new lines its words name. A step in the house style keeps its form only while its text and summary are both exactly as read; otherwise it is saved in words. A step photo the new parts drop is deleted once no row names it.
- Steps with no links get `suggestLinks`'s.
- The result goes through `parseDocument`, the editor's validation.
- No tool sends `expectedUpdatedAt`: `update_recipe`, `match_ingredients` and the `facets` of `import_recipe` replace the recipe as it stands, and are not refused when the app saved it meanwhile. `update_recipe` reads the recipe just before writing, keeps the fields it wasn't sent, and replaces the rest.
- `create_recipe` and `update_recipe` save what they are sent unchecked. The background pass that may follow is read against it, and the first one keeps the recipe as written in `source_parts`.
- `equipment` and `keeping` are read only. No write takes them, and every write leaves them as they are.
- `facets`: each layer an array of its fixed values. A write changes only the layers it sends, and a layer sent as `[]` is cleared.

### Per tool

- **search_recipes**: `query` (part of the name), `tags` by name (any of them), `favourite`, one filter per facet layer (any of its values; all layers given must match), and `sort`: `name`, `updated`, `lastMade`, `rating` or `created`. An unknown tag name answers no recipes and a note. Each result is id, slug, name, tag names, total minutes, rating, favourite, facets and last made.
- **get_recipe**: each line as `{ id, text, ingredient }`, plus `options` (the other ingredients by name) when the line has alternatives the plan picks between; each step as `{ id, title, text, summary, uses, hasPhoto }`, `uses` being ingredient ids; `noteIds` on a line or a step that points at notes; and `equipment` and `keeping`, each a list of lines. `reading` is there only while an import is still being read whole.
- **create_recipe**: answers `{ recipe, createdIngredients, textOnly }`. With steps, it also answers `style`, and starts the background pass when every line has an ingredient. When some have none, it lists them as `unmatched` and `style` says to settle them first. A recipe with no steps has no `style`.
- **update_recipe**: answers `{ recipe, createdIngredients, textOnly }`. `style` is added when the write starts a refill: some step was in the house style, and the write left a step in words that wasn't there before, or a refill was already running. The refill is held to the recipe as edited. While a first pass is running it says so, and that pass carries on over the write.
- **import_recipe** (`url`, optional `facets`): gets the page through the server's importer as the import screen does, then saves it unattended (`src/server/import/fromUrl.ts`). The page's picture goes through the fenced image fetch. With a provider set up it answers `{ recipe, readBy, image?, reading }`: the recipe is in the page's own words, and `reading` says Garnish is reading the whole of it in the background (`readSaved`, [Import › Stages](import.md#stages)). With none it answers `{ recipe, createdIngredients, readBy, image?, unmatched?, style }`: an ingredient is made only for a line read plainly, and `unmatched: { id, text }[]` lists the lines with no ingredient. The same address twice answers `{ alreadyHere, note: "Not saved again." }`. A page with no recipe data is an error pointing at `create_recipe`. `facets` sent are kept over the model's reading of those layers. It and `style_recipe` carry `openWorldHint`. The page fetch has no private-address fence ([Import › Addresses the server fetches](import.md#addresses-the-server-fetches)).
- **match_ingredients**: refused while an import is still being read whole. Ties lines to household ingredients by line id and ingredient name (name, plural or another name). The line's words stay. A name the household lacks is refused unless `newIngredient`, which makes it. Written through the update path, so other rows keep their ids, links and photos. Answers the recipe, `createdIngredients` and the lines still `unmatched`. Settling the last unmatched line of a recipe not yet restyled starts its restyle in the background, and `style` says so. A write made while a pass is running has it run again over the lines as they then are.
- **style_recipe**: starts `styleSaved` (`src/server/ai/houseStyle.ts`) in the background and answers at once. A second call while one runs says it is running. The form is saved as an accepted restyle (`source_parts` kept, steps linked by their actions) only when nothing serious is found in it and the recipe's method hasn't changed since it started; if it has, the pass runs again ([In the background](recipes.md#in-the-background)). A flagged form, or any other reason the background pass left the recipe alone, is recorded in Diagnostics. A recipe with no steps, or no provider set up, is refused at once; no Restyle model selected fails in the background and is recorded. A restyle may take up to `RESTYLE_BUDGET_MS` (6 minutes).
- **add_to_shopping_list**: a recipe (id or slug) with `servings` and `choose`, plain `lines`, or both. `choose` is ingredient names, each matched ignoring case to a line's option or its own ingredient. A name matching no line is refused, naming it. A recipe with no servings recorded is added as written, and the answer's `note` says so when `servings` was sent. Answers `{ added, note? }`.
- **add_plan_to_shopping_list** (`week`: any date in it, this week by default; `again`, default false): puts a planned week on the list as the app's button does (`addWeekToShopping`, `src/server/plan/shopping.ts`). Each recipe entry at its servings with its chosen options and sub-recipes, merged; text entries add nothing; an entry already added is skipped unless `again`. Answers `{ added, meals, skipped, note? }`.
- **add_to_meal_plan**: a recipe entry with no `servings` gets the recipe's own (`withDefaultServings`, `src/server/plan/servings.ts`). Answers the entry with its `servings`.
- **delete_recipe**: takes a backup first (below), then deletes the recipe and its photo files, its steps' and its cook log's, once no other row names them. Answers `{ deleted, backup }`. `backup` is the name of the file written, or, when no backup was written because the last was under ten minutes ago, the fixed text `covered by the backup taken in the last ten minutes`. A recipe removed while the backup was being taken answers `The recipe disappeared while making the backup.`

### The backup before a delete

`backupBeforeDelete` (`src/server/mcp/safety.ts`) writes the whole household to `DATA_DIR/backups/garnish-before-mcp-YYYYMMDD-HHmmss.zip`, at most once every ten minutes (`SAFETY_BACKUP_EVERY_MS`). The time of the last one is kept in memory, so the first delete after a restart always takes one. The newest ten are kept (`AUTOMATIC_BACKUPS`). The backup holds the household as it was when it was taken, so a recipe created or changed since is in it as it was then, or not at all ([what that means for a restore](../understanding/backup.md#is-a-recipe-an-assistant-deletes-covered-by-a-backup)). `remove_shopping_item` and `remove_from_meal_plan` take no backup.

[Connect an assistant](../guides/connect-an-assistant.md) sets the tunnel up and connects a client. [The MCP connector](../understanding/mcp.md) follows one connection and one import through.
