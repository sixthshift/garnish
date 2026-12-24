// The restyle lab's pure half: flags, the recipe rebuilt from the author's parts, and the report. The CLI itself is one wiring block and is not run here.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { databasePath, openDatabase } from "../../../src/db/connection/open";
import { migrate } from "../../../src/db/migrations/migrate";
import aiSettings from "../../../src/db/models/ai/repo";
import { backupRepository } from "../../../src/db/models/backup/repo";
import { recipeRepository } from "../../../src/db/models/recipe/repo";
import { type Recipe, recipeInputSchema } from "../../../src/domain/recipes/recipe";
import { failureLine, labAiSettings, openLabBackup, openLabDb } from "../../../src/server/ai/lab";
import { type RestyleResult, runRestyle } from "../../../src/server/ai/restyle";
import {
  answeredFrom,
  authorRecipe,
  LAB_USAGE,
  onlyPart,
  parseLabFlags,
  questionLines,
  reportLines,
  revisionQuestion,
} from "../../../src/server/ai/restyleLab";
import { RESTYLE_JSON_SCHEMA } from "../../../src/server/ai/restylePrompt";
import { takeBackup } from "../../../src/server/backup/take";
import { fakeAi } from "../../helpers/ai";
import { formedStep, restyledAction, restyledPart } from "../../helpers/restyle";
import { useTempDataDir } from "../../helpers/server";

const step = (id: string, text: string) => ({ id, text, ingredientIds: [], image: null });
const row = (id: string, note = "") => ({ id, quantity: null, unit: null, food: null, note, originalText: id, fixed: false, alternatives: [] });
const recipe = {
  name: "Ragu",
  parts: [
    { id: "p0", name: "", ingredients: [], steps: [] },
    { id: "p1", name: "Full recipe", ingredients: [row("i1", "patted dry")], steps: [step("s1", "Pat beef dry."), step("s2", "Sear beef.")] },
    { id: "p2", name: "To Serve", ingredients: [row("i2")], steps: [step("s3", "Boil pasta.")] },
  ],
} as unknown as Recipe;

describe("parseLabFlags", () => {
  test("a recipe alone asks the default model for the whole recipe, from the live database", () => {
    expect(parseLabFlags(["ragu"], "lite")).toEqual({
      recipe: "ragu",
      part: null,
      models: ["lite"],
      backup: null,
      answerFile: null,
      showPrompt: false,
      showRevision: false,
      ask: true,
    });
  });

  test("reads every flag, and splits the model list", () => {
    expect(parseLabFlags(["--model", "a, b,", "ragu", "--part", "To Serve", "--backup", "b.zip", "--prompt"], "lite")).toEqual({
      recipe: "ragu",
      part: "To Serve",
      models: ["a", "b"],
      backup: "b.zip",
      answerFile: null,
      showPrompt: true,
      showRevision: false,
      ask: true,
    });
  });

  test("--no-ask stops at the prompt, and --answer reads a file, so neither needs a model selected", () => {
    expect(parseLabFlags(["ragu", "--prompt", "--no-ask"], null)).toMatchObject({ showPrompt: true, ask: false, models: [] });
    expect(parseLabFlags(["ragu", "--no-ask"], null).showPrompt).toBe(true);
    expect(parseLabFlags(["ragu", "--answer", "a.json"], null)).toMatchObject({ answerFile: "a.json", ask: true });
    expect(() => parseLabFlags(["ragu"], null)).toThrow(/No Restyle model is selected/);
    expect(() => parseLabFlags(["ragu", "--answer", "a.json", "--model", "a"], null)).toThrow(/in place of a model/);
    expect(() => parseLabFlags(["ragu", "--answer", "a.json", "--no-ask"], null)).toThrow(/in place of a model/);
  });

  test("--revision is over an answer", () => {
    expect(parseLabFlags(["ragu", "--answer", "a.json", "--revision"], null)).toMatchObject({ answerFile: "a.json", showRevision: true });
    expect(() => parseLabFlags(["ragu", "--revision"], "lite")).toThrow(/needs --answer/);
  });

  test("refuses an unknown flag, a flag without a value, two recipes, and no recipe", () => {
    expect(() => parseLabFlags(["ragu", "--loud"], "lite")).toThrow(/Unknown argument --loud/);
    expect(() => parseLabFlags(["ragu", "--part"], "lite")).toThrow(/--part needs a value/);
    expect(() => parseLabFlags(["ragu", "--model", " , "], "lite")).toThrow(/--model needs at least one model/);
    expect(() => parseLabFlags(["ragu", "pie"], "lite")).toThrow(/One recipe at a time/);
    expect(() => parseLabFlags([], "lite")).toThrow(LAB_USAGE);
  });
});

describe("authorRecipe", () => {
  test("a recipe never restyled is already the author's", () => {
    expect(authorRecipe(recipe, null)).toBe(recipe);
  });

  test("a restyled one is rebuilt from the kept parts: their names, their rows with the author's notes, and their steps", () => {
    const rebuilt = authorRecipe(recipe, [
      { name: "Beef", rows: ["i2", "gone"], notes: ["", "?"], steps: [{ title: "", text: "Season beef - pat dry.", summary: "" }] },
      { name: "Pasta", rows: ["i1"], notes: ["whole"], steps: [] },
    ]);
    expect(rebuilt.parts.map((p) => p.name)).toEqual(["Beef", "Pasta"]);
    // A kept row the recipe no longer has is skipped.
    expect(rebuilt.parts.map((p) => p.ingredients.map((r) => [r.id, r.note]))).toEqual([[["i2", ""]], [["i1", "whole"]]]);
    expect(rebuilt.parts[0]!.steps).toEqual([
      { id: "author:0:0", title: "", text: "Season beef - pat dry.", summary: "", ingredientIds: [], image: null, actions: null },
    ]);
  });
});

describe("onlyPart", () => {
  test("null is the whole recipe; a name is that part, case-insensitively; an unknown name says which parts there are", () => {
    expect(onlyPart(recipe, null)).toBe(recipe);
    expect(onlyPart(recipe, "to serve").parts.map((p) => p.id)).toEqual(["p2"]);
    expect(() => onlyPart(recipe, "Sauce")).toThrow(/No part named "Sauce"\. Parts: "", "Full recipe", "To Serve"/);
  });
});

describe("the round trip by hand", () => {
  const answer = JSON.stringify({
    parts: [
      { name: "Full recipe", ingredients: [{ line: 1, note: "patted dry" }], steps: [{ title: "Sear", actions: [{ say: "Pat the beef dry and sear" }] }] },
    ],
    equipment: [],
    keeping: [],
  });
  const words = (text: string) => ({ ...step("s1", text), title: "", summary: "", actions: null });
  const beef = { ...recipe, parts: [{ ...recipe.parts[1]!, steps: [words("Pat beef dry."), words("Sear beef.")] }] } as Recipe;

  test("the question is the prompt and the schema, whole", () => {
    expect(questionLines("Sort it.")).toEqual([
      "===== PROMPT =====",
      "Sort it.",
      "===== JSON SCHEMA OF THE ANSWER =====",
      JSON.stringify(RESTYLE_JSON_SCHEMA),
      "===== END =====",
    ]);
  });

  test("an answer from a file goes through the pass a model's does", async () => {
    const result = await runRestyle(beef, { ai: answeredFrom(answer) });
    expect(result.check.ok).toBe(true);
    expect(result.parts[0]!.steps[0]!.text).toBe("- Pat the beef dry and sear.");
    await expect(runRestyle(beef, { ai: answeredFrom("Sure!") })).rejects.toMatchObject({ kind: "malformed" });
  });

  test("one the check flags is reported with what it would be sent back with, and nothing is asked again", async () => {
    const timed = { parts: [{ ...recipe.parts[1]!, steps: [words("Sear the beef for 3 minutes.")] }] };
    const result = await runRestyle(timed, { ai: answeredFrom(answer) });
    expect(result.revisions).toEqual([
      { problems: [expect.stringContaining("Sear the beef for 3 minutes.")], taken: false, failed: "the answer came from a file." },
    ]);
  });

  test("the revision's question is the one the app sends a model, and there is none over a clean answer", async () => {
    const timed = { parts: [{ ...recipe.parts[1]!, steps: [words("Sear the beef for 3 minutes.")] }] };
    const ai = fakeAi(answer);
    await runRestyle(timed, { ai });
    expect(ai.calls.map((call) => call.schemaName)).toEqual(["restyle", "restyle-revise"]);
    expect(await revisionQuestion(timed, answer)).toBe(ai.calls[1]!.prompt);
    expect(await revisionQuestion(beef, answer)).toBeNull();
  });
});

describe("the report", () => {
  const result: RestyleResult = {
    parts: [restyledPart("", []), restyledPart("Full recipe", ["Pat beef dry and sear."], [0]), restyledPart("To Serve", ["Boil the pasta."], [1])],
    equipment: [],
    keeping: [],
    check: {
      rebuilt: false,
      ok: false,
      missingFacts: ["2"],
      missingFoods: [],
      missingConditions: ["if it looks dry"],
      addedConditions: [],
      addedNumbers: ["1tbsp"],
      droppedWords: ["pooled", "juices"],
      rowMismatch: false,
      missingLines: [],
      issues: [{ kind: "imperial", item: "2 inch", message: "“2 inch” is still imperial." }],
      parts: [],
    },
    revisions: [
      { problems: ["“cilantro” is not the household's word: coriander. Use the household's word."], taken: true },
      { problems: ["“skillet” is not the household's word: frying pan. Use the household's word."], taken: false },
    ],
  };

  test("heads with the model, the time and the verdict, names what changed and the counts, then each non-empty part", () => {
    expect(reportLines("lite", 2.345, recipe, result)).toEqual([
      "## lite  2.3s  check FAILED",
      "   dropped: 2",
      '   lost conditions: "if it looks dry"',
      "   added numbers: 1tbsp",
      "   dropped words: pooled juices",
      "   reads wrong: “2 inch” is still imperial.",
      "   sent back (1) with 1 to fix; the revision was better, and taken:",
      "     - “cilantro” is not the household's word: coriander. Use the household's word.",
      "   sent back (2) with 1 to fix; the revision was no better, and dropped:",
      "     - “skillet” is not the household's word: frying pan. Use the household's word.",
      "   3 -> 3 parts, 3 -> 2 steps",
      "",
      "--- Full recipe  1 line, 1 step",
      "1. Pat beef dry and sear.",
      "",
      "--- To Serve  1 line, 1 step",
      "1. Boil the pasta.",
    ]);
  });

  test("a form is shown as it prints: the banner, the equipment, each step's lines with their notes under them, and the keeping", () => {
    const formed: RestyleResult = {
      parts: [
        {
          name: "Full recipe",
          rows: [0],
          notes: [""],
          steps: [
            formedStep(
              "Braise the beef",
              restyledAction("Cover the pot and braise", {
                heat: "low",
                time: "3 hours",
                wait: "hands-off",
                notes: [
                  { kind: "tip", text: "It can be left longer." },
                  { kind: "warning", text: "Do not lift the lid." },
                ],
              }),
              restyledAction("Shred the beef")
            ),
          ],
        },
      ],
      equipment: ["a Dutch oven, or a casserole", "a trivet"],
      keeping: ["The ragu keeps for 3 days."],
      check: { ...result.check, ok: true, missingFacts: [], missingConditions: [], addedNumbers: [], droppedWords: [], issues: [] },
    };
    expect(reportLines("lite", 1, recipe, formed).slice(2)).toEqual([
      "",
      "Start ahead: cover the pot and braise, 3 hours.",
      "You'll need: a Dutch oven, or a casserole; a trivet",
      "",
      "--- Full recipe  1 line, 1 step",
      "1. Braise the beef",
      "   - Cover the pot and braise over low heat, 3 hours.",
      "       tip: It can be left longer.",
      "       warning: Do not lift the lid.",
      "   - Shred the beef.",
      "",
      "--- Keeping",
      "- The ragu keeps for 3 days.",
    ]);
  });

  test("a passing check is one line before the counts", () => {
    const ok = {
      ...result,
      check: { ...result.check, ok: true, missingFacts: [], missingConditions: [], addedNumbers: [], droppedWords: [], rowMismatch: false, issues: [] },
      revisions: undefined,
    };
    expect(reportLines("lite", 1, recipe, ok)[0]).toBe("## lite  1.0s  check ok");
    expect(reportLines("lite", 1, recipe, ok)[1]).toBe("   3 -> 3 parts, 3 -> 2 steps");
  });

  test("a failure is one line with the message", () => {
    expect(failureLine("lite", 60, new Error("The model took too long to answer."))).toBe("## lite  60.0s  FAILED: The model took too long to answer.");
    expect(failureLine("lite", 0.5, "boom")).toBe("## lite  0.5s  FAILED: boom");
  });
});

describe("openLabBackup", () => {
  test("a backup is read into memory, its recipes there to try", async () => {
    const dir = mkdtempSync(join(tmpdir(), "garnish-lab-"));
    const source = openDatabase(":memory:");
    try {
      migrate(source);
      recipeRepository(source).create(recipeInputSchema.parse({ name: "Ragu", parts: [{ steps: [{ text: "Sear the beef." }] }] }));
      const { bytes } = await takeBackup(backupRepository(source), dir);
      const file = join(dir, "backup.zip");
      await Bun.write(file, bytes);
      const db = await openLabBackup(file);
      expect(recipeRepository(db).get("ragu")!.parts[0]!.steps[0]!.text).toBe("Sear the beef.");
      db.close();
      await Bun.write(file, "not a backup");
      await expect(openLabBackup(file)).rejects.toThrow(/could not be read/);
    } finally {
      source.close();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("openLabDb", () => {
  test("read-only, the lab can read the household's database and cannot write to it", async () => {
    const dir = mkdtempSync(join(tmpdir(), "garnish-lab-"));
    const before = process.env.DATA_DIR;
    process.env.DATA_DIR = dir;
    try {
      const live = openDatabase(databasePath(dir));
      live.exec("CREATE TABLE note (text TEXT)");
      live.exec("INSERT INTO note VALUES ('kept')");
      live.close();

      const db = await openLabDb(LAB_USAGE, { readonly: true });
      expect(db.query<{ text: string }, []>("SELECT text FROM note").all()).toEqual([{ text: "kept" }]);
      expect(() => db.exec("INSERT INTO note VALUES ('written')")).toThrow(/readonly/i);
      db.close();
    } finally {
      if (before === undefined) delete process.env.DATA_DIR;
      else process.env.DATA_DIR = before;
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("labAiSettings", () => {
  useTempDataDir();

  test("reads the provider and each use's model from the household's database, and none of either when nothing is saved", async () => {
    // The app's handle makes the database the lab then opens read-only.
    expect(aiSettings.connection()).toBeNull();
    expect(await labAiSettings()).toMatchObject({ connection: null });

    aiSettings.connect({ baseUrl: "http://ollama.lan:11434/v1", apiKey: "ollama" });
    aiSettings.choose("restyle", "big-model");
    const settings = await labAiSettings();
    expect(settings.connection).toEqual({ baseUrl: "http://ollama.lan:11434/v1", apiKey: "ollama" });
    expect([settings.model("restyle"), settings.model("cook")]).toEqual(["big-model", null]);
  });
});
