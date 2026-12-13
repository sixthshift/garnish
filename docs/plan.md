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

The week is planned by a deterministic engine over the household's ordered rules, weeknights and weekend, and the AI planner goes. The design is row 264; each task brings its tests.

- [ ] **M54.1 The engine.** In `src/domain/plan/planner/`, pure: slots from a week's open days and meals (`openDays` moves here), the rule interface (filter, night off, spacing, count, preference), the search in date order with backing up and a fixed step budget, giving way from the bottom of the list, the hash tie-break of Monday and recipe id, a reason a night and the rules that gave way, and Swap. Tested with hand-built libraries: same inputs give the same week, a rule that cannot be kept gives way and is named, a filled day is never touched.
- [ ] **M54.2 The catalogue.** Each rule type as one module: its zod params, its check or order, its sentence. Under N minutes; a weekday's facet; night off; not made in N weeks unless a favourite; no layer two nights running; at most N of a layer's value; at least N vegetarian; at most N never made; at least N not made in M weeks; the preferences (missed first, in season, favourites and rating, longest since made). A test each.
- [ ] **M54.3 Storage.** `043_plan_rule.sql`: `plan_rule` replaces `planner_rule`; repository in `src/db/models/planner/`; seed the defaults translated from the seven sentences; the backup carries the rules, and an older backup's `planner_rule` restores to the seeded list.
- [ ] **M54.4 Plan the week runs the engine.** A `planWeek` server function (`src/api/rpc/planner.ts`) reads the library, the cook log and the plan and returns the week, each slot's ranked alternatives for Swap, and what gave way; the fill page offers it for weeknights and the weekend, with the reasons and a line for what gave way. `fill.ts`'s pools and `variety.ts` go once the engine covers them; the vegetarian nights leave the device. Unit, DOM and e2e.
- [ ] **M54.5 Settings › Planner.** The ordered list of rules: add from the catalogue with a sheet per type, set, reorder, switch, delete; the readiness line above it. Built from the design system's settings pattern.
- [ ] **M54.6 The AI planner goes.** The proposal, its check, `src/server/ai/planner.ts`, the planner lab, `proposePlanWeek`, the wait screen and Ask again, `planner` as an AI use (`044` narrows `ai_setting`'s check) and its row in Settings › AI; `CLAUDE.md`'s AI line.
- [ ] **M54.7 The docs.** decisions.md rows 101, 192, 194, 212 and 217 trimmed or removed and their citations repointed to 264; `docs/features/planning.md` rewritten around a captured run of the engine; `reference/plan-and-shop.md`, `features/ai.md` and `reference/ai.md` brought in line.

## M53 The Library (decisions.md row 231)

The section, its pages, the tab bar's place and a first batch of content (Meat › Beef and its eleven cuts with the cut map, Tomatoes and five varieties, three techniques, three pieces of equipment, doneness, the seasons, five terms) are in. The UI is refined in place with Jason; what is left:

- [ ] **M53.2 Chapter 1's drawings.** Heat moving (conduction, convection, radiation), the browning temperature ladder, proteins setting by temperature, an emulsion forming; charts in code, any picture traced from a public-domain plate (decisions.md row 234), placed among the paragraphs.
- [ ] **M53.4 A map for chicken**, traced like Beeton's beef, lamb and pork (decisions.md row 234; lamb and pork are done), every member of the family numbered or keyed.
- [ ] **M53.6 A note on an entry.** The household's line on any entry, kept and backed up.
- [ ] **M53.8 The lessons** (decisions.md row 236). Written across the library, with chapter 16, Drinks; left: Alton Brown's books checked in as they arrive (*Good Eats* volumes 1–4, *I'm Just Here for the Food*, *…More Food*, *Gear for Your Kitchen*), and the figures in `library-unverified.md` settled.
- [ ] **M53.9 At a glance for every lesson** (decisions.md row 237). Braising's `glance` rows are the pattern; each lesson's figures taken from its own text, none added.
- [ ] **M53.7 From where you are.** An ingredient line opens its food's entry; In season on Home; the sprig's search finds entries.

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
```
