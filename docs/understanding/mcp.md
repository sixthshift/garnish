# The MCP connector

You're out, and on your phone you ask an assistant such as Claude: *"Add this recipe: https://example.com/char-siu"*. The request that reaches Garnish doesn't come from your phone. It comes from the assistant maker's servers, which is why the MCP connector is the one part of Garnish that has to be reachable from the internet. Garnish has no accounts, so what lets an assistant in is a pairing code that only someone at home, able to open Settings › Assistants, can read.

MCP (the Model Context Protocol) is the standard way for an assistant to call another program's functions, which it calls tools. Garnish offers its recipes, shopping list and meal plan as tools at `/api/mcp`. Any assistant that speaks MCP and can sign in with OAuth connects the same way. This page follows one that runs on its maker's servers.

Garnish runs at home, and a tunnel gives it the public address `https://garnish.example`. When you connected the assistant, you unticked the delete box on Garnish's consent page, so it may read and write but not delete.

## Who talks to whom?

```
 You, on the phone ──chat──▶ the assistant (on its maker's servers)
                                   │ HTTPS, internet
                                   ▼
                             the tunnel ── forwards the connector's paths ──▶ Garnish at home
                                   ▲                                         /api/mcp        the tools
 Your browser, once, for the ──────┘                                         /api/oauth/*    the sign-in
 consent page                                                                /.well-known/*  the signposts

 You, at home ── home network only ──▶ the app itself, Settings › Assistants, the pairing code
```

The tunnel is the household's, not Garnish's. Garnish answers whatever reaches it, and it can't tell whether a request came through the tunnel. The drawing holds only if the tunnel forwards the connector's paths and nothing else. A tunnel that forwards everything works exactly the same for the assistant, while putting Settings, the pairing code and the whole-household download at `/api/backup.zip` on the internet with no sign-in. [Connect an assistant](../guides/connect-an-assistant.md#set-up-the-tunnel) has the paths to forward and a check to run from outside.

The consent page is a plain page the server writes, not a page of the app, because a correctly set-up tunnel doesn't carry the app's scripts and styles.

OAuth, the sign-in standard MCP uses, names three parties. The client is the assistant, a program rather than a person. The authorization server hands out tokens, which are long random strings the client sends to prove it was let in. Garnish runs its own authorization server, with no outside identity provider. The resource is `/api/mcp` and its tools. Nobody records who pressed **Allow**. A grant records that a client was let in, not who let it in.

## How does the assistant find its way in?

You give the assistant only `https://garnish.example/api/mcp`. Each answer points to the next address:

```
 the assistant                                    Garnish                            Your browser
 POST /api/mcp, no token ───────────────────────▶ 401: "see /.well-known/oauth-protected-resource/api/mcp"
 GET that ──────────────────────────────────────▶ "the sign-in is at https://garnish.example"
 GET /.well-known/oauth-authorization-server ───▶ "authorise here, tokens here, …"
 opens your browser ───────────────────────────────────────────────────────────────▶ the consent page:
                                                                                     boxes, pairing code, Allow
                                                  302 back to the assistant with a one-time code ◀──
 POST /api/oauth/token (code + PKCE verifier) ──▶ an access token and a refresh token
 POST /api/mcp with the access token ───────────▶ the tools
```

Some clients first register by posting their name and callback address. Others skip that step by using an https address as their client id, and Garnish fetches that address to learn the client's name and callbacks.

### Where does `https://garnish.example` come from?

From the request. Garnish builds every address in those answers from the address the request arrived at, and says https when the tunnel reports that the visitor used https. A request through the tunnel is answered with the tunnel's address. A desktop client at home, such as Claude Code, pointed at `http://192.168.1.10:9980/api/mcp`, is answered with that address.

If the tunnel doesn't report https, the household sets `GARNISH_PUBLIC_URL`, and then Garnish answers every request with that one address. A client at home then has to use the public address too. Given the home address, it is told the resource is `https://garnish.example/api/mcp`, which doesn't match the address it was given, so its sign-in fails with `invalid_target` or the client's own mismatch error.

Each token is bound to the address it was issued at. The token the assistant holds for `https://garnish.example/api/mcp` is refused at the home address, and the reverse. Someone who sends a request claiming a different address changes only the answer to their own request, so they can't redirect anyone else.

## Why is a pairing code enough?

Without accounts, "are you the household?" becomes "can you read Settings › Assistants?". With the tunnel forwarding only the connector's paths, only someone on the home network can. The code is twelve characters such as `K7QF-M2XP-9RTD`, which is 60 random bits. Garnish makes it the first time anything asks for it, so there is nothing to set up. It reads forgivingly: any case, dashes optional, and O, I and L taken as 0, 1 and 1.

Every **Allow** replaces it. Once you've typed the code to connect the assistant, that code is spent, and the next connection needs the one Settings shows now. **Regenerate** in Settings replaces it too. Neither disconnects anyone. If two consent pages are allowed with the same code at the same moment, exactly one succeeds, and the other is told the code was just used.

Guessing is slow. After ten wrong codes in a minute, the consent page stops checking until the minute is out. The limit is shared by everyone, because behind a tunnel every visitor looks the same, so a stranger typing wrong codes makes you wait too. The pause ends once a minute has passed since the oldest of the last ten wrong codes, so a stranger who keeps typing them can keep the page paused for as long as they keep going. If it stays paused, switch the tunnel off for a while and look at who can reach it. The comparison takes the same time whatever was typed, so the code can't be worked out a character at a time from how fast the page answers.

The page has one box per permission, which OAuth calls a scope: read, write and delete. Every box the client asked for starts ticked, and a client that names no scope is asking for all three. That is why you had to untick delete. Only ticked boxes the client asked for are granted, so this assistant's grant holds read and write.

A box you leave unticked takes its tools away entirely. For every request, Garnish builds the list of tools from that connection's scopes, so this assistant never sees `delete_recipe`, and a call to it fails with `Tool delete_recipe not found`. Nothing about a connection is kept in memory between requests, so restarting Garnish doesn't disconnect anyone.

## What keeps a stolen code or token useless?

The one-time code passes through your browser on its way back to the assistant, where it could leak into a log or the browser's history. PKCE (Proof Key for Code Exchange) protects that moment. Before opening the consent page, the assistant invented a random secret and sent only a scrambled form of it. To trade the code for tokens, it must show the secret itself. Someone who copied the code from the redirect doesn't have the secret, and the code expires within two minutes and works once.

Trading the code creates a grant, Garnish's record that this client was let in with these scopes, and two tokens under it. The access token goes with every request and expires after an hour. The refresh token gets a new pair without asking you again. It lasts 30 days and is replaced every time it's used, so a connection in regular use stays connected. One left unused for about 30 days lapses: the refresh token expires, the client is refused, and reconnecting needs a fresh pairing code, read at home. The lapsed grant stays listed in Settings › Assistants until someone presses **Disconnect**. Garnish stores only a fingerprint of each token, never the token itself, so a copy of the database holds no usable token.

If a refresh token that was already replaced turns up again, Garnish allows it for 30 seconds, as a client retrying after a dropped connection. After that it treats the token as stolen, because only a copy could still be presenting it. It deletes the whole grant, so the thief and the real client are both disconnected and you connect again. **Disconnect** in Settings › Assistants deletes the grant the same way. So does a client that revokes its own token, as a client may when you remove the connector from it.

## What happens when you ask for the char siu?

1. When it connected, the assistant received Garnish's instructions. They tell it to look for a recipe the household already has, and to bring a page in with `import_recipe` rather than retyping it.
2. It calls `import_recipe` with the address.
3. Garnish imports the page as the import screen does. It reads the page's recipe data and matches each line to one of the household's ingredients. Garnish's own model, if one is chosen, says what kind of dish it is and puts right the ingredient lines that were misread. With nobody there to review it, it never makes a unit, and makes an ingredient only where the model named one in the line's own words or the line reads plainly. Any other line is kept as its own text. [Importing a recipe](import.md#an-assistant-through-the-mcp-connector) explains the reading.
4. The answer goes back to the assistant, which tells you what happened.

The answer ends one of four ways:

- Imported: the recipe as saved, in the page's own words, and that Garnish is now reading the whole of it.
- Imported with no model set up: the recipe as the rules read it, the ingredients the import created, and the lines that name no ingredient Garnish could tell, listed as unmatched. The assistant then calls `match_ingredients` to say which household ingredient each is, or to make one.
- Already here: the same address a second time saves nothing and names the recipe that's there.
- No recipe on the page: an error telling the assistant to write the recipe with `create_recipe` and record the page as its source.

The reading is the same one the import screen does: one question over the whole recipe, Garnish's sums, and a fresh question that checks the result against the page ([Importing a recipe](import.md#an-assistant-through-the-mcp-connector)). It takes a minute or two, longer than an assistant's call can wait, so it runs in the background and is saved over the first version. Until then the recipe looks rough, `get_recipe` says it is still being read, and `match_ingredients` is refused. If someone changes the ingredients or the method in the meantime, the change stays. A new tag, rating or photo doesn't get in its way.

A recipe the assistant writes itself with `create_recipe` is read line by line as it is saved. The assistant writes plain steps, Garnish puts them in the house style in the background once every line has an ingredient, and the assistant's own words are the version **Restore original steps** goes back to. With no model set up, a recipe stays as it was imported or written, and the answer says so.

When Garnish refuses something, it says why in a sentence the assistant can act on, such as `No recipe has the id or slug "x". Use search_recipes to find it.`

## Why does an assistant write lines, not ids?

Each ingredient line in a Garnish recipe points at one of the household's ingredients and units. If an assistant had to choose those itself, it would invent near-duplicate ingredients, "scallions" beside your "spring onion". So an assistant writes each one as a line of text, as a person types it, `"2 cloves garlic, crushed"`, and Garnish reads it with the same ingredient reader the editor uses, against the household's own units and ingredients ([How Garnish reads an ingredient line](ingredients.md)). When that reading would pick the wrong ingredient, the assistant can name the ingredient, but only one the household already has.

To change a recipe, the assistant reads it first and sends back what it changed. Only the fields it sends change. If it sends the parts, its list replaces every part: any ingredient line or step it sends back unchanged keeps the ingredient it points at, its step links and its photo, and anything new or changed is read afresh. A step sent back without its id is recognised by its words, and so is an ingredient line, or by its ingredient when the part has only one line of it. What it sends goes through the same checks as the editor's save, so an assistant can't save anything the editor couldn't.

An assistant's changes are adjustments made along the way, in the course of a conversation, so the latest one stands. Its save isn't refused when someone saved the same recipe in the app meanwhile, as the editor's would be. Most of its changes touch only what they name: settling a line's ingredient, or a field such as the title. Sending back the parts is the exception, because its list replaces every part. So if you fix a step in the app while the assistant is rewriting the ingredients, and it then sends the parts back, your fix is lost.

### What happens when an assistant changes a step?

You ask the assistant to make the char siu's oven step say to baste twice. The recipe is in the house style, so the assistant reads that step as a list, one action a line, and sends back a changed sentence.

Garnish saves the assistant's sentence at once, and that step loses its lines and is in words. The other steps came back exactly as they were read, so they keep theirs. Garnish then puts the whole recipe in the house style again in the background. The result is read against the recipe with the basting in it, not to the page it was imported from, which never mentioned basting. A minute or two later the step is back in lines. If the result would lose anything, or there is no model, the step stays in the assistant's words. **Restore original steps** still goes back to the imported page, without the basting.

This happens only when the change leaves a step in words that wasn't before. Renaming the recipe, or changing a recipe that was never in the house style, starts nothing. A change to the ingredients or the method made while Garnish is working isn't lost: it works through the recipe once more as it then stands. If you restore or restyle the recipe yourself in those minutes, that stands. A pass that fails isn't tried again.

An assistant can read a recipe's equipment and keeping lines but can't change them. They are edited in Garnish. Ask how long the char siu keeps and it can answer, even after the house style has moved that out of the steps.

## What is the assistant told?

An assistant knows Garnish only through two texts: the instructions it gets when it connects, and each tool's description. The instructions say how a recipe is built from parts, that an ingredient is one typed line, to use the household's own ingredient names, to write a method as plain steps and leave the house style to Garnish, to send a step it isn't changing back exactly as it read it, never to guess an id, to set a recipe's weeknight or weekend label only when asked, and to confirm with you before deleting. Each tool also says whether it only reads, can destroy something, or reaches outside Garnish, which an assistant may use to decide when to ask you first.

These are instructions, not locks. An assistant can still ignore them, and what stops a mistake is what Garnish itself checks: the scopes, the ingredient reader and the editor's validation.

## Can an assistant delete what it shouldn't?

Three things stand in the way. Delete is a separate box on the consent page, though it starts ticked if the client asks for it. The instructions tell the assistant to confirm with you first. And before a recipe is deleted, Garnish saves a backup of the whole household to `backups/` in the data folder, but at most one every ten minutes. A recipe added or edited after that backup and deleted within the ten minutes is in it only as it was before the change, or not at all ([Backup, restore and export](backup.md#is-a-recipe-an-assistant-deletes-covered-by-a-backup) explains the gap and what restoring one costs). Removing a shopping line or a plan entry takes no backup.

What an assistant writes is saved before anything checks it against a source. If it left something out of a recipe it typed up from a page, Garnish has nothing to compare with. The house style's version is read only against what the assistant wrote. A change made with `update_recipe` also keeps no copy of the recipe as it was before the change, so there is no undo for it.

## What could someone on the internet try?

This assumes the tunnel forwards only the connector's paths.

| Someone tries… | What stops it |
|---|---|
| Calling `/api/mcp` with no token | 401. Without a token there are no tools. |
| Registering a client and connecting | They need the pairing code, which only shows in Settings, on the home network. |
| Guessing the pairing code | 60 bits, ten tries a minute for everyone together, compared in constant time. |
| Reusing a code they saw someone type | Every **Allow** replaces it. |
| Stealing the one-time code from the redirect | PKCE. The code also expires in two minutes and works once. |
| Sending the browser to their own site with the code | Only registered callback addresses. An unknown one gets an error on Garnish's page and is never redirected to. |
| Framing the consent page to trick a click | The page refuses to be shown inside another site's page. |
| Injecting script into the consent page | Everything shown is escaped, and the page allows no scripts. |
| Stealing a refresh token | Rotation: the old token used again after 30 seconds revokes the grant. |
| Reading tokens from a copy of the database | Only fingerprints are stored. |
| Using a token at another address | Tokens are bound to the address they were issued for. |
| Using a client-id address to make Garnish fetch a home address | https only, no IP addresses, the name checked against private ranges, no redirects, 5 seconds, 16 KB. |
| Flooding registrations or token requests | Rate limits, and clients nobody allowed in are swept after a day. |

Nothing in Garnish stops a request to the app itself, to Settings or to `/api/backup.zip`. Keeping those off the internet is the tunnel's job, and the household has to check it.

These limits are known:

- A connected assistant with write can make Garnish fetch an address on your home network, such as your router's admin page, by asking it to import that address. [Can an import reach the household's own network?](import.md#can-an-import-reach-the-households-own-network) explains what comes back.
- The client-id check looks the name up, then the fetch looks it up again. A hostile name server could answer differently the second time. Exploiting it needs an attacker's domain and someone at home opening the consent page for it, and Garnish reads at most 16 KB from the answer.
- The rate limits are kept in memory, so a restart resets them.

Exact routes, lifetimes and every tool are in the [MCP reference](../reference/mcp.md). Design · [Architecture](../design/architecture.md#following-an-assistants-import) · [Checks for contributors](../development/checks.md#mcp)
