# How garnish uses AI models

A walkthrough of how garnish asks a language model for help, for someone who has to read, run or change it: which model is asked, how, what is done with the answer, and what happens when there is no model or the answer is wrong. [reference › AI](../reference/ai.md) is the reference, with [House style](../reference/recipes.md#house-style) and [Planner](../reference/plan-and-shop.md#planner) for two of the uses, and [decisions.md](../decisions.md) rows 75, 162, 163, 166 and 217 record why it was built this way. This page explains how it works. To try a prompt on real recipes, see [development.md › AI while developing](../development.md#ai-while-developing); to set it up on a server, the README's AI section.

Each section describes the idea in plain words first and then points to the code. The prompts and answers below were captured by running garnish's own code against a fake model (`fakeAi`, see section 8) on a small recipe, garlic butter mushrooms. No real model was called. Long prompts are cut short where marked.

---

## 1. The idea in one paragraph

garnish is a recipe manager that works without AI. A model can help in four places: reading a recipe out of a page or a paste (**import**), rewriting a method in the household's own voice (**restyle**), suggesting a week of dinners (**planner**) and answering questions at the stove (**cooking assistant**). In each of them the model only ever **proposes**. Its answer is a JSON document in a shape garnish dictates, and garnish checks that document with the same kind of validation the editor's saves go through, then shows it to the household, who decide what to keep. Nothing a model says is written to the database by the model's say-so alone. And if no model is set up, each screen either hides the option or falls back to doing the job without one.

Everything below is detail on that paragraph.

---

## 2. Who is involved

```
 Screen (browser)            Server function                 The AI client                        The model
 ────────────────            ───────────────                 ─────────────                        ─────────
 Style page    ─────────▶   restyleSteps    ─┐
 New recipe    ─────────▶   importFromText  ─┤                ┌─ withDiagnostics (times and logs every call)
 Plan the week ─────────▶   proposePlanWeek ─┼─▶ ai.ask(…) ──▶│
 Cooking panel ─────────▶   askCooking      ─┘                └─ serverClient: reads AI_PROVIDER ──┬─▶ api:         any OpenAI-compatible API (Gemini by default)
                                                                                                   └─▶ claude-code: Claude Code on a Claude subscription
        ▲                                                                                                 │
        └──────────── a checked proposal; nothing written until the household accepts it ◀────────────────┘
```

| Who | In plain words | In the code |
|---|---|---|
| **A use** | One of the four jobs a model helps with. Each builds its own question and checks its own answer. | `AiUse`: `import`, `restyle`, `planner`, `cook` (`src/server/ai/client.ts`) |
| **The AI client** | The one way the app talks to a model. A use hands it a question and gets back text, or an error saying what went wrong. A use never learns which provider is behind it. | `AiClient`: `configured()`, `model(use)`, `status()`, `check()`, `ask(request)` |
| **A provider** | One way of reaching a model. There are two, and exactly one is active. | `src/server/ai/provider/api.ts`, `claudeCode.ts` |
| **The chooser** | Reads `AI_PROVIDER` and puts the right provider behind the client, or a stand-in that is never available. | `src/server/ai/provider/index.ts`, whose default export is the server's client |
| **Settings › AI** | Where the household sees which provider is on, tests the connection, and picks the model for each use. | `src/app/features/settings/components/tabs/AiTab.tsx`, `src/api/rpc/ai.ts` |

Every use imports the same object, `import ai from "…/server/ai/provider"`, and calls `ai.ask({ prompt, schema, schemaName, model, timeoutMs })`. A test, or a lab, passes its own client instead.

---

## 3. Choosing the provider and the model

### The provider: one environment variable, no default

`AI_PROVIDER` decides, and nothing else does (decisions.md row 163). It has two values and no default:

- **`api`**: any model API that speaks the OpenAI request format, which is nearly all of them. It reads `AI_API_KEY` and `AI_BASE_URL`; with no base URL it uses Google Gemini's OpenAI-compatible endpoint, whose free tier is enough. Groq, Mistral, OpenRouter or an Ollama on the LAN work by changing the base URL.
- **`claude-code`**: Claude Code on a Claude Pro or Max subscription, reached through the Agent SDK. It reads `CLAUDE_CODE_OAUTH_TOKEN`, the token `claude setup-token` prints.

Each provider reads only its own variables, so a `.env` holding both a key and a token is not ambiguous. Unset, or set to anything else, the server's client is a stand-in (`noProvider`) that is never configured and answers every question with the reason, which Settings › AI also shows:

```
No AI provider is set. Set AI_PROVIDER to api (with AI_API_KEY) or claude-code (with CLAUDE_CODE_OAUTH_TOKEN) to use this.
AI_PROVIDER is "openai", which is not a provider here. Set it to api or claude-code.
```

There is no default because a deployment should say which AI it uses, and to whom it sends recipes, in one deliberate line. Every variable is read **on every call** (`serverClient`), so adding a key or switching provider needs no restart.

### How each provider asks

**`api`** sends one HTTPS POST to `${AI_BASE_URL}/chat/completions`: the prompt as a single user message, the answer's JSON Schema as strict structured output, and no randomness. This is the real request body (`chatRequestBody`), with the prompt and schema cut:

```json
{ "model": "gemini-flash-lite-latest",
  "messages": [{ "role": "user", "content": "PROMPT" }],
  "response_format": { "type": "json_schema", "json_schema": { "name": "restyle", "schema": { … }, "strict": true } },
  "temperature": 0 }
```

It reads `choices[0].message.content` from the reply. Plain `fetch`, no SDK.

**`claude-code`** runs one Claude Code session per question, through the AI SDK's community provider over the Agent SDK, which starts the Claude Code binary as a subprocess. Claude Code is an agent that can read files and run commands, and the text it is asked about comes from web pages nobody in the household wrote. So every session is **locked down to a model and nothing else** (`lockedSettings`): no tools, no settings, skills or CLAUDE.md read from anywhere, no MCP servers, no permission prompts, thinking off, nothing saved to disk, and an empty working folder and config folder of its own under the system's temp directory. The answer is the session's structured output, turned back into JSON text, so a use reads it exactly as it reads the `api` provider's.

### Test connection: proving the setup without spending anything

Settings › AI checks the connection when the tab opens and again on **Test again** (`check()`). Neither provider asks a real question:

- `api` asks for the provider's model list, `GET ${AI_BASE_URL}/models`. That list is behind the key, so an answer proves the key, the address and which models exist.
- `claude-code` starts a session and asks it for the account and its models without sending a prompt. That proves the binary starts and found the token, but not that the token is good, since nothing reaches Anthropic until a prompt does. The tab says so: the first import is what proves it.

### The model: chosen per use in Settings › AI, and nowhere else

Each of the four uses has its own dropdown in Settings › AI, listing **Not selected** and the models the connection check found (decisions.md row 217). Each starts on Not selected. garnish does not guess, because it cannot know which of an unknown provider's models answer well. A choice is written straight to the `ai_setting` table, one row per use, and applies to the next question.

When a use is asked with no model selected, `requireModel` stops it before anything is sent:

```
No Restyle model is selected. Choose one in Settings › AI.
```

This error is of kind `unavailable`, the same kind as "no provider", so every use falls back the way it does with no provider at all (section 7).

The provider and its credential stay in the environment. The model choices are the household's, so a backup carries them (`aiModels`) and a restore replaces them.

### The gate: does this screen offer a model?

Before a screen offers a model-backed action, its route loader asks the server one question, `aiAvailable()` (`src/api/rpc/ai.ts`), which answers `{ available: ai.configured() }`: is a provider chosen and does it have its key or token? It is asked every time, never cached. What it changes:

| Screen | With a provider | Without |
|---|---|---|
| New recipe | Pasted text is read by the model; a page is sorted into parts before Check; Style comes after Check (Source, Check, Style, Save) | Pasted text opens Check with the text beside an empty recipe, to sort by hand; pasted HTML is still read by the rules; Source, Check, Save |
| Recipe page › menu | **Restyle steps** | Not shown; the Style page itself says "Restyling needs a model" |
| Plan the week | The model's week is the first pass | The weeknight recipes' week (decisions.md rows 194, 219) |
| Cooking | **Ask about this recipe** | **Note for the review** |
| Finish cooking › review | The model's suggested changes | Tonight's adjustments, as taken |

The gate checks the provider, not the model choices. A screen with a provider but no model selected for its use still offers the action, and the action then says which model to choose.

---

## 4. One use end to end: restyling a recipe

The household opens a recipe, chooses **Restyle steps**, and gets the method rewritten in the house style. Here is what happens.

### ① The page asks whether a model is there

`/recipes/$slug/style` loads the recipe and `aiAvailable()`. With no provider it shows *"No model is configured"* and stops there. Otherwise the Style space (`useStyleSpace`) reads the house style's statements and **starts the rewrite on arrival** with the ones that are switched on, so there is nothing to press first. It calls the server function `restyleSteps({ id, ruleIds })`.

### ② The server builds the prompt

`restyleSteps` reads the recipe and the ticked statements' texts, then calls `runRestyle(recipe, rules, { ai })` (`src/server/ai/restyle.ts`). A recipe with no steps has nothing to rewrite and the model is not asked. Otherwise `restylePrompt` (`src/server/ai/restylePrompt.ts`) builds one prompt. This is the real one for the mushroom recipe, with two statements on (the seeded guide has fifteen) and the middle cut:

```
Rewrite this recipe's method in the house style below, and answer with JSON matching the schema. The rewrite must do exactly what the author's method does, …
Temperatures, times and quantities keep their values: never converted, rounded or dropped, though how a number is written may follow the house style. Nothing else the recipe tells you may be lost either: …

HOUSE STYLE:
1. One stage per step, and a stage ends at a wait: …
2. Imperative, verb first, with full articles: "Add the garlic to the pan", not "You then add the garlic" or "Add garlic to pan". …

Before you write, read the original as a cook would: …
Before you answer, read your rewrite back against the original and against each house style statement, …

Rules for the answer:
- Answer with the recipe's parts as the house style lays them out. …
- Each ingredient line has a number (#1, #2, …) through the whole recipe. Put every line in exactly one part, by its number, …
- Each step is three fields. `text` is the instruction. `title` is a short label, or "" for no label. `summary` is …
- Each entry of a part's `ingredients` is `line`, the line's number, and `note`, … Never change a quantity, a unit or a food: you are not given them to rewrite, only the note.
  … (six more rules)
- Answer with the JSON only.

RECIPE:

PART "" (the recipe's main body)
INGREDIENTS:
#1 40 g butter (food: butter)
#2 400 g button mushroom, sliced (food: button mushroom)
STEPS:
1. So first you'll want to melt the butter in a big frying pan over a medium-high heat.
2. Add the mushrooms and cook for 8 minutes, stirring now and then, until golden. Season and serve.
```

Three things about its shape matter:

- **The fixed line comes first.** "Temperatures, times and quantities keep their values …" (`FIXED_RESTYLE_LINE`) is not one of the household's statements and cannot be switched off. It is also enforced afterwards by the check, so the prompt asking for it is a courtesy, not the guarantee.
- **Ingredients are numbered, not offered for rewriting.** The answer places each line by its number and may write its note ("sliced"), but it is never handed a quantity, unit or food to change. A changed amount is impossible rather than merely forbidden (decisions.md rows 113 and 226).
- **`(food: …)` names each ingredient** the way a step should call it, which is also the name the step linker matches on.

### ③ The question goes out

`runRestyle` calls `ai.ask` with the prompt, the answer's JSON Schema (`RESTYLE_JSON_SCHEMA`), a name for it and the model chosen for `restyle`:

```json
{ "prompt": "(…)", "schema": "(RESTYLE_JSON_SCHEMA)", "schemaName": "restyle", "model": "fake-model", "timeoutMs": 60000 }
```

`withDiagnostics`, wrapped round the server's client, times the call and writes a line to the server's log when it answers:

```json
{ "source": "ai", "name": "restyle", "message": "Answered", "provider": "api", "model": "fake-model", "asked": "restyle", "seconds": 1.2, "chars": 2 }
```

A failure is recorded the same way, as an error in Settings › Diagnostics (decisions.md row 166). Neither the prompt nor the answer is logged.

### ④ The answer is read and checked

The model answers JSON text. For this recipe the fake was given this answer:

```json
{"parts":[{"name":"","ingredients":[{"line":1,"note":""},{"line":2,"note":"sliced"}],
  "steps":[{"title":"Melt the butter","text":"Melt the butter in a large frying pan over a medium-high heat.","summary":""},
           {"title":"Cook the mushrooms","text":"Add the mushrooms and cook for 8 minutes, stirring now and then, until golden. Season and serve.","summary":""}]}]}
```

Three steps turn it into something garnish trusts:

1. **Parse and validate** (`parseRestyleAnswer`, through `readJsonAnswer` in `src/lib/ai.ts`): strip a ```` ```json ```` fence if the model added one, parse it, and validate it against a zod schema. Not JSON, or the wrong shape, is an error.
2. **Place the lines** (`placeLines`): turn each line number back into the recipe's own ingredient row. A line named twice or a number the recipe does not have is an error. A line the answer left out goes back into its own part, since it is the author's either way.
3. **Check the facts** (`checkRestyle`, `src/domain/recipes/style/`): compare the rewrite with the original. Every number, every food the steps named, and every condition ("until golden", "if the sauce is sour") must still be there, nothing may be added that the author never said, and every row must be placed once. Words the house style dropped on purpose are reported, never failed.

The check over the answer above passes. It notices the chatter that went, and does not count it against the rewrite:

```json
"check": { "ok": true, "missingFacts": [], "missingFoods": [], "missingConditions": [], "addedConditions": [],
           "droppedWords": ["first", "you'll", "big"], "rowMismatch": false, "issues": [], … }
```

### ⑤ When the check finds something, the rewrite is sent back

Suppose the model's first answer had lost the time and the cue from step 2: *"Add the mushrooms and cook, stirring now and then. Season and serve."* The check finds both, and `revisionProblems` turns what it found into instructions. A second question goes out (`revisePrompt`) with the original, the house style, the rewrite as answered, and this list:

```
PROBLEMS:
- A number from the original's "Add the mushrooms and cook for 8 minutes, stirring now and then, until golden." is not in the rewrite. Put it back, as the author wrote it, where it belongs.
- "until golden" is in the original but not in the rewrite. Put it back.
```

The list is what the check found, not the model's opinion of its own work. On the labs' recipes the model's opinion was praise. The revision is kept only if it is better (`checkWeight`: anything lost or invented outweighs anything that only reads badly). This repeats up to three times (`MAX_REVISIONS`), each revision allowed 90 seconds and the whole restyle three minutes. If a revision fails or is no better, the loop stops with the best answer so far. The result records each round:

```json
"revisions": [{ "problems": ["A number from the original's …", "\"until golden\" is in the original but not in the rewrite. Put it back."], "taken": true }]
```

If the second answer still lacks them, the round is recorded with `"taken": false`, and the result goes back with `check.ok: false`, `missingFacts: ["8min"]`, `missingConditions: ["until golden"]`. **A failed check is not an error.** The household is shown the rewrite with the findings marked on the steps they concern, and decides. A copy of the check also goes to Settings › Diagnostics as a warning (`refusedCheckReport`), because "the restyle went wrong" usually turns out to mean this.

### ⑥ The screen shows it, and nothing has been written yet

`restyleSteps` returns `{ parts, check, revisions }` and **writes nothing**. The Style page shows the author's version and the house style's side by side and the household chooses one, the whole recipe at once, starting on the house style (decisions.md row 229). The rewrite's steps can be retyped while it is chosen, and the footer warns before a Save that would drop something. How the page works from the household's side is [restyle.md](restyle.md).

### ⑦ Save goes through garnish's own validation

**Save in house style** calls `applyRestyle({ id, parts })`. Its input is validated by zod, and the repository (`recipes.ref(id).restyle`, `src/db/models/recipe/record.ts`) refuses any layout that does not place every one of the recipe's ingredient rows exactly once. The write lays the existing rows out in the chosen parts with their notes and replaces the steps. Quantities, units, foods and alternatives are never touched, because the rows themselves are kept. The first restyle copies the author's recipe into `source_parts`, so **Restore original steps** can always bring it back, and the steps are linked to their ingredients again by the same matcher the editor uses (`suggestLinks`).

An import's Style stage works the same way over a recipe not yet saved (`restyleDraft`), and saves through `createRestyledRecipe`: the author's recipe is created through the editor's own schema, then the accepted layout is applied over it.

### When the answer is bad

Every way an answer can be unusable ends as an `AiError` with a sentence for the screen, and **nothing is changed**. These are the real messages:

| The model answered… | The message |
|---|---|
| Prose instead of JSON | *The model answered in prose rather than the restyle format, so nothing was changed.* |
| JSON of the wrong shape | *The model's answer was not in the expected shape (parts.0.name: Invalid input: expected string, received number). Nothing was changed.* |
| An ingredient twice | *The model put ingredient 1 in twice, so nothing was changed.* |
| An ingredient the recipe lacks | *The model named ingredient 7, which the recipe does not have, so nothing was changed.* |

The Style page shows the message under *"Couldn't rewrite this in your house style"*, keeps the steps as written, and offers **Try again**.

---

## 5. How the other uses differ

All four uses follow the same pattern: build a prompt, ask once, validate the answer against a zod schema, check it against what garnish already knows, and hand back a proposal. They differ in what they check and in what happens to a bad part.

| | Import | Restyle | Planner | Cooking assistant |
|---|---|---|---|---|
| Asked from | New recipe, and the MCP connector's `import_recipe` | Style page; an import's Style stage | Plan the week | The cooking panel; the review after Finish |
| Model chosen as | Recipe import | Restyle | Planner | Cooking assistant |
| Waits up to | 60 s | 60 s, then 90 s per revision, 3 min in all | 60 s | 30 s for a reply, 60 s for the review |
| The answer is | A recipe in garnish's import shape | Each part's line numbers, notes and steps | A recipe id and a reason per slot | A reply, a note, and up to three adjustments |
| Checked against | The page's own data, when it had some | The original's numbers, foods and conditions | The library and the open slots | The recipe's own rows and steps |
| A bad part | Throws away the model's sort, keeps the page's reading | Sent back for revision, then shown with findings | That line dropped, with a reason | That adjustment dropped |
| Written by | Save, after Check (the editor) | Save, after the Style page | Ready, after review | Save on the review, through the editor's schema |

### Import: sorting a page into parts

The import is described in full in [import.md](import.md). The model's part in it is narrow. Most recipe pages carry structured data (schema.org JSON-LD) that lists the ingredients and steps but has nowhere to say which heading each sat under ("For the sauce", "To serve"). garnish reads that data with rules first, then, with a model, asks it **only to sort those known lines into parts**, using the page's text as evidence (`aiPrompt` with an anchor, `src/domain/recipes/import/model.ts`). The rules in that prompt are blunt: every line and step must be copied byte for byte, exactly once.

They can be blunt because the answer is checked mechanically. `checkAgainstAnchor` (`check.ts`) compares the model's lines and steps with the page's as a multiset. If the model changed a single word, the sort is thrown away and the page's own reading is kept. In this capture the model "improved" a line, and the check caught it:

```json
{ "from": "schema",
  "check": { "ok": false, "missingLines": ["400 g mushrooms, sliced"], "addedLines": ["400 g button mushrooms, sliced"], "missingSteps": [], "addedSteps": [] },
  "rejected": true }
```

Check then opens on the page's reading with one quiet line: *"Couldn't sort this into parts. You can add parts yourself."* (`SORT_NOTE`, `sortedRead` in `sort.ts`). A page whose own recipe card already placed every line skips the model (`shouldReadWithModel`, decisions.md row 204).

A **paste** has no structured data, so the model reads the recipe out of the text itself (`aiPrompt` without an anchor), with rules never to invent a line, time or quantity. There is nothing to check it against, so what it read goes straight to Check, which is the recipe editor, where every line is shown and editable before anything is saved. Either way the answer is first validated into `ScrapedRecipeSchema` and normalised (`parseAiAnswer`), and a recipe is saved only through the editor's own schema.

The import reaches the model through a port (`createModelPort`, `src/server/import/importer.ts`), so the domain's `Importer` never imports the AI client. When the model is unavailable for a page, the port's error is quiet: the rules' reading stands, which is how the import works with no model.

### Planner: proposing a week

`proposeWeek` (`src/server/ai/planner.ts`) gathers the week from the database: the open and taken slots, the planner guide's statements that are on, what is already planned from today to the end of the week, what was eaten in the four weeks before it, and the library, one line per recipe with its id, time, rating, facets and when it was last made. A library over 500 recipes is cut to 500, favourites and best rated first, and the prompt says so. The prompt, trimmed:

```
Propose meals for the week below, and answer with JSON matching the schema.
Today is 2026-12-02.
This household is in Australia: the southern hemisphere, so read the month below for the season.
… (what a weeknight and a weekend recipe mean, what facets mean for a slot, variety)

WEEK:
2026-12-07 dinner — OPEN
2026-12-08 dinner — TAKEN: Leftover lasagne

Rules for the answer:
- Answer with one recipe for every slot marked OPEN below, and never two for the same slot. …
- `recipeId` must be an id from the LIBRARY below, copied exactly. Never invent an id, …

HOUSE STATEMENTS:
- Quick weeknights.

ALREADY PLANNED (from today to the end of the week, not yet eaten; keep the week varied around these):
2026-12-08 dinner  Leftover lasagne

RECENT (what was eaten lately, most of a month back):
2026-11-30  Lasagne

LIBRARY (id | name | tags | time | rating | fav | facets | last made):
2ab1045e-… | Garlic butter mushrooms |  | 15 min | ★4 | fav | never made
```

"Eaten" means a day gone by. An entry planned for today or later, in this week or in the days before it, has not been eaten yet, so it is listed under ALREADY PLANNED, whatever its meal, rather than under RECENT, and a cook logged for today does not count as recent either.

Unlike the import's check, the planner's (`checkProposal`, `src/domain/plan/planner/proposalCheck.ts`) **keeps the week and drops the bad lines**, because a week with one bad suggestion is still a useful week. Given an answer with one good line, one for a taken slot and one with an invented id:

```json
{ "entries": [{ "date": "2026-12-07", "meal": "dinner", "recipeId": "2ab1045e-…", "reason": "Quick for a Monday." }],
  "dropped": [
    { "kind": "not-open",       "reason": "2026-12-08 dinner is already taken by Leftover lasagne." },
    { "kind": "unknown-recipe", "reason": "2026-12-07 dinner: that recipe is not in the library." } ],
  "unfilled": [] }
```

Only an answer that is not a week at all fails. Plan the week shows the proposal for the household to Swap, Skip or accept, and fills whatever the model left open from the weeknight recipes. Nothing reaches the plan until **Ready** calls `applyPlanProposal`, which writes each entry through the plan's own schema, as adding it by hand does: at the head count Plan the week was given, or else at the recipe's own servings (`withDefaultServings`, decisions.md row 251).

### Cooking assistant: questions at the stove

`askCooking` (`src/api/rpc/cookingAssistant.ts`) sends the recipe as the page shows it tonight, at the servings being cooked and with any adjustments already taken, with each line and step tagged by its id, what has been ticked, which step is being cooked now, the running timers, and the last twelve turns of the conversation (`assistantPrompt`, `src/domain/recipes/cooking/assistant.ts`). Trimmed:

```
You are helping someone at home cook the recipe below, right now, at the stove. …
Answer in one to three short sentences, in Australian English, with metric amounts and Celsius. …

Recipe: Garlic butter mushrooms (cooking for 4)
Ingredients:
- [cf81811d-…] 40 g butter
- [0f898a7a-…] 400 g button mushroom, sliced
Steps:
1. [5a132938-…] So first you'll want to melt the butter in a big frying pan over a medium-high heat.
2. [e9bb8958-…] Add the mushrooms and cook for 8 minutes, stirring now and then, until golden. Season and serve. ← cooking now

Cook: They're going grey, not golden. What now?

When your answer changes what they should do tonight, also offer it as an adjustment they can tap to apply. …
- "amount": … - "swap": … - "leave-out": … - "step": … - "tip": …
```

The answer is a reply plus up to three **adjustments**, each of which must fit the recipe (`offerToAdjustment`): a known kind, an id the recipe actually has, a real amount. One that does not fit is dropped silently and the reply still shows. An amount is given at tonight's servings and stored at the recipe's own. Here the model offered three adjustments, one naming a row that does not exist. Two survived, and the butter's 100 g at four servings is kept as 50 g for the recipe's two:

```json
{ "reply": "The pan is crowded. Turn the heat up and cook them in two batches.",
  "note": "",
  "offers": [
    { "kind": "tip", "stepId": "e9bb8958-…", "tip": "Cook in two batches.", "summary": "Two batches" },
    { "kind": "amount", "ingredientId": "cf81811d-…", "quantity": 50, "summary": "Butter → 100 g" } ] }
```

A model that ignores the format but answers in words has still answered: its text becomes the reply, with no offers. An offer is drawn on the page as "tonight" only when the cook taps it. At **Finish**, the review asks the same model once more for suggested changes from the whole evening (`runSuggestions`). If there is no model, or it fails, the review lists the adjustments taken, so finishing never depends on a model. Only the changes the cook keeps are written, through the editor's own recipe schema (`finishCooking`).

---

## 6. What is kept where

| Thing | Where | In a backup? |
|---|---|---|
| Which provider, and its key or token | The server's environment (`AI_PROVIDER`, `AI_API_KEY`, `AI_BASE_URL`, `CLAUDE_CODE_OAUTH_TOKEN`) | No. Settings shows whether a key is set, never the key or its length |
| The model chosen for each use | `ai_setting`, one row per use (`033_ai_setting.sql`, `034_ai_setting_uses.sql`) | Yes (`aiModels`); a restore replaces them, and an older backup without them leaves every use on Not selected |
| The house style and planner guide (what the prompts say) | `style_rule`, `planner_rule` | Yes |
| A restyled recipe's original | `recipe.source_parts` | No: a backup leaves it out ([reference › Backup](../reference/backup.md)) |
| The cooking conversation | `cook_session.messages`, one session per recipe, until Finish or Discard | No |
| A record of each call (provider, model, what was asked, seconds) | A line on stdout per answer; failures and refused checks in `diagnostic_event` | No |
| Prompts and answers | Nowhere. They exist only for the length of the request | — |
| A Claude Code session | A temp folder outside the data folder, with `persistSession: false` | No |

What leaves the server is the prompt: for an import, the page's text or the paste; for a restyle, the recipe's ingredients and steps; for the planner, the library's names, ratings and recent meals; for the cooking assistant, the recipe and the conversation. With the default `api` endpoint that goes to Gemini's free tier, which may train on it, and Settings › AI says so. A paid tier, a model on the LAN, or a subscription avoids that.

---

## 7. When things go wrong

Every failure is an `AiError` with one of four kinds (`AiFailure`), whose message is what the screen shows:

| Kind | Means | Example message |
|---|---|---|
| `unavailable` | No provider, no key or token, or no model selected for this use | *No Restyle model is selected. Choose one in Settings › AI.* |
| `timeout` | The model did not answer in time | *The model took too long to answer. Try a shorter paste.* |
| `failed` | The model could not be reached or refused (bad key, rate limit, overload, unknown model) | *The model provider is rate-limited right now. Try again in a minute.* |
| `malformed` | It answered, but not with something usable | *The model put ingredient 1 in twice, so nothing was changed.* |

Each provider maps its own errors onto these (`httpFailureMessage` for `api`; `claudeCodeFailure` for Claude Code, which also tells a billing hold apart from a bad token). And each use decides what a failure means for the household:

| Use | On a failure |
|---|---|
| Import, a page | Quietly keeps the rules' reading, with the one-line note on Check |
| Import, a paste | Says why on the source screen; nothing is written, and the text can be pasted again |
| Restyle | Shows the message, keeps the steps as written, offers Try again |
| Planner | Says so; the weeknight recipes' week stands |
| Cooking assistant | The chat shows the message; the review falls back to the adjustments taken |

No failure leaves anything half-written, because nothing is written until the household accepts a proposal.

---

## 8. Testing without a model

**A model is never called in a test.** A test that spends a request costs money, and passes or fails on what a model happened to say.

- `fakeAi(answer)` (`test/helpers/ai.ts`) is an `AiClient` that answers every question from a fixture string, or from a function of the request, and records every request in `calls`, so a test can assert both what was asked and what was done with the answer. Every use takes an `ai` option, so the real pipeline runs with the fake in place. The examples on this page came from it.
- `useChosenModels({ restyle: "test-model" })` selects models for one test file, as if chosen in Settings › AI, and puts things back afterwards. Without it, no use has a model.
- `vitest.env.ts` clears every AI variable before each test file. Bun loads the developer's `.env` into the test run, and without this a test expecting no model would ask the developer's real one.
- The providers are tested through their injected ports: `apiProvider(fakeFetch)` with a fake `fetch` (`test/server/ai/provider/`), and `claudeCodeProvider({ ask, inspect })` with a fake session, so the request body, the error mapping and the connection check are all covered without a network, a key or the binary.
- The import's `Importer` takes its page fetch and its model as ports, so the whole pipeline runs with two fakes.
- The e2e server starts with `--no-env-file` and no `AI_PROVIDER`, so the browser tests see the app as it is without a model.

Whether a prompt actually works on real models is a different question. The **labs** answer it, by hand and against the live database, writing nothing: `bun run restyle <recipe>` and `bun run propose` try the house style or the planner guide on one or more models and print each answer with its check (`restyleLab*.ts`, `plannerLab*.ts`, sharing `lab.ts`). The restyle lab opens the database read-only (`openDatabaseReadOnly`), so it cannot write even by mistake. The propose lab plans the days from today on unless `--days` names others (all seven for a week still to come), and `--veg <0..5>` asks for that many vegetarian dinners, as Plan the week's Vegetarian nights does. Their commands are in [development.md › Trying the AI on real recipes](../development.md#trying-the-ai-on-real-recipes). A change to a prompt or a statement should read well on two models before it is kept.

---

## 9. Map of the code

```
src/server/ai/
  client.ts               the AiClient interface, AiError and its four kinds, the four uses, modelFor/requireModel
  provider/
    index.ts              AI_PROVIDER → a provider (or noProvider); withDiagnostics; the server's client (default export)
    api.ts                any OpenAI-compatible endpoint: chat/completions, the /models check, error messages
    claudeCode.ts         Claude Code over the Agent SDK: the lockdown, the no-prompt check, error mapping
  restyle.ts              runRestyle and its revision loop; restyleSteps, restyleDraft, applyRestyle, createRestyledRecipe, restoreSteps
  restylePrompt.ts        the restyle's prompt, revision prompt, schema, parser and placeLines
  planner.ts              proposalInput (the gathering), runProposal, proposeWeek
  cooking.ts              runAssistant, runSuggestions
  lab.ts                  what the two labs share
  restyleLab.ts, restyleLabCli.ts     bun run restyle
  plannerLab.ts, plannerLabCli.ts     bun run propose

src/lib/ai.ts             readJsonAnswer and stripFence: every use's answer is read through these
src/server/import/importer.ts             createModelPort: the import's model port over the AI client
src/domain/recipes/import/model.ts        the import's prompts (anchored and not), SCRAPED_JSON_SCHEMA, parseAiAnswer
src/domain/recipes/import/check.ts        checkAgainstAnchor
src/domain/recipes/import/sort.ts         shouldReadWithModel, sortedRead, SORT_NOTE
src/domain/recipes/style/                 checkRestyle: the restyle's facts and reading checks
src/domain/plan/planner/                  proposalPrompt, PROPOSAL_JSON_SCHEMA, checkProposal
src/domain/recipes/cooking/               assistantPrompt, offerToAdjustment, suggestPrompt, parseSuggestions

src/api/rpc/ai.ts         aiAvailable (the gate), getAiStatus, testAiConnection, chooseAiModel
src/api/rpc/planner.ts, cookingAssistant.ts   the planner's and the assistant's server functions
src/db/models/ai/         ai_setting: the model chosen per use
src/app/features/settings/components/tabs/AiTab.tsx   Settings › AI

test/helpers/ai.ts        fakeAi, useChosenModels
vitest.env.ts             clears the AI variables before each test file
test/server/ai/           each use and both providers
```

The domain modules hold the prompts, schemas and checks as pure functions, with no knowledge of a provider. `src/server/ai/` is where a question is actually asked. That split is why every prompt and every check can be tested as plain functions, and why a new provider is one file that touches none of the uses.

---

## Glossary

| Term | Meaning |
|---|---|
| **Use** | One of the four jobs a model does: import, restyle, planner, cook. Each has its own model choice. |
| **Provider** | A way of reaching a model: `api` (a key and an OpenAI-compatible endpoint) or `claude-code` (a subscription through Claude Code). |
| **AI client** | `AiClient`, the one interface every use asks through. |
| **Structured output** | Asking the model to answer in JSON matching a given schema, rather than free text. |
| **Anchor** | The page's own structured reading of a recipe, which the import's model may sort but not change. |
| **Fixed line** | A line of a prompt that is a rule of garnish's, not a household statement, and cannot be switched off. |
| **Proposal** | What a use hands back: checked, shown, and written only when the household accepts it. |
| **Lab** | A command that tries a prompt on real models against the live database and writes nothing. |
