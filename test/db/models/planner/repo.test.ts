// The planner repository: the rules, one row
// a type, a type with no row its default; and the recipe reads the planner
// makes. The planner guide's statements went with the model's planner.
import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { aisleRepository } from "../../../../src/db/models/aisle/repo";
import { definitionRepository } from "../../../../src/db/models/ingredientDefinition/repo";
import { type PlannerRepository, plannerRepository } from "../../../../src/db/models/planner/repo";
import { recipeRepository } from "../../../../src/db/models/recipe/repo";
import { DEFAULT_PLAN_RULES } from "../../../../src/domain/plan/planner";
import { recipeInputSchema } from "../../../../src/domain/recipes/recipe";
import { migratedDb } from "../../../helpers/db";

let db: Database;
let repo: PlannerRepository;
beforeEach(async () => {
  db = migratedDb();
  repo = plannerRepository(db);
});

// --- The planner's rules (M54.6) -------------

test("plan rules: every type at its default until set, then the row; reorder and reset", () => {
  expect(repo.planRules.list()).toEqual(DEFAULT_PLAN_RULES);
  const capped = repo.planRules.update("cap", { params: { limits: [{ layer: "cuisine", values: [], max: 3, points: -500, enabled: true }] } });
  expect(capped.find((r) => r.type === "cap")).toEqual({
    type: "cap",
    params: { limits: [{ layer: "cuisine", values: [], max: 3, points: -500, enabled: true }] },
    enabled: true,
    position: 3,
  });
  const off = repo.planRules.update("season", { enabled: false });
  expect(off.find((r) => r.type === "season")?.enabled).toBe(false);
  expect(off.find((r) => r.type === "cap")?.params).toEqual({ limits: [{ layer: "cuisine", values: [], max: 3, points: -500, enabled: true }] });
  const moved = repo.planRules.reorder(["cap", "template"]);
  expect(moved.map((r) => r.type).slice(0, 3)).toEqual(["cap", "template", "recent"]);
  expect(moved.find((r) => r.type === "cap")?.params).toEqual({ limits: [{ layer: "cuisine", values: [], max: 3, points: -500, enabled: true }] });
  expect(repo.planRules.reset()).toEqual(DEFAULT_PLAN_RULES);
});

test("plan rules: a row stored before rules had points when broken reads with the type's default, its own settings kept", () => {
  db.run('INSERT INTO plan_rule (type, position, params, enabled) VALUES (\'cap\', 3, \'{"layer":"cuisine","max":1}\', 1)');
  // Read as a list of one limit, its points the default.
  expect(repo.planRules.list().find((r) => r.type === "cap")?.params).toEqual({
    limits: [{ layer: "cuisine", values: [], max: 1, points: -500, enabled: true }],
  });
});

test("plan rules: a stored row whose settings no longer read takes the default settings, keeping its switch and place", () => {
  db.run('INSERT INTO plan_rule (type, position, params, enabled) VALUES (\'cap\', 0, \'{"layer":"nonsense","max":2}\', 0)');
  const cap = repo.planRules.list().find((r) => r.type === "cap");
  // Its settings go back to the default; its switch and its place are kept.
  expect(cap).toEqual({ ...DEFAULT_PLAN_RULES.find((r) => r.type === "cap"), enabled: false, position: 0 });
});

test("the planner's reads of recipes: fresh ingredients by name, and the day each was added", () => {
  const produce = aisleRepository(db).create({ name: "Fruit & veg" });
  const pantry = aisleRepository(db).create({ name: "Pantry" });
  const coriander = definitionRepository(db).create({ name: "coriander", aisleId: produce.id });
  const salt = definitionRepository(db).create({ name: "salt", aisleId: pantry.id });
  const line = (definition: typeof coriander, text: string) => ({ quantity: null, unit: null, definition, note: "", originalText: text, fixed: false });
  const larb = recipeRepository(db).create(
    recipeInputSchema.parse({ name: "Larb", parts: [{ name: "", ingredients: [line(coriander, "coriander"), line(salt, "salt")], steps: [] }] })
  );
  const plain = recipeRepository(db).create(recipeInputSchema.parse({ name: "Plain", parts: [{ name: "", ingredients: [], steps: [] }] }));
  expect(Object.fromEntries(recipeRepository(db).definitionsByRecipe(["Fruit & veg"]))).toEqual({ [larb.id]: ["coriander"] });
  expect(Object.fromEntries(recipeRepository(db).definitionsByRecipe())).toEqual({ [larb.id]: ["coriander", "salt"] });
  const added = recipeRepository(db).addedOn();
  expect(added.get(plain.id)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});
