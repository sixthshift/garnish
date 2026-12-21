# Turn on AI

With a model, Garnish can sort an imported recipe into parts and say what kind of dish it is, read a recipe out of pasted text, rewrite a method in the house style, and answer questions while you cook. Without one, everything else works, planning the week included.

Turning it on takes two decisions: how Garnish reaches a model (the provider, set on the server), then which model each feature uses (chosen in Settings). You'll need a terminal on the computer running Garnish, in the folder that holds `docker-compose.yml`, and either an API key from a model provider or a Claude subscription.

## What the provider is sent

Read this before choosing. Whichever provider you choose receives the household's recipes with each question, as text only: never a picture, a page's code or the page's address. Importing a web page sends the page's words, the recipe Garnish read from them and the names of all the household's tags, and styling it sends the recipe with the house style. A cooking question sends tonight's recipe, timers and conversation. [An import, step by step](../understanding/ai.md#an-import-step-by-step) shows what goes at each step.

Garnish logs neither the question nor the answer. Check your provider's terms for what it may do with what it's sent. Google's Gemini free tier, the default for an API key, may use it for training.

## 1. Choose a provider

| You have | `AI_PROVIDER` | Also set |
|---|---|---|
| A Google AI Studio key ([get one](https://aistudio.google.com/apikey)) | `api` | `AI_API_KEY` |
| A key for another service that accepts OpenAI-style chat requests, such as Groq | `api` | `AI_API_KEY`, and `AI_BASE_URL`, such as `https://api.groq.com/openai/v1` |
| A model server on your own network, such as Ollama | `api` | `AI_BASE_URL` pointing at it, and `AI_API_KEY` set to anything, even if the server ignores it |
| A Claude subscription | `claude-code` | `CLAUDE_CODE_OAUTH_TOKEN` |

For a Claude subscription, run `claude setup-token` on any computer where Claude Code is signed in, and use the token it prints, which starts `sk-ant-oat01-`. The Garnish image already contains Claude Code. Garnish's questions count against that subscription's usage limits.

## 2. Set the variables

Put the values in a file named `.env` beside `docker-compose.yml`, so the key stays out of the compose file:

```
AI_PROVIDER=api
AI_API_KEY=your-key
```

If you used the [installation example](../getting-started/install.md), also pass them through under `environment:` in `docker-compose.yml`:

```yaml
    environment:
      DATA_DIR: /data
      AI_PROVIDER: ${AI_PROVIDER}
      AI_API_KEY: ${AI_API_KEY}
```

Add a line the same way for `AI_BASE_URL` or `CLAUDE_CODE_OAUTH_TOKEN` if you set one. The repository's `docker/docker-compose.yml` already passes all four, so with that file `.env` is enough. [Configuration](../reference/configuration.md#garnishs-variables) lists every variable.

## 3. Restart Garnish

```bash
docker compose up -d
```

Compose recreates the container with the new environment. Restarting the container any other way, or editing the files without this, leaves Garnish on the old values.

To check that the value arrived:

```bash
docker compose exec garnish printenv AI_PROVIDER
```

It should print `api` or `claude-code`. If it prints nothing, the variable isn't reaching the container: check that `.env` is in the same folder as `docker-compose.yml` and that the compose file passes it under `environment:`.

## 4. Check the connection

Open **Settings › AI**. **Provider** shows the provider you set, and **API key** or **Token** shows a row of dots when it's set. Garnish never shows the key itself.

Garnish tests the connection as the tab opens, without spending anything, and **Test again** repeats it.

- With an API key, a success reads **Connected** and `The key works`. The test asks the provider for its list of models, which proves the key and the address.
- With a Claude subscription, a success reads **Connected** and `The provider starts and picked up the token; the token itself is proved by the first import`. The test can't prove the token is valid without spending some of your usage, so the first real question does that.

If it fails:

| What you see | What to do |
|---|---|
| A **No AI provider** warning | It says what's wrong, such as `AI_PROVIDER is "API", which is not a provider here.` The value must be `api` or `claude-code` exactly. Fix it and repeat step 3. |
| **API key** or **Token** says **Not set** | The provider is set but its key or token isn't reaching the container. Repeat step 3's check for that variable. |
| **Could not connect**, with a message about the key, such as `The model provider rejected the API key. Check AI_API_KEY.` Gemini answers in its own words, such as `The model provider answered 400:` and its reason. | The key is wrong or was revoked. Copy it again into `.env` and repeat step 3. |
| **Could not connect**, with another message | Check `AI_BASE_URL`, which **Endpoint** shows. The message says what the provider answered. |

## 5. Choose a model for each feature

Under **Models** in Settings › AI, each feature has a dropdown: **Recipe import**, **Restyle** and **Cooking assistant**. Each starts on **Not selected**, and a feature with no model stays off until you choose one, because Garnish can't know which of your provider's models answer well. Recipe import covers sorting, reading a paste and saying what a dish is.

The dropdowns list the models the connection test found. A choice applies to the next question, with no restart. A model marked **Not listed** isn't in the provider's list: it may be misspelt, or an alias the provider accepts without listing it. The choices are kept in the database and travel in backups.

## 6. Check that it answers

Open any recipe, choose **Restyle steps** from its ⋯ menu, and wait. When the model has answered, the Style page shows the steps rewritten in the house style, or says `The house style changes nothing here.` Either proves the provider, the key and the Restyle model work. Leave the page without saving and the recipe stays as it was.

If it shows **Couldn't rewrite this in your house style**, the message beneath says why. `No Restyle model is selected. Choose one in Settings › AI.` means step 5 isn't done for that feature. A failed answer from the provider is also recorded in **Settings › Diagnostics**.

To turn the AI off again, remove `AI_PROVIDER` or leave it empty, and run `docker compose up -d`. Model-backed actions disappear from the screens, and nothing else changes.

How Garnish checks each answer before using it is in [What Garnish asks a model to do](../understanding/ai.md). Timeouts and each provider's details are in the [AI reference](../reference/ai.md).
