# AI

The model layer: the client, the provider and its saved connection, the uses with their models and timeouts, the gate that decides whether a screen offers a model, and the limits on what a question carries. [What Garnish asks a model to do](../understanding/ai.md) explains how each answer is checked, and [Turn on AI](../guides/turn-on-ai.md) sets a provider up.

## Client and providers

- **The client.** `AiClient` (`src/server/ai/client.ts`): `configured()`, `model(use)`, `status()`, `check()`, `ask({ prompt, schema, schemaName, model, timeoutMs })`. A use never learns the provider. Failures are `AiError` of kind `unavailable`, `timeout`, `failed` or `malformed`, whose message is what the screen shows. Every use asks through `askModel`, which makes anything thrown that isn't an `AiError` a `failed` one. The server's client is the default export of `src/server/ai/provider/index.ts`, wrapped in `withDiagnostics`: a stdout line per answer with endpoint, model, schema name, seconds and answer length; failures to `diagnostic_event`; never the prompt or the answer.
- **The provider.** There is one, `apiProvider` (`provider/api.ts`): one `chat/completions` POST per question, with the prompt as one user turn and strict `json_schema`. It sends no `temperature`, which Claude 4.7 and later refuse below 1. No environment variable is read.
- **The connection** (`ai_connection`, one row or none; `connection`, `connect` and `disconnect` in `src/db/models/ai/repo.ts`): `base_url` and `api_key`, saved by Settings › AI model through `saveAiConnection` and deleted by `removeAiConnection` (`src/api/rpc/ai.ts`). A save runs the connection check over what was typed and writes the row only when it passes, so a failed save leaves the row as it was. No row means no AI: `configured()` is false, and `check` and `ask` answer `unavailable`, "No model provider is set up. Add its key in Settings › AI model to use this."
  - **The endpoint** is tidied by `endpointUrl`: trimmed, trailing slashes dropped, and Gemini's OpenAI-compatible address (`DEFAULT_AI_BASE_URL`) when empty. Anything but an `http:` or `https:` address is refused. At most 500 characters.
  - **The key** is stored as typed, trimmed, at most 500 characters, and is required on every save, including one that changes only the endpoint. No server function returns it. `status()` carries `keyEnding`, its last four characters, or null for a key shorter than 12 (`KEY_ENDING_FROM`).
  - A backup leaves `ai_connection` out, and a restore keeps this server's ([backup reference](backup.md#what-a-backup-leaves-out)).
- **A busy provider.** A 429, 503 or 529 is tried again after 2 s and then 8 s (`BUSY_PAUSES_MS`), inside the question's one deadline. The deadlines are long because a gateway may answer one question at a time and a connector's import asks two at once.
- **An answer cut off.** One that stopped at the provider's limit (`finish_reason: length`) is asked for once more with `max_completion_tokens` 32,000, inside the same deadline. The setting isn't sent the first time, because a provider may refuse it. Cut off again: "The model ran out of room before it finished its answer."
- **A question nobody waits for.** Skip, Cancel, leaving the page or a closed tab aborts the request, and the server drops the question out and asks no more (`whileWanted` in `client.ts`, `callerGone` in `src/server/core/caller.ts`). It covers the import's questions and the restyle. It is noted on stdout and is no error in Diagnostics.
- **Read per call.** The provider reads the row on every call, so a save applies to the next question with no restart.
- **The connection check** sends no prompt and spends no tokens; 10 s (`CHECK_TIMEOUT_MS`). It lists `{endpoint}/models` with the key as a bearer token. A 2xx is a success, so it proves the key only for a provider that refuses the list without one.

## Uses

Each use has a model chosen in Settings › AI model from the check's list and nowhere else, with no default (`ai_setting`, a row per use). The page's one **Model** choice writes the same model to every use (`chooseAiModel` with `use: "all"`); **A model for each feature** writes one. With none selected, `requireModel` throws `unavailable` naming the use: "No *Use* model is selected. Choose one in Settings › AI model." A backup leaves the choices out, and a restore keeps them. The planner asks no model.

| Use (`AiUse`, label) | Asks | Schema name | Timeout | Checked by |
|---|---|---|---|---|
| `import`, Recipe import | Read a recipe out of text: a paste, or a page with no recipe data | `recipe` | 120 s, `READ_TIMEOUT_MS` | The format only |
| `import`, Recipe import | The whole recipe: its lines, its method in the form, its measures and what the dish is (`src/server/ai/interpret.ts`), and corrections | `interpret`, `interpret-amend` | As the restyle's, below | `rowsOf`: the household's foods and units, the copied line and its words, the facet lists, the tags' quotes; then `form-check` over the whole recipe, with this use's model |
| `import`, for the connector | How each misread ingredient line should read (`settle.ts`) | `foods` | 90 s, `SETTLE_TIMEOUT_MS` | `parseSettlement`: the copied line, the household's foods and units, the line's words |
| `import`, for the connector | What the recipe is: facets and the household's tags (`describe.ts`) | `description` | 90 s, `DESCRIBE_TIMEOUT_MS` | `parseDescription`: lists, household tags, quotes |
| `restyle`, Restyle | The method as the house style's form, and revisions | `restyle`, `restyle-revise` | 180 s a call (`RESTYLE_TIMEOUT_MS`), up to 3 revisions (`MAX_REVISIONS`), 360 s in all (`RESTYLE_BUDGET_MS`). A revision gets the time left, and isn't started with under 60 s | The next row |
| `restyle`, Restyle | Whether the form still says what the author said (`formCheck.ts`) | `form-check` | 90 s, `FORM_CHECK_TIMEOUT_MS`, once for each form filled | The format; [The check](recipes.md#the-check) |
| `cook`, Cooking assistant | A reply, a note and up to three adjustments | `cooking_answer` | 30 s, `ASSISTANT_TIMEOUT_MS` | `offerToAdjustment` (`src/domain/recipes/cooking/assistant.ts`) over `fitsRecipe` (`adjust.ts`) |
| `cook`, Cooking assistant | Suggested changes at the review | `cooking_suggestions` | 60 s, `AI_TIMEOUT_MS` | falls back to the adjustments taken |

The timeouts are defined beside their use: `src/domain/recipes/import/importer.ts`, `describe.ts` and `settle.ts`, `src/server/ai/restyle.ts`, `src/server/ai/cooking.ts` and `src/server/ai/client.ts`.

The import reaches the model through its `model` port (`createModelPort`, `src/server/import/importer.ts`). The connector's background restyle is `styleSaved` / `styleInBackground` in `src/server/ai/houseStyle.ts`, for a recipe an assistant imports, creates or rewords, and for `style_recipe` ([In the background](recipes.md#in-the-background)). It writes only when the check passes and the recipe's method hasn't changed since it started; if it has, it runs again over the change. Anything else that stops it is recorded in Diagnostics.

Answers are read by `readJsonAnswer` (`src/lib/ai.ts`): code fence stripped, `JSON.parse`, then zod.

## The gate

`aiAvailable()` (`src/api/rpc/ai.ts`) answers `{ available }` from `ai.configured()`: a connection is saved in Settings › AI model. The model choices are not consulted. Route loaders ask it on every load of the new-recipe page, the recipe page, the Style page and the cook review.

## What a question sends

What each use sends is listed in [What leaves the server](../understanding/ai.md#what-leaves-the-server). The limits:

| Use | Limit | Over the limit |
|---|---|---|
| Read | The page's readable text, or the pasted text: 40,000 characters (`MAX_AI_TEXT`, `src/domain/recipes/import/model.ts`) | Nothing is sent, and the read fails with "That is too much text to read in one go. Paste one recipe at a time." |
| Read whole | The recipe with every household unit, food and tag name: `MAX_AI_TEXT` (`interpretFits`) | Nothing is sent, and Review opens with `INTERPRET_NOTE` |
| Read lines (connector) | Every ingredient line with the rules' reading, plus every household food name: `MAX_AI_TEXT` (`settleFits`) | Nothing is sent, and the import goes on with `SETTLE_NOTE` |
| Describe (connector) | The recipe as sent plus every household tag name: `MAX_AI_TEXT` (`describeFits`) | Nothing is sent, and the import goes on as a failed description |
| Restyle | One fixed prompt (`FORM_INSTRUCTIONS`), then each part's lines and steps, the equipment and the keeping. A revision adds the form and the findings | No cap |
| Cooking assistant | The last 12 turns of the conversation (`HISTORY_TURNS`, `src/domain/recipes/cooking/assistant.ts`), with the ids of lines and steps | Older turns are left out |

Tests never call a model. How they stand in for one is in [Checks by feature › AI](../development/checks.md#ai).
