# Plan

What is next for garnish, written to be executed one task per loop iteration with no human present. Decisions live in [decisions.md](decisions.md), shape in [architecture.md](architecture.md), boundaries in [scope.md](scope.md), and the plans not yet decided in [ux-review.md](ux-review.md). Run it with `/loop` or by hand, one task at a time.

Stages 1 to 15 (M0 to M52) are done. Their task lists, questions and log were cleared on 2026-11-08; they are in the git history (`git show 0b1b46c:docs/plan.md`, and `docs/plans/` before that), and every decision they settled is a row in decisions.md.

## Loop protocol

What one task looks like, whoever runs it (a /loop firing or a person):

1. Read this file. Read `CLAUDE.md`. Do not re-read the other docs unless a task points at them.
2. Pick the first unchecked task whose dependencies are checked. Milestones run in order; tasks within a milestone run in order unless marked `∥`.
3. Do that one task. Nothing else. No drive-by refactors, no adjacent tasks.
4. Verify with the task's own check. Then run the full gate:
   ```
   bun run check     # tsc --noEmit
   bun run test      # vitest run
   bun run lint      # biome check .
   bun run e2e       # Playwright over the production build
   ```
   All four must pass. A failing gate is not done. Fix it or revert the task.
5. Commit with a one-line message naming the task id, e.g. `M1.3 recipe document schema`. Attribution trailer per `CLAUDE.md`.
6. Report: tick the task and append the Log line.
7. Stop. One task per iteration.

Rules:

- **Blocked?** Write the blocker under Blocked with the task id and what you tried. Move to the next task that does not depend on it. Never guess past a blocker on a decision; guess freely on implementation detail, and when unsure copy Mealie.
- **Question for Jason?** Write it under Questions. Pick the Mealie answer and continue. Do not stop.
- **Found a design gap?** Add a row to `decisions.md`; if it replaces an earlier row, remove that one and repoint what cites it. Note it in the Log.
- **Framework questions?** TanStack Start docs at https://tanstack.com/start/latest. Server functions (`src/api/rpc/`) for app calls; server routes only for `/api/*`, in a section's `routes/api/` or the app's `src/api/rest/`. SPA mode stays on.
- **UI element needed?** Check the design system's exports first (`node_modules/@sixthshift/design-system/package.json`). Build locally only if absent, under `src/components/ui/`.
- **Task too big for one iteration?** Split it in place into `Mx.y.a`, `Mx.y.b`. Do the first part.
- **Tests:** every pure function and every API route gets tests in the same task that creates it. No task is done with a TODO test.
- **No new dependencies** beyond `package.json`'s without a decisions.md row saying why.

## Tasks

## M54 Planning by rules (decisions.md row 264)

The week is planned by a deterministic chooser over rules that see the whole week. The core comes first and is judged against the household's own data before the rules are finessed or any screen changes; the model's planner stays until then. Each task brings its tests.

- [x] **M54.1 The core.** In `src/domain/plan/planner/`, pure: the snapshot (slots, recipes, history, the week as it stands and the end of the week before), the rule interface (must, score, tie-break, each with a reason; must rules in order), comparing two weeks tier by tier with the hash tie-break, the search (fussiest night first, dropping what cannot win), Next best week, Swap with the other nights held, and each night's reasons. Tested with stand-in rules: the same snapshot gives the same week; the fussy night is not starved; a lower tier never outweighs a higher; a broken must rule is the lowest placed and is named; Swap moves one night.
- [x] **M54.2 History.** Eaten, read from the plan and the cook log: a planned dinner on a day gone by counts, Made this confirms one or adds one never planned.
- [x] **M54.3 The first two rules.** The template (a day's filter over the facets and time, as a must rule) and how overdue (a score rule; its rhythm a setting with a plain default until the catalogue is settled).
- [x] **M54.4 The simulator.** A `package.json` script over a copy of the database, opened read-only as the labs are: plans weeks ahead as if each were eaten, and reports the measures of a good week from row 264. Run on the household's own data; Jason judges whether the rules plan well enough. **Stop here for that verdict.**
- [x] **M54.5 The catalogue.** The rest of the rules and their settings, tuned with the simulator (variety, new recipes, shared ingredients, where a rhythm is set). Its own decisions row.
- [x] **M54.6 Storage and Settings › Planner.** The template, the rules, their order and settings in the database, carried by a backup; the readiness line; the screen.
- [x] **M54.7 Plan the week runs the chooser.** A server function builds the snapshot and returns the week, the reasons, what was broken, Swap and Next best week; weeknights and weekend.
- [x] **M54.8 The AI planner goes, and the docs.** Split: **M54.8.a** the code (done), **M54.8.b** the docs (done). The proposal, its check, the prompt, the planner lab, the wait screen, the planner's model; rows 101, 194, 212 and 217 trimmed or removed and repointed; `docs/features/planning.md` rewritten around a captured run.
- [x] **M54.9 Why a night got its recipe.** Each night's row opens its breakdown: one list of the rules that said something, each with its points (Kept or Gave way for a must rule), and the total; a sheet on a phone, a panel beside the list on a desktop.
- [x] **M54.10 How they stack up.** The next best at the foot of a night's card; Compare all opens every recipe for it with the others held in a modal, by their points, why each lost, Only ones that fit and a search; one pressed goes on the night.
- [x] **M54.11 One total.** The tie-break tier goes: the extras (in season, a favourite or high rating, shared fresh food) are small weighted points added to how overdue, set in Settings › Planner › Extras; the week is compared on the must rules, then one total (row 266).
- [x] **M54.12 Settings › Planner, redone.** Laid out as the questions asked of it: the week a tile a day, Never (the must rules but the week itself, a handle and a Move menu), Points (how due and the extras), what the planner can see at the foot with links.
- [x] **M54.13 Every rule is points.** The household's must rules each cost a penalty when broken (Your week 20, not two weeks running 8, the rest 5), set beside the rule in one list in Settings › Planner; once a week stays absolute; no order to set (row 267).
- [x] **M54.14 Every rule switchable; points in hundreds.** A switch on every rule, the week and what is due among them; overdue 100 for a dish due, extras 25 and 50, penalties 500 to 2000, no decimals (row 267).
- [x] **M54.15 Signed points.** A broken rule's points stored and typed negative (`params.points`, −2000 to 0), no sign drawn beside a field; migration 045 converts saved penalties (row 268).
- [x] **M54.16 Three more rules.** Limits as a list (`cap:<i>`, each with points, switch and Edit, added and removed in `LimitSheet`), rated two or less (−100), cook extra before leftovers (+100, serves 6 or more, the night before a night off called leftovers); migration 046 (row 269).
- [x] **M54.17 Leftovers switch; limits named.** A night off's *A leftovers night* switch; a broken limit named by its own line in Plan the week (row 270).
- [x] **M55 Planning on its own.** Once a week at a set day and hour, next week planned by the rules and kept as a suggestion, a push to say so, reviewed and added in Plan the week (row 272).

## M53 The Library (decisions.md row 231)

The section, its pages, the tab bar's place and a first batch of content (Meat › Beef and its eleven cuts with the cut map, Tomatoes and five varieties, three techniques, three pieces of equipment, doneness, the seasons, five terms) are in. The UI is refined in place with Jason; what is left:

- [ ] **M53.2 Chapter 1's drawings.** Heat moving (conduction, convection, radiation), the browning temperature ladder, proteins setting by temperature, an emulsion forming; charts in code, any picture traced from a public-domain plate (decisions.md row 234), placed among the paragraphs.
- [ ] **M53.4 A map for chicken**, traced like Beeton's beef, lamb and pork (decisions.md row 234; lamb and pork are done), every member of the family numbered or keyed.
- [ ] **M53.6 A note on an entry.** The household's line on any entry, kept and backed up.
- [ ] **M53.8 The lessons** (decisions.md row 236). Written across the library, with chapter 16, Drinks; left: Alton Brown's books checked in as they arrive (*Good Eats* volumes 1–4, *I'm Just Here for the Food*, *…More Food*, *Gear for Your Kitchen*), and the figures in `library-unverified.md` settled.
- [ ] **M53.9 At a glance for every lesson** (decisions.md row 237). Braising's `glance` rows are the pattern; each lesson's figures taken from its own text, none added.
- [ ] **M53.7 From where you are.** An ingredient line opens its food's entry; In season on Home; the sprig's search finds entries.

## Parked

Written down for Jason to schedule or drop. The loop does not pick these: a milestone here runs only once it is moved under Tasks.

### Remove the Claude Code provider (reverses decisions.md row 163)

Garnish would reach a model only with an API key (`AI_PROVIDER=api`), so a Claude subscription can no longer be used directly. Claude itself stays reachable through any OpenAI-compatible gateway with a key (OpenRouter, for one). What goes: `src/server/ai/provider/claudeCode.ts` (about 240 lines), its 245 lines of tests, three packages, the 230 MB Claude Code binary in the image, two environment variables and a few provider branches in Settings › AI. The shape stays: `AiClient` and the `provider/` folder are kept (row 162), so the import, the restyle and the cooking assistant are untouched.

One choice to make first: **does `AI_PROVIDER` stay?** Recommended: yes, still required and `api` its only value. Every deployment already sets it, nothing breaks, and a second provider could come back without a variable changing meaning. `claude-code` is then refused with a message naming the change ("claude-code is no longer offered; set AI_PROVIDER=api with AI_API_KEY"). The alternative, AI on whenever `AI_API_KEY` is set, is simpler to configure but undoes row 163's "no default" and changes how every deployment is read.

- [ ] **P1.1 The provider goes.** Delete `provider/claudeCode.ts` and `test/server/ai/provider/claudeCode.test.ts`. In `provider/index.ts`, `providerNamed` returns `apiProvider()` and `providerChoice` refuses `claude-code` in its own words; `AiProviderName` and `AI_PROVIDERS` in `client.ts` become `api` alone. The comments in `client.ts`, `provider/index.ts` and `restyle.ts` (the Node-only SDK note) say one provider. Fix `test/server/ai/provider/index.test.ts`. Check: `grep -rn "claudeCode\|claude-code\|CLAUDE_CODE" src test` finds only the refusal and its test.
- [ ] **P1.2 What only Claude Code needed.** In `client.ts`: `ConnectionCheck.credentialProved` (always true for a key, so the check no longer proves less than it says) and `OfferedModel.resolvesTo` (Claude Code's `sonnet` → `claude-sonnet-5`), with `offeredNames` if only they used it. Then their readers: `api.ts`, `test/helpers/ai.ts`, `api.test.ts`, `SettingsPage.test.tsx`. Check: tsc.
- [ ] **P1.3 Settings › AI.** `AiTab.tsx`: the credential row is always "API key", the base URL row always shown, `connectedMessage` loses its "proved by the first import" branch, and the Provider lead no longer offers `claude-code`. Check: the Settings tests, then the tab seen in both layouts on dev.
- [ ] **P1.4 The packages and the image.** `bun remove @anthropic-ai/claude-agent-sdk ai-sdk-provider-claude-code ai` (`ai` is imported by nothing else; confirm with `grep -rn 'from "ai"' src` first). `docker/Dockerfile`: drop the step that copies the binary to `/usr/local/bin/claude` and the `CLAUDE_CODE_EXECUTABLE` it sets; `docker/docker-compose.yml`: drop `CLAUDE_CODE_OAUTH_TOKEN` and the comment's mention. Update `test/docker/dockerfile.test.ts`. Check: `docker build` passes and the image is about 230 MB smaller.
- [ ] **P1.5 The docs.** decisions.md: a new row reversing 163, and 163 removed; 162 and 12 repointed where they mention a second provider or `setup-token`. README (the variables table and "On a Claude subscription"), `docs/features/ai.md` (the diagram, providers, the check, errors, layout, glossary), `docs/reference/ai.md`, `docs/features/shipping.md`, `docs/reference/persistence.md`, `docs/development.md` (the `.env` paragraph), and CLAUDE.md's AI constraint. Check: `grep -rn "claude-code\|CLAUDE_CODE\|Agent SDK" README.md docs CLAUDE.md` finds only the new decision row.

Before P1.1: if production runs `AI_PROVIDER=claude-code`, switch it to `api` with a key and pick each feature's model again in Settings › AI, since a model named `haiku` or `sonnet` means nothing to another provider.

## Blocked

_(none)_

## Questions

Open questions carried over from the finished stages, each Jason's call:

- The house style: statements alone, or statements plus exemplars (a few hand-edited recipes passed alongside the ticked rules)? Waiting for a recipe the statements cannot get right (decisions row 92).
- The restyle: should the model answer each step's ingredient rows, so Apply writes those links rather than `suggestLinks` guessing from text? A bigger change to the answer schema, the check and the sheet.
- The chef companion, the library's other half (`docs/mockups/companion.html`): which shape, if any — ask the chef, notes at your elbow while cooking, rescue, the masters, an apprenticeship? Parked 2026-11-30 for more thought. What is settled if it goes ahead: a recipe's own notes speak first, the library fills in and shows where it differs, food safety overrides, and AI-drafted notes are saved into the recipe to keep or edit.
- The import: keep the JSON-LD a recipe was made from (`recipe.import_source`), so a better prompt or model can re-sort it later without fetching again?

## Log

```
date        task   result  commit   model  notes
2026-12-13  M54.1  done    (this)   opus   chooser + rule types in planner/choose.ts, rule.ts; 300 recipes × 7 nights: first week found is the best, proof capped at ~0.1 s (DEFAULT_BUDGET), so `complete` says proven or best found; row 264 says so
2026-12-13  M54.2  done    (this)   opus   eatenFrom/lastEaten in planner/history.ts; plan.between, timeline.cooksSince; a cook logged the day it was planned counts once; no UI touched, e2e left to M54.7
2026-12-13  M54.3  done    (this)   opus   planner/rules/ (template, overdue, once a week, always first), planner/week.ts (openNights, snapshotFor, planWeek over plain data); overdue counted to the Monday so the night does not change a score; a facet a day asks for must be said, the week facet unsaid passes
2026-12-13  M54.4  done    (this)   opus   bun run plan:simulate (live db, --backup, --synthetic). Verdict (Jason asked to carry on to the end, so judged here): good enough. Fixed on the way: overdue's cap tied every long-missed recipe (now 1 + ln past due); a fixed 4-week rhythm asked a big library for more dinners than a month has (now auto: library / dinners a week); tonight's dinner, planning on a Sunday, didn't count as eaten (history now cut at the later of today and the Monday); a never-made recipe sat at 1 forever (now counted from the day added, due in 2 weeks). Prod backup, 16 dinners, 12 weeks: all used 4–6×, none two weeks running, nothing broken, 9/12 proven, ~140 ms. 150 made-up, 26 weeks: 97% used, 0 back to back. Left for M54.5: a big import of untried recipes floods the first weeks
2026-12-13  M54.5  done    (this)   opus   row 265: recent, running, cap, new, vegetarian, season, liked, shared; overdue in quarter steps so tie-breaks act; recent's off-by-one (last Monday) fixed; foods by name from the fresh aisles; leaves now count against the budget (~1 µs a step, 300k ≈ 0.3 s); more budget bought only proof, never a different week
2026-12-13  M54.6  done    (this)   opus   043_plan_rule.sql (type as key, no seeding: a type with no row is its default, a row that no longer reads falls back); planRules in a backup, a type twice refused; Settings › Planner rebuilt: what the planner sees, your week (a sheet a day), the must rules reorderable with a sheet each, what is due (auto said in weeks, rhythms by kind), between equals, put back with a confirm. planner_rule left for the model's planner until M54.8
2026-12-13  M54.7  done    (this)   opus   planTheWeek / judgePlanWeek / swapPlanNight; the page is two steps (The week, Ready): every open night with why, Swap (others held, steps on), Night off (judged again), Next best week, the template's nights off written as lines. Seen in screenshots and fixed: a rule about the whole week (new, vegetarian) was said under every night, now once (MustRule.scope); "shares the onion" was noise, now a food in over a quarter of the library counts for nothing. e2e: fill.spec.ts replaced by plan-fill.spec.ts (a far week each run, the shared list left alone)
2026-12-13  M54.8a done    (this)   opus   the model's planner gone: proposal, check, prompt, lab, `bun run propose`, wait screen, WeekFill and its CSS, the guide's statements (044 drops planner_rule and the planner use of ai_setting; an older backup's guide and planner model are read and not restored); updatePlanRule refuses settings a type does not have rather than dropping them
2026-12-13  M54.8b done    (this)   opus   rows 101, 194, 212 removed, 192 and 217 trimmed, 264 says so; citations repointed; plan-and-shop.md › Planner rewritten; ai.md, reference/ai.md, api.md, architecture, development, design-language, data-model, scope, ux-review, README, CLAUDE.md brought in line; features/planning.md rewritten around a captured run of the rules; plan/variety.ts (dead since M54.7) removed
2026-12-13  review done    (this)   opus+fable  Fable reviewed the stage: the search matched brute force on 400 random weeks. Fixed: vegetarian nights now judged early with a true lower bound (nights still open), so a library that can keep them does under the budget; the first complete week is always kept; candidates lean on solo tie-breaks; unproven weeks said so on the page; rule updates must send settings whole; only dinners stand beside the week; Next best week keeps nights off; a retry after a failed list add no longer writes the week twice; Swap never offers another night's recipe and starts a fresh round; reorder refuses a type twice, a week must start on a Monday; a stale stored rule keeps its switch; DaySheet keeps a day's further facets, Selects cover the schemas' ranges; aria-busy and a polite status; doc drift (development, ai, timeline, backup) and the timing claims. Tests added: brute force against the search, vegetarian at size under the default budget, partial updates, a lunch beside the week, Next best after a night off, the retry
2026-12-14  M54.9  done    (this)   opus   the server sends each reason's rule and points; breakdown() groups them (rules broken first, score, tie-breaks, totals); NightBreakdown in a phone's NightSheet and a desktop's NightPanel (first night until another is chosen); RULE_NAMES moved into the planner for both pages. Seen on the prod backup in both layouts; a night with nothing said by a must rule reads "Keeps every rule"
2026-12-14  M54.10 done    (this)   opus   nightChoices (week.ts): every recipe for a night, the others held, in compareWeeks order, with due, total, elsewhere and what it breaks; listNightChoices; NightChoices under the breakdown in the sheet and the panel, Due beside Total so the order reads (option 1: the planner's tiers kept), the one on the plan marked, five then Show all, pressing one puts it on the night. Seen on the prod backup in both layouts
2026-12-14  M54.10 moved  (this)   opus   the list out of the card (Jason: a big library makes a mega scroll): NextBest at the card's foot, NightCompare a modal (a sheet up from the bottom on a phone) with a search and Only ones that fit, on by default; picking closes it
2026-12-14  M54.11 done    (this)   opus   row 266: Rule = must | score; ScoreRule judges on the week and gives `most` when it reads the other nights; the search counts solo rules exactly and bounds the rest; season +0.25, liked 0.5/0.25, shared +0.25 once, each a Select under Extras; the list's one Points column, ordered by the night's points. Simulator: prod 16 × 12 weeks unchanged (4–6 each, none back to back, new once), 2 of 12 proven (11 at 10× budget, same measures); 150 × 26 at 93%
2026-12-14  M54.12 done    (this)   opus   WeekStrip (dayChip), Never without the template (reorder sends it first), Points one section with RhythmSheet, readiness last with links (week, shelf=try), PlanPreview (previewDays) re-planned on every rules change in desktop/PreviewPanel and mobile/PreviewSheet; the tab wide; the nav badge (rules on) dropped. e2e: settings-planner.spec.ts. Seen on dev in both layouts
2026-12-14  M54.12 changed (this)   opus   Jason: the next-week preview goes (PlanPreview, PreviewPanel, PreviewSheet removed); the tab keeps the other tabs' width
2026-12-14  M54.13 done    (this)   opus   row 267: MustRule.penalty (params.penalty, rules/penalty.ts), MustVerdict.times for count rules; the chooser takes penalties off the total and bounds them as incurred; brute force 200 weeks with random penalties; Settings one Rules list with PenaltySelect, no reorder; Plan the week says "−8 · Had it 4 days ago". Your week raised to 20 after the walkthrough's fish Friday went to stir-fry at 10. Simulator: prod unchanged, 150 × 26 at 92%
2026-12-14  M54.14 done    (this)   opus   RuleSwitch on every row (the liked pair each switching its own points); overduePoints × 100 in 25s, extras 0–200 in 25s, penalties 25–2000 in 25s; the simulator's due back to rhythms; stored rows on the old scale fail the new schema and read as defaults. Prod and the walkthrough identical ×100
2026-12-14  M54.15 done    (this)   opus   penalty params → signed `points` (penaltySchema −2000..0, default negative); build() negates into MustRule.penalty so the chooser is unchanged; PointsField takes min/max, accepts a leading - or −, no sign span; 045 json_set/json_remove migration with its test
2026-12-14  M54.16 done    (this)   opus   cap params → {limits}, build() flatMaps one MustRule a switched-on limit; upgrade() in rulesWithDefaults reads the one-limit shape and pre-268 penalties; disliked and leftovers in rules/liked.ts and rules/leftovers.ts; PlanRecipe.servings via recipes.servingsByRecipe; 046 rebuilds plan_rule's CHECK; prod simulation unchanged
2026-12-14  M54.17 done    (this)   opus   DayTemplate.leftovers (default false; upgradeTemplateParams reads old days from the line); DaySheet switch, dayChip shows Leftovers; PlanReasonView.name from ruleNameIn (cap:<i> → describeLimit)
2026-12-14  audit  done    (this)   opus   stale state seeded from props, two parallel reviewers then each finding checked: remountDeps on the four recipe routes (slug) and planFill (week); EditNoteSheet keyed on note.id; useTimers/useAnyTicked re-read on recipeId; Parse all bumps the row keys and applies by id. Safe and why: in the reviewers' reports, not kept
2026-12-14  M55    done    (this)   opus   planning on its own: auto.ts schedule (Intl/Temporal zone hours, dueWeek), plan_auto + plan_suggestion (047), createAutoPlanner clock armed at startup, plannedPush in the worker, Settings › Planner › Plan automatically (day, hour, Plan now), Plan the week opens on the suggestion, Home card and Plan page show it (row 272)
```
