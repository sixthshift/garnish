# How the MCP connector works

A walkthrough of garnish's MCP connector for someone who has to read, run or change it: what happens when Claude on a phone asks garnish for a recipe, step by step and request by request. [reference › MCP](../reference/mcp.md) is the reference and [decisions.md](../decisions.md) row 181 (with rows 222, 235, 238, 249 and 251) records why it was built this way. This page explains how it works. To try it by hand or add a tool, see [development.md › The MCP connector](../development.md#the-mcp-connector); its tests are listed in [testing.md](../testing.md#the-mcp-connector).

Each section describes the idea in plain words first and then points to the code. The HTTP traffic shown below was captured from a real run of the connect test (`test/server/mcp/connect.test.ts`), with long bodies cut short.

---

## 1. The idea in one paragraph

garnish runs on the home network and has no logins. An AI assistant such as Claude on claude.ai, Claude Code or ChatGPT should still be able to say "add this recipe" or "put the lasagne on Thursday" and have it happen. MCP (the Model Context Protocol) is the standard way for an assistant to call another program's functions, which MCP calls **tools**. garnish therefore offers its recipes, shopping list and meal plan as tools at one address, `/api/mcp`. That address has to be reachable from the internet, because claude.ai calls it from Anthropic's servers and not from your phone. So it sits behind **OAuth**, the standard "let this app in?" handshake. Because garnish has no user accounts, the person proves they belong to the household by typing a **pairing code** that only someone on the home network can read in Settings › MCP.

Everything below is detail on that paragraph.

---

## 2. Who is involved

```
 ┌──────────────┐  chat   ┌───────────────────────┐   HTTPS (internet)   ┌──────────┐  LAN  ┌──────────────────────────┐
 │  You, on the │────────▶│ The assistant          │─────────────────────▶│  Tunnel  │──────▶│ garnish                   │
 │  phone/web   │         │ (claude.ai runs on     │  only 4 paths are    │ (Cloud-  │       │  /api/mcp      the tools  │
 └──────────────┘         │  Anthropic's servers)  │  forwarded           │  flare,  │       │  /api/oauth/*  the door   │
        │                 └───────────────────────┘                       │ Tailscale)│      │  /.well-known/ the signs  │
        │  your browser opens garnish's consent page once, through the tunnel             │  └──────────────────────────┘
        └──────────────────────────────────────────────────────────────────▶└──────────┘
                                                                                                  ▲
 ┌──────────────┐                    LAN only: the app itself, Settings › MCP, the pairing code   │
 │ You, at home │──────────────────────────────────────────────────────────────────────────────────┘
 └──────────────┘
```

| Who | In plain words | In the code |
|---|---|---|
| **The client** | The assistant app that wants to call garnish. OAuth calls it the client. It is a program, not a person. | Registered in `oauth_client` |
| **The resource server** | The thing being protected: the MCP endpoint and its tools. | `/api/mcp`, `src/server/api/mcp.ts`, `src/server/mcp/tools.ts` |
| **The authorization server** | The door: it decides who gets a key and hands keys out. garnish has its own, about 400 lines, with no outside identity provider. | `src/server/mcp/oauth/server.ts` |
| **The person** | The household member who presses Allow on the consent page and types the pairing code. | Not stored anywhere. A grant records that a client was let in, not who let it in. |
| **The tunnel** | Something you run (Cloudflare Tunnel, Tailscale Funnel) that gives garnish a public https address and forwards only the connector's paths. | Not in the code. The README lists the paths to forward. |

The tunnel forwards these paths and nothing else:

```
/.well-known/oauth-protected-resource*
/.well-known/oauth-authorization-server
/api/oauth/*
/api/mcp
```

The app's pages, its server functions and Settings stay on the LAN. That is why the consent page is plain server-rendered HTML rather than a page of the app: the app's JavaScript and CSS are not reachable through the tunnel.

---

## 3. MCP itself, in five minutes

MCP is **JSON-RPC over HTTP POST**. Every message is a small JSON object with a `method`, and the answer carries the same `id`. A session has three kinds of message that matter here:

1. **`initialize`**: the client says hello and garnish answers with its name, its capabilities and its **instructions**, a block of prose telling the model how garnish thinks (`src/server/mcp/instructions.ts`).
2. **`tools/list`**: garnish lists its tools. Each has a name, a description written for a model, and a JSON Schema for its arguments (made from zod).
3. **`tools/call`**: the model calls one tool with arguments, and garnish answers with text. Here that text is always JSON, so the model can read it.

This is the real `initialize`, once the client holds a key:

```http
POST /api/mcp
authorization: Bearer gat_l-HFzrLt…
accept: application/json, text/event-stream
content-type: application/json

{"jsonrpc":"2.0","id":0,"method":"initialize",
 "params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"test","version":"1.0.0"}}}
```
```http
200  content-type: application/json

{"jsonrpc":"2.0","id":0,"result":{
  "protocolVersion":"2025-11-25",
  "capabilities":{"tools":{"listChanged":true}},
  "serverInfo":{"name":"garnish","version":"1.11.3"},
  "instructions":"You are connected to garnish, one household's recipe manager (metric, Australian English).\n\n## How a recipe is built\n…"}}
```

A tool call:

```http
POST /api/mcp
authorization: Bearer gat_l-HFzrLt…

{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"search_recipes","arguments":{"query":"cucumber"}}}
```
```http
200
{"jsonrpc":"2.0","id":2,"result":{"content":[{"type":"text","text":"{\n  \"recipes\": [\n    {\n      \"id\": \"0ca25b9d-…\",\n      \"slug\": \"smashed-cucumber\",\n      \"name\": \"Smashed cucumber\", …"}]}}
```

### garnish's MCP is stateless

MCP allows a server to keep a session open and stream messages back, using Server-Sent Events, which is why the client's `accept` header names `text/event-stream`. garnish does neither. **Every request builds a fresh MCP server, answers in plain JSON, and throws the server away** (`handleMcp` in `src/server/api/mcp.ts`):

```ts
const caller = oauth.authenticate(request);            // whose key is this?
if (!caller) return oauth.challenge(request, …);       // none → 401, which starts OAuth
if (request.method !== "POST") return 405;             // no stream to hold open
const server = buildMcpServer(caller);                 // only the tools this key allows
const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
await server.connect(transport);
return transport.handleRequest(request, …);            // then server.close()
```

`sessionIdGenerator: undefined` turns sessions off and `enableJsonResponse: true` turns streaming off. Statelessness has three advantages here:

- Nothing in memory grows with the number of connected assistants, and no session map needs cleaning up.
- A restart drops nothing a client depends on. The database is the only state.
- **Permissions are decided per request.** `buildMcpServer` registers only the tools the key's scopes allow. A key with only `read` never sees `create_recipe` in `tools/list`, and if it calls it anyway the SDK answers with an error result, `MCP error -32602: Tool create_recipe not found`. No separate "forbidden" check is needed, because the tool is simply absent.

When the client probes with `GET /api/mcp` to open a stream, it gets `405`, which tells a client that the server is stateless. The SDK client handles this.

The MCP plumbing (JSON-RPC parsing, schemas, protocol versions) is the official `@modelcontextprotocol/sdk`, pinned at 1.32.2. garnish uses its web-standard transport because garnish's server speaks `Request`/`Response`. The SDK's ready-made OAuth handlers are Express-only, and Express is ruled out (CLAUDE.md), which is why garnish wrote its own door.

---

## 4. Connecting: the OAuth handshake, step by step

This part is the hardest to follow, so here it is in order, as the client meets it. The client is never told in advance where anything is. Each answer points to the next address. That discovery chain is what lets you paste only `https://…/api/mcp` into claude.ai and have everything else follow.

```
 Client (claude.ai)                  garnish                               Your browser
 ──────────────────                  ───────                               ────────────
 ① POST /api/mcp (no key) ─────────▶ 401 + "look at /.well-known/oauth-protected-resource/api/mcp"
 ② GET that ───────────────────────▶ "my door is https://garnish.example"
 ③ GET /.well-known/oauth-authorization-server ─▶ "register here, authorise here, tokens here…"
 ④ POST /api/oauth/register ───────▶ 201 {client_id}        (or skip: client_id is a URL, see ④b)
 ⑤ opens a browser tab ─────────────────────────────────────────────────▶ GET /api/oauth/authorize?…
                                                                         consent page: tick boxes,
                                                                         type pairing code, Allow
                                     ◀──────────────────────────────────  POST /api/oauth/authorize
                                     302 → client's callback?code=gac_…
 ◀───────────────────────────────────────────────────── browser lands back at the client with the code
 ⑥ POST /api/oauth/token (code + PKCE verifier) ─▶ {access_token, refresh_token}
 ⑦ POST /api/mcp, authorization: Bearer gat_… ──▶ tools
    … an hour later …
 ⑧ POST /api/oauth/token (refresh_token) ────────▶ a fresh pair
```

### ① The knock: 401

```http
POST /api/mcp           (no authorization header)
```
```http
401
www-authenticate: Bearer resource_metadata="https://garnish.example/.well-known/oauth-protected-resource/api/mcp", scope="read write delete"

{"error":"unauthorized","error_description":"garnish needs an access token. Connect it from your MCP client."}
```

The `www-authenticate` header is the sign on the door: *read this document to find out how to get in*. (RFC 9728. `challenge()` in `oauth/server.ts`.)

### ② and ③ The two signposts

**Protected-resource metadata** answers "who guards this endpoint?":

```json
{"resource":"https://garnish.example/api/mcp",
 "authorization_servers":["https://garnish.example"],
 "scopes_supported":["read","write","delete"], "bearer_methods_supported":["header"], "resource_name":"garnish"}
```

**Authorization-server metadata** (RFC 8414) is the door's map:

```json
{"issuer":"https://garnish.example",
 "authorization_endpoint":"https://garnish.example/api/oauth/authorize",
 "token_endpoint":"https://garnish.example/api/oauth/token",
 "registration_endpoint":"https://garnish.example/api/oauth/register",
 "revocation_endpoint":"https://garnish.example/api/oauth/revoke",
 "response_types_supported":["code"], "grant_types_supported":["authorization_code","refresh_token"],
 "code_challenge_methods_supported":["S256"],
 "client_id_metadata_document_supported":true, …}
```

These are the only server routes outside `/api/*`. The RFCs fix their location under `/.well-known/`.

**Where does `https://garnish.example` come from?** Nothing is configured. Every address is built from **the request that arrived** (`requestOrigin` in `src/server/mcp/config.ts`): the `Host` header (or `X-Forwarded-Host`), and `https` when the tunnel says so in `X-Forwarded-Proto`. So:

- A request through the tunnel gets answers naming the tunnel's public address.
- A request on the LAN (Claude Code at home pointed at `http://192.168.1.10:9988/api/mcp`) gets answers naming the LAN address.
- `GARNISH_PUBLIC_URL`, optional, overrides this, for a tunnel that doesn't send `X-Forwarded-Proto`. A malformed value is ignored and Settings › MCP says why.

A forged `Host` header only changes the answer to the request that forged it, so it can't redirect anyone else. A key is also bound to the address it was issued at (see ⑦).

### ④ The client introduces itself

There are two ways in.

**④a Dynamic registration (RFC 7591).** Claude Code and most clients do this. They post their name and callback address, and garnish makes them an id:

```http
POST /api/oauth/register
{"client_name":"Test assistant","redirect_uris":["http://127.0.0.1:33418/callback"],"token_endpoint_auth_method":"none", …}
```
```http
201
{"client_id":"41e46713-01c5-4186-a2b6-86509732bb48","client_name":"Test assistant","redirect_uris":["http://127.0.0.1:33418/callback"], …}
```

A callback must be `https`, or `http` on localhost (Claude Code listens on a local port to catch the answer). A client that asks for `token_endpoint_auth_method` other than `none` also gets a `client_secret`, which garnish keeps only as a hash.

**④b Client ID Metadata Document (CIMD).** claude.ai does this. There is no registration step: its `client_id` *is* an https URL, and garnish fetches that URL to learn the client's name and callbacks (`clients.ts`). Because that URL comes from whoever opened the consent page, and garnish sits on your LAN, the fetch is locked down so it can't be aimed at your router or other machines. It requires https, a hostname rather than an IP, and a name that doesn't resolve to a private address, and it follows no redirects, waits at most 5 seconds and reads at most 16 KB. The document must name itself by the same URL it was fetched from. It is cached for an hour, and the client is saved to the database only once someone actually presses Allow.

Registered clients nobody ever allowed in are swept after a day.

### ⑤ The consent page and the pairing code

This is the only part a person sees. The client opens your browser at a URL like:

```
/api/oauth/authorize?response_type=code
  &client_id=41e46713-…
  &redirect_uri=http://127.0.0.1:33418/callback
  &code_challenge=yO1YYfW_M88mbOrofvmvLKHLawXycmBtBR0x4TixSkw&code_challenge_method=S256
  &scope=read+write+delete
  &resource=https://garnish.example/api/mcp
  &state=…
```

Before drawing anything, garnish checks that it knows the client, that the `redirect_uri` is one the client registered, that PKCE is present, and that the `resource` is garnish's own endpoint (`readAuthorize`). If the client or address is wrong, the error stays on garnish's page, because sending the browser to an unregistered address is how phishing works. Any other error is sent back to the client.

The page says *"Test assistant wants to use garnish"*, shows the host for a metadata client (since a name is whatever the client claims, but the host is not), and has one checkbox per scope:

| Scope | What the box says |
|---|---|
| `read` | Read recipes, foods, the shopping list and the meal plan |
| `write` | Add and change recipes, the shopping list and the meal plan |
| `delete` | Delete recipes, and remove lines from the shopping list and the meal plan |

Below the boxes are a field for the **pairing code** and the Allow and Deny buttons.

**The pairing code is what stands in for logging in.** garnish has no accounts, so "are you the household?" becomes "can you read Settings › MCP?", and only someone on the LAN can.

- It is 12 characters of Crockford base32, `K7QF-M2XP-9RTD`, which is 60 random bits. Crockford's alphabet drops I, L, O and U, and typing is forgiving: any case, dashes optional, O read as 0, I and L read as 1.
- garnish makes it the first time anything asks for it (`mcp_pairing`, one row), so there's nothing to set up.
- **Every Allow replaces it**, so a code that has been typed once is never good again. Regenerate in Settings replaces it too. Neither disconnects anyone already connected.
- Two Allows racing on the same code: the replacement is a conditional update ("change it *only if* it is still the code I just checked"), so exactly one wins and the other is told the code was just used.
- Ten wrong codes in a minute and the page stops checking until the minute is out. This limit is shared by everyone, because behind a tunnel every visitor looks the same, and it lasts only a minute so nobody can lock the household out. Guessing 60 bits at ten a minute isn't a real threat.
- It's compared in constant time, so its characters can't be guessed one at a time from response timings.

On Allow with a right code, garnish makes a one-time **authorization code** (`gac_…`, two minutes, kept in memory) and sends the browser back to the client:

```
302 → http://127.0.0.1:33418/callback?code=gac_eE3QKPbnk9…&iss=https://garnish.example&state=…
```

The `iss` names who issued the code (RFC 9207), so a client talking to several servers can't be tricked into sending one server's code to another. Only the scopes that were ticked are granted. If you untick `delete`, the client never gets the delete tools.

### ⑥ Trading the code for keys, and what PKCE is

The client posts the code itself, not through the browser:

```http
POST /api/oauth/token
content-type: application/x-www-form-urlencoded

grant_type=authorization_code&code=gac_eE3Q…&code_verifier=v0ZeYDXuiZsI25ZV72I9RR-7rdFXsM7By8wdzdAHyam
&redirect_uri=http://127.0.0.1:33418/callback&resource=https://garnish.example/api/mcp&client_id=41e46713-…
```
```http
200
{"access_token":"gat_l-HFzrLt…","token_type":"Bearer","expires_in":3600,"refresh_token":"grt_GFcZeeBh…","scope":"read write"}
```

**PKCE** ("pixie", RFC 7636) protects the moment the code travels through the browser, where it could leak through a log, history or another app. Before step ⑤ the client invented a random secret, the *verifier*, and sent only its SHA-256, the *challenge*. Now it must show the verifier itself. garnish hashes the verifier and checks that it matches the challenge from ⑤. Someone who stole the code from the redirect doesn't have the verifier, so the code is useless to them. garnish accepts only `S256` (the hashed kind).

The code must also come back from the same client, with the same `redirect_uri`, within two minutes, once.

Exchanging the code creates a **grant**, the database's record of "this client was let in with these scopes", and issues two keys under it. The **access token** (`gat_…`) is sent with every MCP request and lasts an hour. The **refresh token** (`grt_…`) is used only to get a new pair without asking the person again; it lasts thirty days and is replaced every time it is used. With the authorization code (`gac_…`) and a confidential client's secret (`gcs_…`), that makes four kinds of secret, and the exact lifetimes and limits are listed in [reference › MCP](../reference/mcp.md).

The prefixes exist so a leaked string can be recognised for what it is. **None of these is stored as itself**: the database keeps only SHA-256 hashes. A copy of `garnish.db` therefore contains no usable keys.

### ⑦ Using the key

Every MCP request carries `authorization: Bearer gat_…`. `authenticate()` hashes it, looks the hash up, and checks three things: it's an access token, it hasn't expired, and **it was issued for this exact address** (RFC 8707, "resource indicators"). A key issued through the tunnel's address does not work at the LAN address. If all three pass, it notes the time on the grant (Settings shows "last used") and returns the **caller**: the grant id, the client, and the scopes.

### ⑧ Staying connected: refresh and theft detection

After an hour the access token expires, the client gets a 401, and it quietly posts its refresh token for a new pair. **Each refresh token works once.** The old one is marked spent and a new one comes back. So a connection that keeps being used never lapses, and one left alone for 30 days does.

If a refresh token that was **already spent** shows up again:

- within 30 seconds, it's taken as the client retrying after a network blip, and the client gets a fresh pair;
- after that, it's taken as **stolen**, because only a copy could be presenting a token the real client already replaced. The whole grant is deleted, the real client is disconnected too, and the person has to connect again. Losing the connection is better than keeping a thief connected.

### Hanging up

- **Disconnect** in Settings › MCP deletes the grant, and its tokens go with it (database cascade). The client's next call gets a 401 and it has to start again from ⑤ with the code now showing in Settings (the one used last time was spent by that Allow).
- A client can hang up itself via `POST /api/oauth/revoke` (RFC 7009), which does the same.

---

## 5. One tool call, end to end

You say to Claude: *"Add this recipe: https://example.com/char-siu"*. Here's what garnish does.

1. **Claude reads the instructions it got at `initialize`.** They tell it: first `search_recipes` in case the household already has one, and for a page use `import_recipe`, not retyping.
2. `POST /api/mcp` → `handleMcp` → `authenticate` → caller with scopes `read write`.
3. `buildMcpServer(caller)` registers the read tools and the write tools. Delete isn't granted, so those three tools don't exist on this server.
4. The SDK parses the JSON-RPC, finds `import_recipe`, and validates `{url}` against its zod schema. Bad arguments are rejected before garnish's code runs.
5. The handler calls `importFromUrl` (`src/server/import/fromUrl.ts`), **the same importer the import screen uses**: it fetches the page, reads its recipe data, sorts it into parts with garnish's own AI model if one is configured, matches ingredients to the household's foods, saves it, and keeps the page's photo. With nobody to answer Check's questions, the save never makes a unit and makes a food only for a line it read plainly; any other line is kept as its own text (decisions.md row 238). How that works is [import.md](import.md).
6. **If every line has a food, garnish starts styling it and answers straight away.** `styleSaved` (`src/server/ai/houseStyle.ts`) runs the same restyle as the recipe's Style page, with the household's prompt and the statements that are on, in the background, since it can take minutes. It writes the rewrite only if the facts check finds nothing lost and nobody saved the recipe meanwhile; the author's version is kept for Restore (row 255). If some lines have no food, it waits and hands them back as `unmatched`.
7. **Claude settles any unmatched lines** with `match_ingredients`, saying which household food each one is. Settling the last one starts step 6. (`style_recipe` starts it by hand, for a recipe left with a line that names no food.)
8. The answer goes back as JSON text, and Claude tells you, mentioning any foods it had to create and whether the recipe was styled, as the instructions ask.

The import can end three ways. These are real answers, from a test page carrying a char siu recipe in its schema.org data and a second page carrying none, with no AI model configured (long ids and the empty fields trimmed):

**Imported.** The recipe as stored, in the shape `get_recipe` uses, plus what the write did along the way:

```json
{
  "recipe": {
    "id": "7c0c1338-…", "slug": "char-siu", "name": "Char siu", "servings": 4,
    "sourceUrl": "https://example.test/char-siu",
    "parts": [{ "name": "",
      "ingredients": [
        { "id": "312a176f-…", "text": "1 kg pork shoulder, cut into strips", "food": "pork shoulder" },
        { "id": "a43883e6-…", "text": "3 tbsp maltose", "food": "maltose" },
        { "id": "3256e7af-…", "text": "2 tbsp hoisin sauce", "food": "hoisin sauce" }],
      "steps": [
        { "text": "Marinate the pork shoulder overnight.", "uses": ["312a176f-…"] },
        { "text": "Roast at 200°C, basting with the maltose.", "uses": ["a43883e6-…"] }] }]
  },
  "createdFoods": ["maltose"],
  "readBy": "the page's own recipe data",
  "image": "The page's picture could not be kept.",
  "style": "Not put in the house style: garnish has no model set up, so it is kept as its author wrote it."
}
```

The starter foods had no maltose, and "maltose" is a plain one-word read, so the import made it and says so. A unit is never made this way, so the answer has no `createdUnits`. Each step already `uses` the ingredients it names, because the import links them as the editor would. `readBy` tells the model whether the page's own data or garnish's model did the reading, and `style` whether garnish put it in the house style. With a model set up, `style` says garnish is putting it in the house style in the background, and the recipe in the answer is still the author's: the styled one is saved a minute or two later.

**Lines with no food.** When a line was not read plainly, here "3 tbsp of the sticky malt syrup from the Chinese grocer", the answer adds `unmatched`, and styling waits:

```json
{
  "recipe": { "…": "as above, that line with \"food\": null" },
  "createdFoods": [],
  "readBy": "the page's own recipe data",
  "unmatched": [{ "id": "a43883e6-…", "text": "3 tbsp of the sticky malt syrup from the Chinese grocer" }],
  "style": "Not put in the house style yet: settle the unmatched lines with match_ingredients, and garnish styles it once none is left."
}
```

Claude then calls `match_ingredients` with `{ id: "a43883e6-…", food: "maltose", newFood: true }`. The line keeps its words and is tied to the food; `newFood` is needed because the household had no maltose, and without it the call is refused. Its answer has `unmatched: []` and a `style` saying garnish is styling it in the background.

**Already here.** The same address a second time saves nothing and names the recipe that is there:

```json
{ "alreadyHere": { "id": "7c0c1338-…", "slug": "char-siu", "name": "Char siu" }, "note": "Not saved again." }
```

**No recipe on the page.** An error result (`isError: true`) whose text tells the model what to do instead:

```
The page "Red date and apple tea" has no recipe data garnish can read. If you can read the recipe on it,
write it with create_recipe, with sourceUrl set to the page.
```

Every tool's answer comes from one of two helpers in `tools.ts`: `ok(value)` (pretty JSON text) or `fail(message)` (`isError: true` with **a sentence the model can act on**, such as *"No recipe has the id or slug "x". Use search_recipes to find it."*). An error that tells the model what to do next works better than an error code.

### What the model is given

A model knows garnish only through two things: the **instructions** it receives at `initialize`, and the **tool definitions** it receives from `tools/list`. Both are text written for a model to read, and both are worth reading as such.

A tool definition is a name, a title, a description and a JSON Schema for its arguments, made from the tool's zod schema. This is `style_recipe` as `tools/list` gives it (the SDK's `$schema` and `execution` fields left out):

```json
{
  "name": "style_recipe",
  "title": "Put a recipe in the house style",
  "description": "Put a recipe in the household's house style with garnish's own model and prompt, as the recipe's Style page does. It runs in the background and the answer comes at once; the rewrite is saved a minute or two later if garnish's check finds nothing lost or changed, with the author's version kept to go back to. An import is styled by itself once its lines are matched; use this for one left with lines that name no food, or for a recipe already here. Never rewrite the steps yourself.",
  "inputSchema": {
    "type": "object",
    "properties": { "recipe": { "type": "string", "description": "The recipe's id or slug" } },
    "required": ["recipe"]
  },
  "annotations": { "readOnlyHint": false, "destructiveHint": false, "openWorldHint": true }
}
```

The description does three jobs: what the tool does, when to use it ("use this for one left with lines that name no food, or for a recipe already here. Never rewrite the steps yourself"), and what comes back. Every tool's description is written to that pattern, and every argument carries a `.describe()` saying where its value comes from ("The recipe's id or slug, from search_recipes"). The schema is enforced: a call that leaves out a required argument never reaches garnish's code, and the model is told why:

```
MCP error -32602: Input validation error: Invalid arguments for tool get_recipe:
Invalid input: expected string, received undefined at recipe
```

The **instructions** (`src/server/mcp/instructions.ts`, about 30 lines) carry what no single tool's description can: how the data fits together and the order to do things in. Each rule heads off a mistake a model would otherwise make:

| Instruction | What it prevents |
|---|---|
| A recipe is parts; each part owns its ingredients and steps; the unnamed part is the main body | A model's default picture of a recipe is one ingredient list and one method, which would put a sauce's ingredients in the main list. |
| An ingredient is one line, as a person types it; garnish parses it | The model would otherwise send structured amounts and units, or invent its own format. |
| Call `list_foods` first and use the household's name; make a new food only for a food in its own right | Keeps "scallions" from appearing beside "spring onion" (decisions.md row 181). |
| Read `get_house_style` before writing, and lose nothing the recipe says | Recipes written through the connector came out unstyled before this was added (row 222). |
| Never guess an id; search, then read, then change | A model will otherwise invent a plausible slug. |
| `update_recipe` with `parts` replaces every part; send them all back with their ids | Sending only the changed part would delete the others. |
| Facets: set them when the nature is plain, leave a layer empty rather than guess, never set *week* unless asked | Only the household knows which recipes are weeknight ones (rows 209, 219). |
| Confirm before deleting | The delete scope allows it; the person should still say yes. |
| `add_plan_to_shopping_list` adds a planned week, each meal once | Adding the week's recipes one by one with `add_to_shopping_list` would miss the plan's chosen options and add a meal twice. |
| To find a new recipe: check the household's first, compare candidates, recommend one, then `import_recipe`, not retyping | garnish does not search the web; the assistant does, and the import keeps the author's own words (row 235). |
| An import in three steps: garnish reads, the assistant settles the `unmatched` lines with `match_ingredients`, garnish styles it in the background; never rewrite the steps yourself | The household's restyle prompt is the one stylist, checked by the facts check, with the author's version kept (row 255). |

When a model misbehaves through the connector, these two texts are the first place to look. A change to either reaches every client the next time it connects.

### The tools

The tools fall into three groups, one per scope: **read** (search and read recipes, foods, units, tags, the house style, the shopping list and the meal plan), **write** (create, import, match the foods of, style and change recipes, add a recipe or a planned week to the list, add to the plan, tick a line) and **delete** (delete a recipe, remove a list line or a plan entry). Twenty in all; the full list, tool by tool, is in [reference › MCP](../reference/mcp.md), and the code that defines them is `src/server/mcp/tools.ts`, one `registerTool` per tool. Only `import_recipe` reaches outside garnish, and only `delete_recipe` takes a backup first.

Each tool also carries MCP **annotations**: `readOnlyHint`, `destructiveHint`, `openWorldHint` (it touches the outside world), `idempotentHint`. Clients use these to decide when to ask you before running a tool, for example before a destructive one.

### The recipe a model writes is not the editor's recipe

This is the main design decision inside the tools (`src/server/mcp/recipeDocument.ts`).

garnish's own recipe document links every ingredient to a food row, a unit row and so on by id. If the model had to write that, it would have to look up ids, and it would invent near-duplicate foods ("scallions" next to your "spring onion"). So over MCP **an ingredient is a line of text, written as a person types it**:

```json
{"name": "Smashed cucumber",
 "parts": [{ "name": "",
   "ingredients": ["500 g Lebanese cucumbers", "2 cloves garlic, crushed", "1 tbsp soy sauce"],
   "steps": [{ "title": "Smash the cucumbers", "text": "Smash the cucumbers with the flat of a knife and cut into chunks." }] }]}
```

garnish runs each line through **its own ingredient parser**, the one behind the editor's "Parse all", against the household's units and foods, including plurals and other names. It comes back matched:

```json
{"id":"c4cc3037-…","text":"500 g lebanese cucumbers","food":"lebanese cucumber"},
{"id":"b8b0b96d-…","text":"2 cloves garlic, crushed","food":"garlic"}
```

The rules:

- A **short** unknown food name (four words or fewer) becomes a new food, and the answer lists it under `createdFoods`. A longer one stays a text-only line (`textOnly`), because a long name is probably a description, not a food.
- When the parser would guess wrong, the model can name the food: `{ "text": "½ tbsp white peppercorns", "food": "white peppercorns" }`. A name the household doesn't have is refused, so the model can't create foods this way.
- **Editing** sends ids back. `update_recipe` changes only the fields sent, but `parts`, if sent, replaces every part, so the model reads with `get_recipe` and sends the whole list back. An ingredient or step whose id and text haven't changed is kept *whole*, with its food match, its step links and its photo. Anything new or changed is parsed afresh. A step photo the new parts leave out is deleted once no row names it. Unlike the editor's save, `update_recipe` sends no `expectedUpdatedAt`, so it is not refused when the recipe was saved in the app in between; it reads the recipe again just before writing, and its write wins (decisions.md row 246).
- Steps get linked to the ingredients they mention automatically (`suggestLinks`), as an import's are.
- Whatever the model sends finally goes through **the same zod schema the editor's saves go through** (`parseDocument`). A model can't save anything the editor couldn't.

### The shopping list and the plan

`get_recipe` lists, for a line with alternatives the plan picks between, the other foods by name under `options` (the shape, with made-up foods):

```json
{ "id": "…", "text": "250 g cheddar", "food": "cheddar", "options": ["gruyère"] }
```

`add_to_shopping_list` takes `choose: ["gruyère"]` to shop for that option instead; each name is matched, ignoring case, to a line's option or its own food, and a name that matches no line is refused so the model can read the options again. A recipe with no servings recorded cannot be scaled, so it goes on as written, and when the model asked for a number of servings the answer's `note` says it was not scaled.

`add_plan_to_shopping_list` puts a week of the plan on the list as the app's **Add this week to the shopping list** does (`addWeekToShopping` in `src/server/plan/shopping.ts`, row 249): every recipe entry at its servings, with the options the plan chose and any sub-recipe's own ingredients; text entries add nothing. Each entry is added once: an entry already added is skipped, and the answer counts it and says to send `again: true` to add it once more (the note is the code's own words; the counts are an example):

```json
{ "added": 9, "meals": 3, "skipped": 1,
  "note": "1 meal was added to the list before and left out; send again: true to add it once more." }
```

`add_to_meal_plan` puts a recipe entry with no servings at the recipe's own (`withDefaultServings` in `src/server/plan/servings.ts`, row 251), as an entry added in the app is, and answers with the entry's `servings`.

### The safety net before a delete

`delete_recipe` first writes a full backup zip to `backups/garnish-before-mcp-<time>.zip` in the data folder (`src/server/mcp/safety.ts`), at most one per ten minutes, so a burst of deletes is covered by the first one's backup. You undo a bad delete by copying that file off the server and restoring it in Settings › Backup, which restores only a file uploaded from the device. Only `delete_recipe` does this. Removing a shopping line or a plan entry doesn't, because those are cheap to put back. The newest ten of these zips are kept and older ones pruned (decisions.md row 243). After the delete, the recipe's photo files, its steps' and its cook log's, are deleted once no other row names them (row 247); the backup zip holds them.

---

## 6. What is kept where

| Thing | Where | Survives a restart? | Survives a restore? |
|---|---|---|---|
| Clients (`oauth_client`) | DB, `023_mcp.sql` | yes | **yes, left alone** |
| Grants, one per Allow (`oauth_grant`) | DB | yes | yes |
| Token **hashes** (`oauth_token`) | DB, cascade from grant | yes | yes |
| Pairing code (`mcp_pairing`, one row) | DB, `024_mcp_pairing.sql` | yes | yes |
| Authorization codes (2 min) | Memory (`CodeStore`, max 100) | no, on purpose | — |
| Rate-limit counters | Memory (`AttemptLimit`) | no | — |
| Fetched metadata documents (1 h) | Memory | no | — |
| "Last safety backup" time | Memory | no, so the first delete after a restart always backs up | — |

The OAuth tables belong to the server and the clients it let in, not to the household's recipes. So a restore from backup **leaves them as they are**, and a connected assistant stays connected through a restore.

Losing the in-memory things on a restart is fine. A code that outlives its consent page isn't wanted, and a reset counter costs an attacker a restart they can't cause.

---

## 7. The security model in one table

Only one part of garnish faces the internet, so here is what someone could try against it and what stops them.

| Someone tries… | What stops it |
|---|---|
| Calling `/api/mcp` with no key | 401. Without a key there are no tools at all. |
| Registering a client and connecting | They need the pairing code, which is only visible on the LAN. |
| Guessing the pairing code | 60 bits, ten tries a minute for the whole door, constant-time comparison. |
| Reusing a code they saw someone type | Every Allow replaces the code. |
| Stealing the authorization code from the redirect | PKCE: they don't have the verifier. The code also expires in two minutes and works once. |
| Sending the browser to their own site with the code | Only registered redirect addresses; an unknown one is shown an error on garnish's page, never redirected to. |
| Framing the consent page to trick a click (clickjacking) | `X-Frame-Options: DENY` and `frame-ancestors 'none'`. |
| Injecting script into the consent page | Everything shown is HTML-escaped, and the CSP allows no scripts at all. |
| Stealing a refresh token | Rotation. When either the thief or the real client uses the old one after 30 s, the whole grant is revoked. |
| Reading keys from a copy of the DB | Only SHA-256 hashes are stored. |
| Using a key from one address at another | Keys are bound to the resource they were issued for. |
| Using a CIMD `client_id` to make garnish fetch LAN addresses (SSRF) | https only, no IPs, DNS checked against private ranges, no redirects, 5 s, 16 KB. |
| Flooding registrations or token requests | 30 registrations an hour; 30 token requests a minute per client; abandoned clients swept after a day. |
| A connected model deleting things it shouldn't | The delete scope is a separate tick box; the backup before `delete_recipe`; the instructions say to confirm first. |
| Reaching the app itself through the tunnel | Not forwarded. Only the four connector paths are. |

**Known limits**, written down so nobody is surprised:

- The CIMD fetch checks DNS and then fetches, and the fetch resolves the name again. A hostile DNS server could answer differently the second time (DNS rebinding). Exploiting it would need an attacker-controlled domain *and* someone on the LAN opening the consent page for it, and garnish reads only up to 16 KB of JSON from the answer. It's acceptable for one household. Pinning the resolved address in the fetch would close it.
- Rate limits are per process and in memory, which is right for one container.
- The pairing-code limit is global, so a stranger hammering the consent page can make *you* wait up to a minute. That trade-off was chosen deliberately.

---

## 8. Map of the code

```
src/api/rest/mcp.ts                 route table only: path → handler, for the 8 connector routes
src/api/rest/index.ts               restRoutes: adds them to the server's tree

src/server/api/mcp.ts               handleMcp (the endpoint) and the one oauth server instance
src/server/mcp/
  config.ts                         where the door is: requestOrigin, GARNISH_PUBLIC_URL, the paths
  tools.ts                          buildMcpServer: every tool, grouped by scope
  instructions.ts                   what a model is told on initialize
  recipeDocument.ts                 the model's recipe shape ⇄ garnish's document
  safety.ts                         the backup before a delete
src/server/plan/shopping.ts, servings.ts   addWeekToShopping and withDefaultServings, shared with the app
  oauth/
    server.ts                       the authorization server: every endpoint as Request → Response
    clients.ts                      registration rules, redirect matching, CIMD fetch and checks
    tokens.ts                       secrets, hashing, PKCE, pairing-code reading, lifetimes, scopes
    memory.ts                       CodeStore and AttemptLimit (the in-memory parts)
    consentPage.ts                  the consent page's HTML

src/db/models/mcp/schema.ts, repo.ts  the four tables and their repository
src/db/migrations/023_mcp.sql, 024_mcp_pairing.sql
src/api/rpc/mcp.ts                  Settings' server functions: status, Disconnect, Regenerate
src/app/features/settings/components/tabs/McpTab.tsx   Settings › MCP
```

The OAuth server is written as plain functions over **injected ports** (`OauthPorts`: its addresses for a request, the repository, the clock, the document fetch). That's why a test can run the whole flow with a fake clock and fake fetch and no HTTP server.

---

## Glossary

| Term | Meaning |
|---|---|
| **MCP** | Model Context Protocol: JSON-RPC that lets an assistant list and call a server's tools. |
| **Streamable HTTP** | MCP's HTTP transport: POST a message, get JSON or a stream back. garnish always answers JSON. |
| **OAuth 2.1** | The standard for "let this app act for me", with PKCE required. |
| **Client** | The assistant app asking to connect. |
| **Grant** | One Allow on the consent page: a client and the scopes it got. What Disconnect deletes. |
| **Scope** | A permission: `read`, `write`, `delete`. |
| **Access / refresh token** | The short-lived key sent with every request / the long-lived one used only to get new keys. |
| **PKCE** | Proof that whoever trades the code is whoever asked for it (RFC 7636). |
| **CIMD** | Client ID Metadata Document: a client whose id is a URL to its own description, instead of registering. |
| **Pairing code** | garnish's stand-in for a login: proof you can see Settings on the LAN. |
| **RFC 9728 / 8414** | The two `/.well-known/` signposts: who guards the resource / where the door's endpoints are. |
| **RFC 7591 / 7009** | Dynamic client registration / token revocation. |
| **RFC 8707** | Resource indicators: binding a token to the one endpoint it's for. |
| **RFC 9207** | The `iss` on the redirect, naming who issued the code. |
| **RFC 8252** | OAuth for native apps: why a localhost callback may change its port. |
