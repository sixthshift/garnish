import { isNotFound } from "@tanstack/react-router";
import { expect, test } from "vitest";
import { createAisle } from "../../../src/api/rpc/aisles";
import {
  createDefinition,
  definitionForRecipe,
  deleteDefinition,
  listDefinitions,
  mergeDefinition,
  updateDefinition,
  usingDefinition,
} from "../../../src/api/rpc/ingredientDefinitions";
import { createRecipe } from "../../../src/api/rpc/recipes";
import unitRepo from "../../../src/db/models/unit/repo";
import { recipeInputSchema } from "../../../src/domain/recipes/recipe";
import type { NotFoundData } from "../../../src/server/core/fn";
import { callServerFn, useTempDataDir } from "../../helpers/server";

useTempDataDir();

const MISSING = "00000000-0000-4000-8000-000000000000";

test("create applies defaults; list is by name and filters on q", async () => {
  const butter = await callServerFn(createDefinition, { name: " Butter " });
  expect(butter).toMatchObject({ name: "Butter", pluralName: null, aliases: [], aisleId: null, recipeId: null, checkIn: null, lastGotAt: null });
  await callServerFn(createDefinition, { name: "peanut butter", aliases: ["pb"], checkIn: "never" });
  await callServerFn(createDefinition, { name: "salt" });

  expect((await callServerFn(listDefinitions, {})).map((f) => f.name)).toEqual(["Butter", "peanut butter", "salt"]);
  expect((await callServerFn(listDefinitions, { q: "BUTT" })).map((f) => f.name)).toEqual(["Butter", "peanut butter"]);
  expect(await callServerFn(listDefinitions, { q: "nothing" })).toEqual([]);
});

test("update merges a patch and keeps untouched fields", async () => {
  const dairy = await callServerFn(createAisle, { name: "Dairy" });
  const definition = await callServerFn(createDefinition, { name: "milk", pluralName: "milks" });
  const updated = await callServerFn(updateDefinition, { id: definition.id, aisleId: dairy.id, checkIn: "never" });
  expect(updated).toEqual({ ...definition, aisleId: dairy.id, checkIn: "never", lastGotAt: null });
  expect(await callServerFn(updateDefinition, { id: definition.id, name: "Full cream milk" })).toMatchObject({ name: "Full cream milk", pluralName: "milks" });
});

test("update and delete of an unknown id are not-found errors", async () => {
  const caught = await callServerFn(updateDefinition, { id: MISSING, name: "x" }).catch((e: unknown) => e);
  expect(isNotFound(caught)).toBe(true);
  expect((caught as { data: NotFoundData }).data).toMatchObject({ entity: "definition", id: MISSING });
  const gone = await callServerFn(deleteDefinition, { id: MISSING }).catch((e: unknown) => e);
  expect(isNotFound(gone)).toBe(true);
});

test("delete returns the removed row and the list no longer has it", async () => {
  const definition = await callServerFn(createDefinition, { name: "sugar" });
  expect(await callServerFn(deleteDefinition, { id: definition.id })).toEqual(definition);
  expect(await callServerFn(listDefinitions, {})).toEqual([]);
});

test("validation rejects a blank name and wrong types before the handler", async () => {
  await expect(callServerFn(createDefinition, { name: "   " })).rejects.toThrow(/too_small|at least 1/);
  await expect(callServerFn(createDefinition, { name: "x", aliases: "pb" } as never)).rejects.toThrow(/expected array/);
});

test("usingDefinition lists the recipes with a line of that ingredient", async () => {
  const butter = await callServerFn(createDefinition, { name: "butter" });
  await callServerFn(createRecipe, recipeInputSchema.parse({ name: "Toast", parts: [{ name: "", ingredients: [{ definition: butter }], steps: [] }] }));
  expect((await callServerFn(usingDefinition, { id: butter.id })).map((r) => r.name)).toEqual(["Toast"]);

  const salt = await callServerFn(createDefinition, { name: "salt" });
  expect(await callServerFn(usingDefinition, { id: salt.id })).toEqual([]);
});

test("mergeDefinition repoints ingredients to the target, deletes the source, and drops it from the list", async () => {
  const butter = await callServerFn(createDefinition, { name: "butter" });
  const unsalted = await callServerFn(createDefinition, { name: "unsalted butter" });
  await callServerFn(createRecipe, recipeInputSchema.parse({ name: "Shortbread", parts: [{ name: "", ingredients: [{ definition: unsalted }], steps: [] }] }));

  const merged = await callServerFn(mergeDefinition, { sourceId: unsalted.id, targetId: butter.id });
  expect(merged).toEqual({ ...butter, aliases: ["unsalted butter"] });
  expect((await callServerFn(listDefinitions, {})).map((f) => f.name)).toEqual(["butter"]);
  expect((await callServerFn(usingDefinition, { id: butter.id })).map((r) => r.name)).toEqual(["Shortbread"]);
});

test("mergeDefinition is not-found when either id is unknown", async () => {
  const butter = await callServerFn(createDefinition, { name: "butter" });
  const missingSource = await callServerFn(mergeDefinition, { sourceId: MISSING, targetId: butter.id }).catch((e: unknown) => e);
  expect(isNotFound(missingSource)).toBe(true);
  expect((missingSource as { data: NotFoundData }).data).toMatchObject({ entity: "definition", id: MISSING });

  const missingTarget = await callServerFn(mergeDefinition, { sourceId: butter.id, targetId: MISSING }).catch((e: unknown) => e);
  expect(isNotFound(missingTarget)).toBe(true);
  expect((missingTarget as { data: NotFoundData }).data).toMatchObject({ entity: "definition", id: MISSING });
});

// --- Conversions (M32.1) --------------------------------

test("updateDefinition carries conversions beside the other fields, and omitting them keeps them", async () => {
  const cup = unitRepo.findOrCreate("cup");
  const gram = unitRepo.findOrCreate("gram");
  const flour = await callServerFn(createDefinition, {
    name: "conversion flour",
    conversions: [{ unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 125 }],
  });
  expect(flour.conversions).toHaveLength(1);

  const renamed = await callServerFn(updateDefinition, { id: flour.id, name: "Conversion flour" });
  expect(renamed.name).toBe("Conversion flour");
  expect(renamed.conversions).toEqual(flour.conversions);

  const changed = await callServerFn(updateDefinition, { id: flour.id, conversions: [{ unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 120 }] });
  expect(changed.conversions.map((c) => c.toQuantity)).toEqual([120]);
});

test("conversions validation: positive amounts, two different units, and a known ingredient", async () => {
  const cup = unitRepo.findOrCreate("cup");
  const gram = unitRepo.findOrCreate("gram");
  const flour = await callServerFn(createDefinition, { name: "validation flour" });

  await expect(
    callServerFn(updateDefinition, { id: flour.id, conversions: [{ unitId: cup.id, quantity: 0, toUnitId: gram.id, toQuantity: 125 }] })
  ).rejects.toThrow(/greater than 0|too_small/);
  await expect(
    callServerFn(updateDefinition, { id: flour.id, conversions: [{ unitId: cup.id, quantity: 1, toUnitId: cup.id, toQuantity: 1 }] })
  ).rejects.toThrow(/two different units/);

  const missing = await callServerFn(updateDefinition, { id: MISSING, conversions: [] }).catch((e: unknown) => e);
  expect(isNotFound(missing)).toBe(true);
});

test("definitionForRecipe creates an ingredient of the recipe's name linked back to it, and is idempotent", async () => {
  const recipe = await callServerFn(createRecipe, recipeInputSchema.parse({ name: "Sweet pastry", parts: [{ name: "" }] }));
  const definition = await callServerFn(definitionForRecipe, { recipeId: recipe.id });
  // Named as definitions are, in lower case, not as the recipe's title is.
  expect(definition).toMatchObject({ name: "sweet pastry", recipeId: recipe.id });

  // Again: the same definition, not a second one.
  expect(await callServerFn(definitionForRecipe, { recipeId: recipe.id })).toEqual(definition);
  expect((await callServerFn(listDefinitions, { q: "Sweet pastry" })).length).toBe(1);
});

test("definitionForRecipe links an existing ingredient of that name rather than creating another", async () => {
  const recipe = await callServerFn(createRecipe, recipeInputSchema.parse({ name: "Hollandaise", parts: [{ name: "" }] }));
  const existing = await callServerFn(createDefinition, { name: "hollandaise" });
  const linked = await callServerFn(definitionForRecipe, { recipeId: recipe.id });
  expect(linked.id).toBe(existing.id);
  expect(linked.recipeId).toBe(recipe.id);
});

test("definitionForRecipe on an unknown recipe is a not-found error", async () => {
  const caught = await callServerFn(definitionForRecipe, { recipeId: MISSING }).catch((e: unknown) => e);
  expect(isNotFound(caught)).toBe(true);
  expect((caught as { data: NotFoundData }).data).toMatchObject({ entity: "recipe", id: MISSING });
});
