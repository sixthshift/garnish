# How the house style and the restyle work

A walkthrough of garnish's house style for someone who has to read, run or change it: what the household's style is, how a recipe is rewritten into it, what stops the rewrite from changing the recipe, how the household chooses what to keep, and how the author's version is always kept so it can come back. [reference › House style](../reference/recipes.md#house-style) is the reference, and [decisions.md](../decisions.md) rows 78, 112, 113, 124, 226, 227, 229 and 248 record why it was built this way. This page explains how it fits together.

This page follows the restyle **from the household's side and the style's side**. How the question is put to a model, how the answer is read and how a flagged rewrite is sent back for revision are in [ai.md › One use end to end](ai.md#4-one-use-end-to-end-restyling-a-recipe); they are linked here rather than repeated. How a recipe arrives in the first place is [import.md](import.md).

Each section describes the idea in plain words first and then points to the code. The examples below were captured by running garnish's own code against a fake model (`fakeAi`, `test/helpers/ai.ts`) that gave a scripted answer, on a small slow-roasted lamb shoulder recipe. No real model was called. Long output is cut where marked.

---

## 1. The idea in one paragraph

Every recipe site writes its method differently: one chats, one shouts in capitals, one gives Fahrenheit, one hides the oven temperature in a note. garnish keeps an imported recipe exactly as its author wrote it, and then offers a second, separate pass that rewrites the method in the household's own voice. That voice is the **house style**: a list of short statements ("Imperative, verb first, with full articles…", "Use Australian kitchen words…") that the household can edit, reorder and switch on or off in Settings › Style. A model does the rewriting, because rewording prose is what models are good at. But the rewrite must still say everything the author said, so garnish **checks it mechanically** against the original, number by number, food by food and condition by condition, and shows the household both versions side by side with anything the check found. The household chooses one, may retype a step, and saves. The author's version is kept on the recipe, so **Restore original steps** can always bring it back.

Everything below is detail on that paragraph.

---

## 2. What is involved

```
 Settings › Style                     the recipe's Style page  /recipes/$slug/style
 ────────────────                     ─────────────────────────────────────────────
 the house style:                     ① runs the rewrite on arrival with the statements that are on
 15 statements, each on/off  ───────▶ ② the model rewrites (ai.md)  ──▶  ③ the facts check compares it with the original
 (style_rule)                                                                     │
        │                             ④ two cards: "As written" │ "In your house style" + what the check found
        │                             ⑤ the household picks one card, may retype a step
        │                             ⑥ Save ──▶ applyRestyle ──▶ the recipe's rows laid out, steps rewritten
        │                                                         the author's version copied to source_parts (first time only)
        │                             ⑦ Restore original steps ──▶ source_parts laid back out, copy dropped
        │
        └──▶ get_house_style (MCP) ── an assistant writing a recipe reads the same statements
```

| What | In plain words | In the code |
|---|---|---|
| **The house style** | The household's list of statements about how a recipe should read. Each is one whole sentence, on or off, in order. | `style_rule` (`010_style.sql`), `src/domain/recipes/style/style.ts`, repository `src/db/models/style/repo.ts` |
| **The seeded guide** | The fifteen statements garnish starts with, all on, chosen by Jason in a blind comparison and reworked against his own hand restyle. | `DEFAULT_STYLE_RULES` in `src/db/seed/style.ts` (rows 124, 225, 226) |
| **The fixed line** | The rule above every house style that nothing may be lost. It is not a statement and cannot be switched off. | `FIXED_RESTYLE_LINE` in `src/server/ai/restylePrompt.ts` |
| **The Style space** | The screen where the two versions sit side by side and one is chosen. Used by a saved recipe's Style page and by an import's Style stage. | `src/domain/recipes/components/style/` (`StyleSpace`, `StyleCompare`, `useStyleSpace`, `styleSession`) |
| **The facts check** | The comparison that says what the rewrite lost or invented. It decides nothing; it reports. | `checkRestyle` and its helpers in `src/domain/recipes/style/` (`restyleCheck.ts`, `facts.ts`, `conservation.ts`, `readability.ts`) |
| **The author's version** | A copy of the recipe's parts, rows and steps as they stood before the first restyle. | `recipe.source_parts` (`037_source_parts.sql`) |
| **The save** | Writing the chosen version: the existing ingredient rows rearranged, the steps rewritten, a step kept or rewritten in its place keeping its row and photo. | `applyRestyle` (`src/server/ai/restyle.ts`) → `recipes.ref(id).restyle()` (`src/db/models/recipe/record.ts`) |
| **The lab** | A command that tries the house style on a real recipe and prints the result, writing nothing. | `bun run restyle`, `src/server/ai/restyleLab*.ts` |

---

## 3. The house style itself

### A list of statements, not a paragraph

The house style is stored as rows, one statement each, rather than as one block of prose (decisions.md row 78). A list can be switched on and off one line at a time, reordered, tried one statement at a time in the lab, and shown as tick boxes on the Style page for a single run. A paragraph could only be edited and hoped over.

Each row is its **whole sentence**, because that text is exactly what is read to the model. Nothing in the code looks at a statement's wording or switches on it, so the household may reword any statement into its own terms and the pass follows the new words. The fields are few (`src/domain/recipes/style/style.ts`):

- `text`: the sentence.
- `enabled`: whether it is ticked **by default** for a run. It is not a lock: the Style page starts from these ticks and any statement can be turned on or off for one recipe.
- `position`: the order the statements are numbered in the prompt.

Settings › Style (`src/app/features/settings/components/tabs/StyleTab.tsx`) is where the household adds, rewords, switches, reorders and deletes statements. Its list component (`StatementList`) was shared with the planner guide until the planner's rules replaced it (decisions.md row 264). Under the heading it says: *"Temperatures, times and quantities are never changed, whatever the guide says."*

### The seeded guide

A fresh database starts with fifteen statements, all on (`src/db/seed/style.ts`). Each covers one theme: step size ("one stage per step, and a stage ends at a wait"), voice, chatter, naming ingredients by their food, a step's time coming last after its cue, labels, the supporting line, metric and the oven, how numbers are written, shouting, pointers to numbered notes, the ingredient's own line, laying the recipe out in parts, a first "Prepare the ingredients" step, and Australian kitchen words. They began as the guide Jason chose in a blind pair comparison over about seventy recipe methods (row 124), and were reworked against his own hand restyle of the library's sixteen recipes (rows 225 and 226). One sentence per theme, because a finer list read as fussy in Settings and models followed one sentence as well as three.

The seed runs every time the server opens its database (`src/server/core/db.ts`). It matches each seeded statement to an existing row by its **whole text, ignoring case**, so it never duplicates a statement and never overwrites one the household has edited. Two consequences follow, both deliberate:

- A statement the household reworded no longer matches, so the seeded original comes back at the foot of the list on the next start, where it can be switched off.
- When this project itself rewords a seeded statement, the old wordings are listed in its `was`. A row still carrying an old wording is given the new one in place, keeping the household's switch and position, and any further old row the statement absorbed is removed (`seedStatements` in `src/db/seed/statements.ts`).

### What the house style is not allowed to say

None of the fifteen statements says *keep* anything. Keeping is the **fixed line's** job (`FIXED_RESTYLE_LINE`), which leads every restyle prompt:

> Temperatures, times and quantities keep their values: never converted, rounded or dropped, though how a number is written may follow the house style. Nothing else the recipe tells you may be lost either: every instruction, condition, cue, warning, shortcut, storage note and description of how to do something must still be there afterwards, including any in brackets at the end of a step. Reword, reorder and regroup freely; do not drop.

Conservation is kept out of the list for two reasons (row 112). It is not something a household should be able to switch off. And a guide half made of guards asks for nothing: when the lab tried writing the keeping into the statements, the models returned the recipe unchanged. So a statement asks for a shape, the fixed line says what may not be lost while it is given, and the check (section 5) enforces it whatever the model did.

---

## 4. One recipe, end to end

A household member imports a slow-roasted lamb shoulder from a blog. This is what happens, from arrival to restoring the original.

### ① The recipe arrives, with its lines already in the household's terms

The import keeps the author's words, with one exception made before anyone sees the recipe: `houseLines` (`src/domain/recipes/import/houseLines.ts`, row 227) converts an imperial amount that has no metric twin beside it, and splits a line that is two ingredients joined by "+" or "plus". This is the one place where an import changes the author's lines, and it is done there rather than in the restyle because the restyle is never allowed to change a quantity. A capture, from lines a page might give:

```
page gave                               after houseLines
"4 1/2 pounds lamb shoulder, bone in"   "2 kg lamb shoulder, bone in"
"1 tbsp olive oil + 1 tsp salt"         "1 tbsp olive oil", "1 tsp salt"
"Heat the oven to 325°F (160°C). …"     unchanged: the 160°C beside it is the twin, left for the house style
```

The same conversion also runs over the steps' text, not only the ingredient lines. Imports from another app's export file are left alone.

With a model configured, the import goes Source, Check, **Style**, Save (row 203), and the Style stage is the same screen described below, over a recipe not yet saved. Here the household skipped it ("Skip, save as written") and saved the recipe as the author wrote it. The saved recipe has one unnamed part with five lines and four steps:

```
2 kg lamb shoulder, bone in
6 cloves garlic, sliced
1 bunch rosemary
250 ml white wine
1 tbsp olive oil

1. Heat the oven to 160°C. Rub the lamb shoulder all over with the olive oil and season well.
2. So next you'll want to make little cuts all over the lamb and push in the garlic and rosemary. Pour the white wine into the tin.
3. Cover tightly with foil and roast for 4 hours, or until the meat pulls away from the bone easily.
4. Rest for 20 minutes before pulling apart with two forks. Enjoy!!
```

### ② Restyle steps

Later, on the recipe page, the household opens the menu and chooses **Restyle steps**, which goes to `/recipes/slow-roasted-lamb-shoulder/style`. The menu item appears only when a model is configured (`RecipeActions.tsx`). The page reads the house style, ticks the statements that are on (all fifteen here), and **starts the rewrite on arrival**, so there is nothing to press first. While it runs, the page is a waiting screen: *"Rewriting in your house style…"*, a seconds counter, and *"This can take a minute or two."* (`StyleWait.tsx`). Once the answer is back, a **House style · 15 of 15 on** button opens the statements as tick boxes for this run only, with **Run again**.

How the question is built and sent, and how the answer is validated, is in [ai.md](ai.md#4-one-use-end-to-end-restyling-a-recipe). The part that matters here is the shape of the answer: for each part, its ingredient lines **by number** with a note each, and its steps as a label, a text and a supporting line. The model never receives a quantity, a unit or a food to rewrite, so it can move a line or rewrite its note, but cannot change the line itself (rows 113 and 226).

The fake model answered this (supporting lines, all empty, cut):

```json
{"parts":[{"name":"",
  "ingredients":[{"line":1,"note":"bone in"},{"line":2,"note":"sliced"},{"line":3,"note":""},{"line":4,"note":""},{"line":5,"note":""}],
  "steps":[
    {"title":"Season the lamb","text":"Heat the oven. Rub the lamb shoulder all over with the olive oil and season well."},
    {"title":"Stud with garlic and rosemary","text":"Make small cuts all over the lamb and push in the garlic and rosemary. Pour the white wine into the tin."},
    {"title":"Roast slowly","text":"Cover tightly with foil and roast until the meat pulls away from the bone easily, 4 hours."},
    {"title":"Rest and pull","text":"Rest for 20 minutes, then pull apart with two forks."}]}]}
```

Most of it is what the house style asks for: a label on every step, the chatter gone, the cue before the time. But step 1 has lost the oven temperature.

### ③ What the check catches

`checkRestyle` compares the rewrite with the original. This is its real verdict (the per-part copy cut):

```json
{
  "rebuilt": false,
  "ok": false,
  "missingFacts": ["160°C"],
  "missingFoods": [],
  "missingConditions": [],
  "addedConditions": [],
  "addedNumbers": [],
  "droppedWords": ["you'll", "little", "before", "pulling", "enjoy"],
  "rowMismatch": false,
  "issues": []
}
```

Read in plain words:

- **`missingFacts: ["160°C"]`**: a number with its unit is in the original and nowhere in the rewrite. This fails the check. The check compares facts in its own normal form ("160°C", "160 C" and "160c" are all the fact `160c`), but a finding is shown as the author wrote it, the first time they wrote it (`factSpans` in `facts.ts`), so the household reads "160°C" rather than a token nobody wrote. Two figures read from one range ("5–7 minutes") are one finding.
- **Nothing else failed.** Every food the original method named is still named. The original's "or until the meat pulls away" became "until the meat pulls away …, 4 hours", the house style's order of cue then time, and the check accepts an "until" as carrying an "or until" because the time is still there for the facts check to hold. No condition was invented.
- **`droppedWords`** lists the author's words the rewrite no longer uses ("you'll", "little", "enjoy"). This is reported and never fails, because a house style rewords by design.
- **`rebuilt: false`**: the rewrite kept the recipe's one part and its lines in their order, so it was checked part by part.

Because the check found something, the rewrite was sent back to the model once with what it found, quoted in the author's own sentence:

```
- A number from the original's "Heat the oven to 160°C." is not in the rewrite. Put it back, as the author wrote it, where it belongs.
```

The fake answered the same thing again, as a model that ignores the list would, so the revision was no better and was not taken (`"revisions": [{ "problems": [...], "taken": false }]`). The revision loop, its time limits and how "better" is weighed are in [ai.md, step ⑤ of its restyle walkthrough](ai.md#4-one-use-end-to-end-restyling-a-recipe). A copy of the failed verdict went to Settings › Diagnostics as a warning. **A failed check is not an error**: the household is shown the rewrite and decides.

### ④ What the household sees

The page now shows the recipe twice, as two cards (`StyleCompare.tsx`, row 229): **As written** and **In your house style**, side by side on a desktop with the house style on the right, stacked on a phone with the house style first. Each card reads as the recipe will: its parts, its ingredient lines with their notes, its numbered steps with their labels and supporting lines.

The heading of each card is a radio button that chooses which version to save, **the whole recipe at once**. The page always starts on the house style, even when the check found something: a finding is shown, but it never chooses for the household (row 229). Here the house style card's heading reads *"4 steps · 1 to check"* and *"Saving this"*, and above its steps is the finding:

```
The original's "160°C" is not in the rewrite.
```

The sticky footer under both cards runs the same check again over exactly what Save would write, and warns:

```
Saving this drops "160°C".
```

with *"Quantities are never changed. The author's recipe is kept, so Restore can bring it back."* beside the **Save in house style** button.

### ⑤ Retyping a step

While the house style card is chosen, each of its steps has an **Edit** button that retypes that step's text in place. The household edits step 1 to *"Heat the oven to 160°C. Rub the lamb shoulder all over with the olive oil and season well."* The footer's check runs over the version as retyped:

```json
{ "ok": true, "warning": null, "droppedWords": ["you'll", "little", "before", "pulling", "enjoy"] }
```

The warning is gone. The household could equally have chosen **As written**, in which case Save reads **Keep as written** and writes nothing.

### ⑥ Save

**Save in house style** calls `applyRestyle({ id, parts })` with the chosen version: one part, rows `[0,1,2,3,4]` in their order, a note for each, and the four steps. The repository's `restyle()` (`src/db/models/recipe/record.ts`) then:

1. **Refuses any layout that does not place every one of the recipe's ingredient rows exactly once** (`placesEveryRow`). Asked to save the same steps with only four of the five rows, it answers:
   ```
   The restyle does not place each of the recipe's 5 ingredient rows exactly once, so nothing was changed
   ```
   This is the last guard of the rule in row 226: a restyle may lay the parts out afresh and move rows between them, but never change, lose or duplicate a row.
2. **On the first restyle only**, copies the recipe as it stands into `recipe.source_parts`.
3. **Lays the existing rows out** in the chosen parts with their notes. The rows keep their ids, so their quantities, units, foods, alternatives and shopping history are untouched.
4. **Writes the steps**, keeping each old step's row where it can. A new step whose text is word for word an old step's, anywhere in the recipe, keeps that row whole: its id, its photo and the links it had. A step rewritten in its own place, in a part that kept its name and its number of steps, keeps its id and its photo, and is linked afresh. Any other step is new (row 248), and is linked to the ingredients it names by the same matcher the editor and the import use (`suggestLinks`). Here the part kept its four steps, so all four were rewritten in place: each kept its row and any photo, and "Season the lamb" was linked to the lamb shoulder and the olive oil, "Stud with garlic and rosemary" to the garlic, rosemary and wine.
5. **Stamps** `recipe.restyled_at`, which the recipe page shows as a quiet "Restyled" with the date beside the source link.

All of it is one transaction. A photo the save let go of, on a step that went, is deleted from the disk once the save has committed and no other row names the file (`releaseImages`, `src/server/core/imageRefs.ts`). This is the author's version as it was kept (row ids shortened):

```json
[{ "name": "",
   "rows": ["10512b82-…", "e5465ece-…", "b7197032-…", "b9bb8e75-…", "0abb9212-…"],
   "notes": ["bone in", "sliced", "", "", ""],
   "steps": [
     { "title": "", "text": "Heat the oven to 160°C. Rub the lamb shoulder all over with the olive oil and season well.", "summary": "" },
     { "title": "", "text": "So next you'll want to make little cuts all over the lamb and push in the garlic and rosemary. Pour the white wine into the tin.", "summary": "" },
     { "title": "", "text": "Cover tightly with foil and roast for 4 hours, or until the meat pulls away from the bone easily.", "summary": "" },
     { "title": "", "text": "Rest for 20 minutes before pulling apart with two forks. Enjoy!!", "summary": "" } ] }]
```

Saving a second restyle over this recipe left that copy exactly as it was, so "the original" always means the author's, never the last rewrite.

### ⑦ Going back to the original

Once a recipe is restyled, its Style page shows a line above the space: *"These steps are already restyled; a new run starts from them."* with **Restore original steps**. Restoring asks no model, since it only puts back the copy the restyle kept, so the line is there with or without one: with no model it reads *"These steps are restyled."*, and the recipe page's menu offers **Restore original steps** in place of **Restyle steps**, leading to the same page. Pressing it asks once (*"The author's steps come back and this recipe's restyle is dropped."*, **Restore** or **Keep the restyle**), then calls `restoreSteps`. The repository's `restore()` lays the recipe out from `source_parts` again, with the author's part names, rows, notes and steps, then clears the copy and the stamp. Steps are written back by the same rule as a save (step 4 above), so a step whose words come back unchanged, or a part whose step count is the same, keeps its row and photo. After it, the lamb's first step is the author's again, `restyledAt` is null, and `source_parts` is null, so a later restyle starts afresh from the original.

If the recipe was edited between the restyle and the restore, `restore()` keeps the household's additions: a row deleted since is skipped, a part added since under a new name and holding only new rows stays at the end, and any other new row goes to the author's part of the same name (or the last part).

---

## 5. How the check reads a recipe

The check is the reason a model can be trusted with the method at all. It reads both versions the way a cook would, not word by word (rows 112, 114, 125, 230). The exact rules are listed in [reference › House style](../reference/recipes.md#house-style); this is what each part is for.

**What it reads.** A part's whole content on each side: every step's label, text and supporting line, and every ingredient's note (`proseOfOriginal`). So a sentence the rewrite moved, such as "finely dice the onion" in a step becoming "finely diced" on the onion's line, has been moved, not lost. The ingredient lines themselves join the facts on both sides, so "cut 200 g bacon" becoming "cut the bacon" has not lost the 200 g: the line still holds it.

**What fails it** (a gate, `ok: false`):

| Check | In plain words | Code |
|---|---|---|
| Facts | Every number with its unit in the original is still somewhere in the rewrite. | `factsOf`, `factDiff` in `facts.ts` and `restyleCheck.ts` |
| Foods | Every food the original method named is still named, by its name or plural. | `foodsMentioned` |
| Lost conditions | Every "if", "until", "unless", "when", "once" and the like still has a matching clause. A dropped "if the sauce is sour" changes what you do and adds no number for the facts check to see. | `missingConditions` in `conservation.ts` |
| Invented conditions | The rewrite has no condition made of words the author's recipe never uses. "Until fragrant" in a recipe that never says "fragrant" changes when you stop cooking. | `addedConditions` (row 125) |
| Rows | Every ingredient line is placed exactly once, with a note. | `placesEveryRow`, `rowMismatch` |

**What it reports but never fails on**: the author's words the rewrite no longer uses (`droppedWords`), numbers the rewrite added (`addedNumbers`), and how the rewrite reads (`readingIssues` in `readability.ts`): an instruction said twice, a step with nothing to do, a note pasted into a sentence, a measure still imperial, a part named for how the list was sorted, a prep step that is not first, another kitchen's word.

**Where it forgives on purpose**, each because the house style asks for it: an imperial figure written beside its metric twin in the same step is one quantity said twice, so dropping it is not a loss; a step's own leading number ("1. For the marinade…") is not a quantity; a pointer like "(Note 5)" is not a fact; an aside in brackets of four words or more with no unit, like "(I use 2 wooden spoons)", is chatter; and a lost "(if using)" is forgiven when the rewrite marked that ingredient "optional" on its line.

**Per part, or whole.** When the rewrite keeps the recipe's parts and each part's lines in their order (`keepsLayout`), the check runs part by part, so a finding lands on the part it is about. When the rewrite lays the recipe out afresh, the check runs over the whole recipe as one, since a sentence may now sit in a part that did not exist before (`RestyleCheck.rebuilt`). The same lamb recipe, rewritten with the resting step moved into a new "To serve" part, came back `"rebuilt": true, "ok": true` with one verdict for the whole recipe.

---

## 6. The variations

**An import's Style stage.** With a model configured, an import's third stage is the same Style space over a recipe that is not saved yet (`ImportStyle.tsx`, rows 119 and 203). It runs `restyleDraft` over the draft, offers **Skip, save as written** while the rewrite runs, and its Save buttons read **Save in house style** or **Save as written**. Saving the house style calls `createRestyledRecipe`: the author's recipe is created first, then the chosen version is applied over it, so Restore has the original from the start. If applying it fails, the newly created recipe is removed, so nothing half-saved is left.

**A rewrite that lays the recipe out afresh.** The seeded statement about parts asks for a part for each thing made on its own ("Marinade", "Sauce"), sorting headings like "choose ONE" folded in, and a last "To serve" part. Such an answer moves lines between parts by their numbers. The house style card says *"Laid out in new parts."*, the check runs over the whole recipe, and the choice is still the whole recipe, one card or the other. With the parts statement switched off, the answer keeps the recipe's own parts.

**Restyling a recipe already restyled.** A new run is shown the recipe's current steps, the last rewrite, but its check is held to the author's version in `source_parts` (`authorOriginal` in `src/server/ai/restyle.ts`), with a row added since counted at the end of the author's last part. So a second rewrite that drops something the author said is caught even when the first rewrite had kept it. The author's copy is not touched by a second save.

**Switching statements for one run.** **House style · N of 15 on** opens the statements as tick boxes; untick one and press **Run again** to rewrite without it. The ticks are for that run only; the defaults stay in Settings › Style.

**A rewrite that changes nothing, or a run that fails.** The page shows the recipe once, as written, with *"The house style changes nothing here."* or the error under *"Couldn't rewrite this in your house style"* and **Try again**. Save then keeps it as written and writes nothing.

**No model.** The recipe page's menu has no **Restyle steps**, though a restyled recipe's menu has **Restore original steps**; the Style page shows *"No model is configured"*, under the restore line when the recipe is restyled; an import goes Source, Check, Save.

**An assistant writing through the MCP connector.** A model writing a recipe through the connector never sees the Style page, so before row 222 its recipes came out unstyled. Now the connector's instructions tell it to read the house style with `get_house_style` (which answers the statements that are on, in order) and follow it before writing or rewriting a recipe, and that nothing the recipe says may be lost. The connector cannot change the style itself; that stays in the app. Two differences from the Style page matter: **no facts check runs** over what an assistant writes, and **no author's copy is kept**, so a recipe an assistant rewrote with `update_recipe` has no Restore. A recipe the assistant imports is different (row 255): garnish styles it itself, with this same prompt and the statements that are on, once every line has a food, in the background so the assistant's call doesn't wait. Nobody compares, so the facts check decides: a flagged rewrite is not written, and a written one keeps the author's copy, so Restore works. See [mcp.md](mcp.md).

---

## 7. What is kept where

| Thing | Where | In a backup? |
|---|---|---|
| The house style's statements, their switches and order | `style_rule` | Yes (`styleRules`); a restore replaces them |
| The seeded guide | Code, `src/db/seed/style.ts`, applied on every start | — |
| The fixed line | Code, `FIXED_RESTYLE_LINE` | — |
| The ticks for one run | The Style page's memory only | No |
| A rewrite not yet saved | The Style page's memory only; leaving the page discards it | No |
| A restyled recipe's current parts, notes and steps | `part`, `ingredient`, `step`, as any recipe | Yes, as the recipe's steps |
| The author's version | `recipe.source_parts`, JSON, null until the first restyle and after a restore | **No.** A backup carries the current steps only, so a restored recipe reads as never restyled and has nothing to restore |
| "Restyled" stamp | `recipe.restyled_at` | No, for the same reason |
| A failed check | `diagnostic_event`, as a warning | No |

---

## 8. What can go wrong

| What happens | What the household sees | What is changed |
|---|---|---|
| The model answers prose, the wrong shape, a line twice or a line the recipe lacks | *"Couldn't rewrite this in your house style"* with the reason, e.g. *"The model put ingredient 1 in twice, so nothing was changed."*, and **Try again** | Nothing |
| The model times out or cannot be reached | The same box, with the provider's reason ([ai.md](ai.md#7-when-things-go-wrong)) | Nothing |
| No Restyle model is chosen in Settings › AI | *"No Restyle model is selected. Choose one in Settings › AI."* | Nothing |
| The rewrite loses or invents something | The finding on the house style card and the warning above Save | Nothing until Save; the household may save it anyway |
| A save names a row twice, misses one or names one the recipe lacks | The repository's refusal under the Save button | Nothing (and on an import, the half-made recipe is removed) |
| A step had a photo | — | Kept when the step is kept word for word or rewritten in its own place; lost when the rewrite merged, split or moved steps, since a new step has no honest claim to it. A file no row names any more is deleted after the save |
| A step had links chosen by hand | — | Kept when the step is kept word for word; otherwise replaced by the matcher's links, which follow the food names in the new text |

---

## 9. Limits

- **The check reads words and numbers, not meaning.** It cannot see a cue built from words the recipe already uses elsewhere ("until softened" in a recipe that says "soften" elsewhere), a step reordered into a wrong sequence, or an instruction reworded into a different one that keeps the same numbers, foods and conditions. Those are what the side-by-side cards are for.
- **Restore lives on the Style page.** It is offered there with or without a model, and the recipe menu leads to it, but not from the editor.
- **Ingredient notes are not checked on their own.** A changed note is read as part of the part's prose, so a note that loses words is caught only if those words were a number, a food or a condition (row 125).
- **The restyle never fixes a line.** Imperial amounts and joined lines are the import's job (`houseLines`), done once on arrival; a recipe typed in the editor with "3 pounds" keeps it, and the restyle can only report it as still imperial.

---

## 10. Trying a statement on real recipes: the lab

A change to a statement, or to the prompt, is tried in the lab before it lands, on two models, because the pass has to read well whatever model the household picks:

```bash
bun run restyle "Slow Cooked Shredded Beef Ragu Pasta"
bun run restyle beef-ragu --part "Full recipe" --model gemini-flash-lite-latest,gemini-3.6-flash
bun run restyle beef-ragu --rules my-statements.txt --prompt
```

It opens the live database read-only (`openLabDb(…, { readonly: true })` over `openDatabaseReadOnly`), so nothing it does can write to it, rebuilds the recipe **from the author's version** when it has been restyled (`authorRecipe`, so a rewrite is always tried against the original), runs the same `runRestyle` the Style page does, and prints each model's rewrite with the check's verdict and the part and step counts. It writes nothing. `--rules` takes a file of statements, one per line, in place of the household's enabled ones. The commands are also in [development.md › Trying the AI on real recipes](../development.md#trying-the-ai-on-real-recipes).

---

## 11. Map of the code

```
src/domain/recipes/style/             the house style's document and the check (pure, no model, no database)
  style.ts                            the statement's schema, StyleRuleCreate/Update/Reorder, enabledRules
  restyleCheck.ts                     checkRestyle, checkPart, keepsLayout, placesEveryRow, rowsInPlace
  facts.ts                            numbers and units, factSpans, pairedImperial, foodsMentioned, sentenceWithFact
  conservation.ts                     conditions (lost and invented) and dropped words
  readability.ts                      readingIssues: what reads wrong without losing anything
src/db/seed/style.ts                  DEFAULT_STYLE_RULES, the fifteen seeded statements
src/db/seed/statements.ts             seedStatements: the whole-text match and `was`
src/db/models/style/                  style_rule's schema and repository
src/api/rpc/style.ts                  Settings › Style's server functions
src/app/features/settings/components/tabs/StyleTab.tsx   Settings › Style

src/server/ai/restyle.ts              runRestyle, authorOriginal, restyleSteps, restyleDraft, applyRestyle, createRestyledRecipe, restoreSteps
src/server/ai/restylePrompt.ts        FIXED_RESTYLE_LINE, the prompt, placeLines (see ai.md)
src/db/models/recipe/record.ts        restyle(), restore(), authorParts(): the layout write (layOut, which keeps a matched step's row) and the author's copy
src/server/core/imageRefs.ts          releaseImages: a dropped step photo deleted once no row names it
src/db/migrations/010_style.sql       style_rule
src/db/migrations/037_source_parts.sql  recipe.source_parts

src/domain/recipes/routes/style.ts    /recipes/$slug/style
src/domain/recipes/pages/StyleRecipePage.tsx       the saved recipe's Style page, with Restore
src/domain/recipes/components/new/ImportStyle.tsx  the import's Style stage
src/domain/recipes/components/style/
  StyleSpace.tsx                      the space: the run, the statements panel, the footer and its warning
  StyleCompare.tsx                    the two cards, the radio headings, Edit in place
  StyleWait.tsx                       the waiting screen
  useStyleSpace.ts                    the space's state: run on arrival, choices, retyped steps
  styleSession.ts                     pure: assemble the chosen version, findings worded for the screen

src/domain/recipes/import/houseLines.ts   the import's line fix (row 227)
src/server/mcp/tools.ts               get_house_style;  src/server/mcp/instructions.ts  the rule to read it
src/server/ai/restyleLab.ts, restyleLabCli.ts      bun run restyle

test/domain/recipes/style/            the check, statement by statement
test/server/ai/restyle.test.ts        the pass, the save and the restore against a real database
test/domain/recipes/components/style/ the space's model and its screen
test/domain/recipes/import/houseLines.test.ts
```

The split is the same as the other AI uses: the check and the style's document are pure functions in the domain, with no knowledge of a model or a database, so every rule of the check is tested on its own; `src/server/ai/` is where a model is asked; and the repository alone decides what a save may write.

---

## Glossary

| Term | Meaning |
|---|---|
| **House style** | The household's list of statements about how a recipe reads. |
| **Statement** | One sentence of the house style, on or off by default, read to the model as written. |
| **Fixed line** | The rule above every house style that nothing the recipe says may be lost. Not a statement; enforced by the check. |
| **Restyle** | One rewrite of a recipe's method into the house style, proposed and then chosen or not. |
| **Facts check** | The comparison of a rewrite with its original: numbers, foods, conditions and rows. |
| **Author's version** | The recipe as it stood before its first restyle, kept in `source_parts` for Restore. |
| **Rebuilt** | A rewrite that laid the recipe out in new parts or moved lines between parts. |
| **Supporting line** | A step's quieter second line (`summary`) for what is not an instruction: why, what to expect, what to do if it goes wrong. |
