// The planner repository (M39.2): the guide, which is the house style guide's
// list again — read in position order, edited in place, moved and deleted —
// and nothing else: the meals a week is planned for moved to the proposal
// sheet in M39.7.
import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { aisleRepository } from "../../src/db/models/aisle/repo";
import { foodRepository } from "../../src/db/models/food/repo";
import { type PlannerRepository, plannerRepository } from "../../src/db/models/planner/repo";
import { recipeRepository } from "../../src/db/models/recipe/repo";
import { DEFAULT_PLAN_RULES } from "../../src/domain/plan/planner";
import { recipeInputSchema } from "../../src/domain/recipes/recipe";
import { migratedDb } from "../helpers/db";

let db: Database;
let repo: PlannerRepository;
beforeEach(async () => {
  db = migratedDb();
  repo = plannerRepository(db);
});

test("create appends to the foot, on by default, trimmed, and round-trips through get", () => {
  const first = repo.rules.create({ text: "  Vary the week.  " });
  const second = repo.rules.create({ text: "Two vegetarian dinners a week.", enabled: false });
  expect(first).toMatchObject({ text: "Vary the week.", position: 0, enabled: true });
  expect(second).toMatchObject({ text: "Two vegetarian dinners a week.", position: 1, enabled: false });
  expect(repo.rules.get(first.id)).toEqual(first);
  expect(repo.rules.get("missing")).toBeNull();
  expect(first.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(first.updatedAt).toBe(first.createdAt);
});

test("an explicit position is honoured, list reads in position order, and the next append clears the highest", () => {
  repo.rules.create({ text: "second", position: 2 });
  repo.rules.create({ text: "first", position: 1 });
  expect(repo.rules.list().map((r) => r.text)).toEqual(["first", "second"]);
  expect(repo.rules.create({ text: "third" })).toMatchObject({ position: 3 });
});

test("update edits the text, flips the switch and stamps updated_at; unknown id is null", () => {
  const rule = repo.rules.create({ text: "Favour produce in season." });
  const reworded = repo.rules.update(rule.id, { text: "  Favour produce in season here.  " })!;
  expect(reworded).toMatchObject({ id: rule.id, text: "Favour produce in season here.", enabled: true });
  expect(reworded.updatedAt >= rule.updatedAt).toBe(true);
  expect(reworded.createdAt).toBe(rule.createdAt);

  const off = repo.rules.update(rule.id, { enabled: false })!;
  expect(off).toMatchObject({ text: "Favour produce in season here.", enabled: false });
  expect(repo.rules.update("missing", { enabled: true })).toBeNull();
});

test("remove deletes the row once", () => {
  const rule = repo.rules.create({ text: "Quick weeknights." });
  expect(repo.rules.remove(rule.id)).toBe(true);
  expect(repo.rules.remove(rule.id)).toBe(false);
  expect(repo.rules.list()).toEqual([]);
});

test("reorder sets positions from the given order and returns the guide in it", () => {
  const one = repo.rules.create({ text: "one" });
  const two = repo.rules.create({ text: "two" });
  const three = repo.rules.create({ text: "three" });
  expect(repo.rules.reorder([three.id, one.id, two.id]).map((r) => r.text)).toEqual(["three", "one", "two"]);
  expect(repo.rules.list().map((r) => r.position)).toEqual([0, 1, 2]);
  // An unknown id in the list moves nothing and fails nothing.
  expect(repo.rules.reorder([one.id, "missing", two.id, three.id]).map((r) => r.text)).toEqual(["one", "two", "three"]);
});

test("the meals table is gone: which meals a week plans for is a per-run choice now (M39.7)", () => {
  const tables = db
    .query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table'")
    .all()
    .map((row) => row.name);
  expect(tables).not.toContain("planner_meal");
});

// --- The planner's rules (M54.6, decisions.md rows 264 and 265) -------------

test("plan rules: every type at its default until set, then the row; reorder and reset", () => {
  expect(repo.planRules.list()).toEqual(DEFAULT_PLAN_RULES);
  const capped = repo.planRules.update("cap", { params: { layer: "cuisine", max: 3 } });
  expect(capped.find((r) => r.type === "cap")).toEqual({ type: "cap", params: { layer: "cuisine", max: 3 }, enabled: true, position: 3 });
  const off = repo.planRules.update("season", { enabled: false });
  expect(off.find((r) => r.type === "season")?.enabled).toBe(false);
  expect(off.find((r) => r.type === "cap")?.params).toEqual({ layer: "cuisine", max: 3 });
  const moved = repo.planRules.reorder(["cap", "template"]);
  expect(moved.map((r) => r.type).slice(0, 3)).toEqual(["cap", "template", "recent"]);
  expect(moved.find((r) => r.type === "cap")?.params).toEqual({ layer: "cuisine", max: 3 });
  expect(repo.planRules.reset()).toEqual(DEFAULT_PLAN_RULES);
});

test("plan rules: a stored row that no longer reads is its default, in its place", () => {
  db.run('INSERT INTO plan_rule (type, position, params, enabled) VALUES (\'cap\', 0, \'{"layer":"nonsense","max":2}\', 0)');
  const cap = repo.planRules.list().find((r) => r.type === "cap");
  expect(cap).toEqual({ ...DEFAULT_PLAN_RULES.find((r) => r.type === "cap"), position: 0 });
});

test("the planner's reads of recipes: fresh foods by name, and the day each was added", () => {
  const produce = aisleRepository(db).create({ name: "Fruit & veg" });
  const pantry = aisleRepository(db).create({ name: "Pantry" });
  const coriander = foodRepository(db).create({ name: "coriander", aisleId: produce.id });
  const salt = foodRepository(db).create({ name: "salt", aisleId: pantry.id });
  const line = (food: typeof coriander, text: string) => ({ quantity: null, unit: null, food, note: "", originalText: text, fixed: false });
  const larb = recipeRepository(db).create(
    recipeInputSchema.parse({ name: "Larb", parts: [{ name: "", ingredients: [line(coriander, "coriander"), line(salt, "salt")], steps: [] }] })
  );
  const plain = recipeRepository(db).create(recipeInputSchema.parse({ name: "Plain", parts: [{ name: "", ingredients: [], steps: [] }] }));
  expect(Object.fromEntries(recipeRepository(db).foodsByRecipe(["Fruit & veg"]))).toEqual({ [larb.id]: ["coriander"] });
  expect(Object.fromEntries(recipeRepository(db).foodsByRecipe())).toEqual({ [larb.id]: ["coriander", "salt"] });
  const added = recipeRepository(db).addedOn();
  expect(added.get(plain.id)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});
