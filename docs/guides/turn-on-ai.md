# Turn on AI

With a model, Garnish can say what kind of dish an imported recipe is and put right the ingredients it misread, read a recipe out of pasted text, put a method in the house style, and answer questions while you cook. Without one, everything else works, planning the week included.

Turning it on takes two decisions, both made in **Settings › AI model**: how Garnish reaches a model (the provider), then which model each feature uses. You'll need an API key from a model provider. Nothing is set on the server and nothing is restarted.

## What the provider is sent

Read this before choosing. Whichever provider you choose receives the household's recipes with each question, as text only: never a picture, a page's code or the page's address. Importing a web page sends the recipe Garnish read from the page, or the page's words when it carries no recipe data, with the names of all the household's tags and ingredients, and styling it sends the recipe's lines and steps. A cooking question sends tonight's recipe, timers and conversation. [An import, step by step](../understanding/ai.md#an-import-step-by-step) shows what goes at each step.

Garnish logs neither the question nor the answer. Check your provider's terms for what it may do with what it's sent. Google's Gemini free tier may use it for training.

## 1. Choose a provider

A provider is any service that accepts OpenAI-style chat requests. Garnish needs two things for it: its address (the endpoint) and an API key.

| You have | Endpoint | API key |
|---|---|---|
| A Google AI Studio key ([get one](https://aistudio.google.com/apikey)) | `https://generativelanguage.googleapis.com/v1beta/openai` | The key |
| A key for another service that accepts OpenAI-style chat requests, such as Groq | Its address, such as `https://api.groq.com/openai/v1` | The key |
| A key for a gateway that offers Claude and accepts OpenAI-style requests, such as OpenRouter | Its address, such as `https://openrouter.ai/api/v1` | The gateway's key |
| A model server on your own network, such as Ollama | Its address, such as `http://ollama.lan:11434/v1` | Its key, or nothing if it asks for none |

A Claude subscription on its own can't be used: Garnish needs an API key.

For a model server on the same computer as Garnish, use that computer's network address, not `localhost`. Garnish runs inside a Docker container, where `localhost` means the container itself.

## 2. Connect

Open **Settings › AI model**. While the AI is off, the page is the form itself. Fill in **Endpoint** and **API key** from the table, and press **Connect**. There is no list of providers to pick from: the address is what tells Garnish which one it is.

Connect tests before it saves. Garnish asks the provider for its list of models, which costs nothing, and saves the endpoint and the key only if the provider answers. If it doesn't, the form stays as you typed it and says why under **Could not connect**. Nothing was saved, and a provider that was already working keeps working.

The key is kept in Garnish's database, on the server. Garnish never shows it again: **API key** shows a row of dots and the key's last four characters, so you can tell one key from another. A key shorter than twelve characters shows the dots alone.

Anyone who can open Garnish on your network can change the provider, because Garnish has no accounts. They can't read the key back. To change either the endpoint or the key later, press **Change**: the form comes back in the same place, and the key has to be typed again each time, so nobody can point the stored key at another address. The models you chose are kept through a change. After moving to a different provider they name models it doesn't have, so choose the model again in step 4.

If an earlier version of Garnish read `AI_PROVIDER`, `AI_API_KEY` and `AI_BASE_URL` from your `.env` or `docker-compose.yml`, those variables are no longer read. Enter the key here once. The models you chose are kept. Delete the three lines once you're sure you won't [roll back](maintenance.md#rolling-back): the older version still needs them.


## 3. Check the connection

Once connected, the **Connection** row says **Connected** and how many models the provider offers. Garnish repeats the test each time the page opens, without spending anything, and **Check again** repeats it on demand.

The test asks the provider for its list of models. That proves the address, and it proves the key when the provider keeps its list behind the key, as Gemini does. A server that ignores keys, such as Ollama, answers whatever you typed, and some gateways show their list to anyone. For those, step 5 is the proof.

If it fails, in the form or later on the Connection row:

| What you see | What to do |
|---|---|
| A message about the key, such as `The model provider rejected the API key. Check the key in Settings › AI model.` Gemini answers in its own words, such as `The model provider answered 400:` and its reason. | The key is wrong or was revoked. Enter it again, after **Change** if the provider was already saved. |
| `The model provider has no model list at that address.` or another message | Check the address in **Endpoint**. The message says what the provider answered. |
| `The endpoint must be an http or https address` | The address needs `http://` or `https://` at the front. |

## 4. Choose the model

Under **Models**, **Model** is the one model every feature asks. It starts on **Not selected**, and every feature stays off until you choose one, because Garnish can't know which of your provider's models answer well. Below it, **Recipe import**, **Restyle** and **Cooking assistant** each say what they do and whether they are **On**. Recipe import covers reading a paste, saying what a dish is and reading its ingredients.

To give a feature a different model, or to turn one feature off, switch on **A model for each feature**: each feature then has a dropdown of its own. While the features differ, **Model** reads **Different for each feature**, and choosing a model there sets all three again.

The dropdowns list the models the connection test found. Until the provider connects they can't be opened. A choice applies to the next question, with no restart. A model marked **Not listed** isn't in the provider's list: it may be left over from another provider, misspelt, or an alias the provider accepts without listing it. The choices are kept in the database, as the provider's endpoint and key are. A backup leaves all of them out, so a backup file never holds your key, and a restore keeps the ones this server has.

## 5. Check that it answers

Open any recipe with a method, choose **Restyle steps** from its ⋯ menu, and wait. A long recipe on a slow model can take a few minutes. When the model has answered, the Style page shows the recipe as it is beside the same recipe in your house style, or says `The house style changes nothing here.` Either proves the provider, the key and the Restyle model work. Leave the page without saving and the recipe stays as it was.

If it shows **Couldn't put this in your house style**, the message beneath says why. `No Restyle model is selected. Choose one in Settings › AI model.` means step 4 isn't done, or that feature was turned off on its own. A failed answer from the provider is also recorded in **Settings › Diagnostics**.

To turn the AI off again, press **Turn off** at the foot of Settings › AI model. The key is deleted from the server, model-backed actions disappear from the screens, and nothing else changes. The models you chose are kept for the next provider.

How Garnish checks each answer before using it is in [What Garnish asks a model to do](../understanding/ai.md). Timeouts and the provider's details are in the [AI reference](../reference/ai.md).
