# Find your way around Garnish

On a phone, the bar along the bottom has **Home**, **Plan** and **Shopping** on the left and **Recipes**, **Library** and **Notebook** on the right. Settings is the gear on Home.

The round button in the middle of the tab bar opens **Plan, add or find**, a box that does three jobs from any screen. Type a recipe and a day (`ragu tue`) to plan it. Type `jot` and some words to make a note. Type anything else (`milk`) to add it to the shopping list. A message confirms what it did.

On a computer, the same places run along the top, with Settings at the end. Press Ctrl K (⌘ K on a Mac), or `/` when you aren't typing in a field, to open the same box.

## What do you want to do?

| To… | Go to | What to expect |
|---|---|---|
| See what's for dinner | **Home** | Tonight's meal with **Cook** and **Recipe** buttons, the rest of the week and what's left to buy. |
| Find a recipe | **Recipes** | Search by name, filter by tag or by an ingredient it uses, show only favourites, or change the order. **Open a random recipe** (the dice) picks one for you. |
| Bring in a recipe from a website | **Recipes › New recipe**, then **Import from a web page** | Garnish reads the page and shows you the recipe to look over before anything is saved. On Android, with Garnish [installed over HTTPS](../getting-started/phone.md#what-https-adds), you can share the page to Garnish from the browser instead. If a site blocks the import, use **Paste the recipe**. |
| Type in a recipe | **Recipes › New recipe › Start from scratch** | [Add and cook your first recipe](../getting-started/first-recipe.md) walks through one. |
| Bring recipes over from Mealie or Tandoor | **Settings › Backup › Bring in from Mealie or Tandoor** for a whole export, or **Upload a recipe file** under **New recipe** for one recipe | Recipes you already have are left alone. |
| Cook for more or fewer people | The **+** and **−** beside **Serves** on a recipe | Amounts change; amounts marked as fixed don't. **Reset** goes back to the recipe's own servings. Nothing is saved. |
| Cook from a recipe | **Start cooking** on the recipe | The step you're on is marked **Now**, and a time in a step becomes a timer button. **×** stops for now and keeps your place for **Resume cooking**. **Finish** opens **How did it go?** |
| Record that you made it | **Finish**, or **Made this** on the recipe | Rate it, set the date and servings, add a comment or a photo. After cooking, you also choose which of tonight's changes to keep in the recipe (**Keep in recipe**) and which were **Just this time**. **Save** records it. **Discard** throws away tonight's changes and records nothing. |
| Plan the week | **Plan › Plan the week** | The empty nights are filled by your rules, with a reason beside each dish. Tick **Add the week to the shopping list** to buy for it at the same time. |
| Plan one recipe | The calendar button on a phone's recipe, or **Plan** in the recipe's ⋯ menu | Pick the day. |
| Have next week planned for you | **Settings › Planner › Plan next week on its own** | On the day you pick, Garnish suggests a week and sends a notification to devices with alerts on. The suggestion goes on the plan only when you open **Review** and add it. |
| Shop | **Shopping** | One line an ingredient, however many recipes want it. Read it by **Aisle**, **Meal** or **Day**. Press an amount to see who asked. Tick a line and it moves to **In the trolley**. Look in **Check the cupboard** before you go. Ticks keep working without a connection ([below](#before-you-lose-the-connection)). |
| Take a dinner off the shopping list | **Shopping › Meal**, then **Take this meal off the list** | Its ingredient goes, and shared amounts shrink. It stays on the plan. |
| Know an ingredient when you see it | **Shopping**, and press its amount to see it larger, or **Settings › Ingredients**, then the ingredient | Most ingredients have a picture, small in the ingredients list and larger when opened. **Use my own photo** puts yours in its place, which helps most for a bottle or a jar. |
| Stop a spice being listed every week | **Settings › Ingredients**, then press the ingredient | Under **Check in after**, pick how long it lasts you. Once it is ticked off a list, or you press **I have this now**, Shopping leaves it off until then, and after that asks in **Check the cupboard**. Press **I'm out** there to buy it ([how it works](../understanding/shopping.md#why-arent-olive-oil-and-salt-on-the-list)). |
| Keep an idea for later | **Notebook** | If you see **1 change waiting**, [check whether the household can see it](notebook.md). |
| Learn a technique | **Library** | Sixteen chapters you can read as lessons. A lesson's practice recipe can be added with **Save to my recipes**. |
| Keep a dish off a night | **Settings › Planner › Your week**, then press the day | **Kind of night** keeps off a recipe marked for the other kind: set the night to **A weeknight** and mark the dish **Weekend** in its editor. **Asks for** lets on only recipes that say they belong there (Friday is fish). **Plan a dinner** turned off leaves the night alone. To see which rule put a dish on a night, press that night in **Plan the week** to open its breakdown. |
| Change a saved recipe | The pencil on the recipe | **Fix a line** in the ⋯ menu corrects one ingredient or step without opening the whole editor. |
| Make a recipe's method read like the others | **Restyle steps** in the recipe's ⋯ menu, with [AI set up](turn-on-ai.md) | Each step becomes a short list, one thing to do a line, with warnings and tips under them. You see both versions and choose. **Restore original steps** goes back ([how it works](../understanding/restyle.md)). |
| Note how long a dish keeps, or the gear it needs | The pencil on the recipe, then **Add keeping** or **Add equipment** in **Method** | They show as **Keeping** after the last step and **You'll need** above the first. |
| Point an ingredient or a step at a note | The pencil on the recipe, open the line, then tick it under **Points to a note** | Both get a small number. Press it to read the note there ([how it works](../understanding/recipe.md#pointing-at-a-note)). |
| Copy, share or print a recipe | The recipe's ⋯ menu | **Duplicate**, **Copy link**, **Copy ingredients**, **Copy as Cooklang**, **Download JSON**, **Download Cooklang** and **Print**. A downloaded copy is yours to keep. Editing it doesn't change the recipe in Garnish. |
| Delete a recipe | **Delete** in the recipe's ⋯ menu | It can't be undone, except by [restoring a backup](backup.md#restore), which also puts everything else back as it was then. |

## Settings

| Group | What's there |
|---|---|
| Library | **Ingredients**, **Units**, **Aisles** and **Tags**: the words Garnish matches ingredient lines against, and the aisle each ingredient is shopped from. |
| Cooking | **Planner**, the rules that plan the week. |
| Connections | **AI model**, the model Garnish asks, which stays off until you [connect a provider](turn-on-ai.md) there. **Assistants**, the pairing code and the list of assistants that may ask Garnish; see [Connect an assistant](connect-an-assistant.md). |
| App | **Appearance**. **Alerts**, timer alerts for this device. **Backup**, to download or restore the whole household. **Diagnostics**, what has gone wrong lately ([troubleshooting](maintenance.md)). |

## Before you lose the connection

Open the recipe or the shopping list while you're still on the home network, and keep Garnish open. Don't reload it until you're back: a page you haven't opened since starting Garnish, or any page after a reload, needs the connection. Only the shopping list and **Notebook** take changes while you're offline, and those changes are sent when that page is open again with a connection. Everything else, including saving a recipe, waits until you're back. [What happens when the Wi-Fi drops](../understanding/pwa.md#what-happens-when-the-wi-fi-drops) has the details.
