// What a delete in Settings says it will touch.
import { describe, expect, test } from "vitest";
import { dedupeSummaries, definitionsLabel, unitsLabel } from "../../../../../src/app/features/settings/components/settingsLabels";
import type { RecipeSummary } from "../../../../../src/domain/recipes/recipe";
import type { IngredientDefinitionRow, Unit } from "../../../../../src/domain/recipes/reference";
import { makeDefinitionRow, makeSummary, makeUnit } from "../../../../helpers/recipe";

function summary(id: string, name: string): RecipeSummary {
  return makeSummary({ id, slug: name.toLowerCase(), name });
}

function definition(id: string, name: string): IngredientDefinitionRow {
  return makeDefinitionRow(name, { id });
}

function unit(id: string, name: string): Unit {
  return makeUnit(name, { id });
}

describe("dedupeSummaries", () => {
  test("keeps the first occurrence across several lists, dropping later duplicates", () => {
    const shortbread = summary("r1", "Shortbread");
    const toast = summary("r2", "Toast");
    expect(dedupeSummaries([[shortbread, toast], [toast], []])).toEqual([shortbread, toast]);
  });

  test("empty lists give an empty result", () => {
    expect(dedupeSummaries([[], []])).toEqual([]);
    expect(dedupeSummaries([])).toEqual([]);
  });
});

describe("definitionsLabel", () => {
  test("names the single row, or counts several", () => {
    expect(definitionsLabel([definition("f1", "Butter")])).toBe("Butter");
    expect(definitionsLabel([definition("f1", "Butter"), definition("f2", "Salt")])).toBe("2 ingredients");
  });
});

describe("unitsLabel", () => {
  test("names the single row, or counts several", () => {
    expect(unitsLabel([unit("u1", "gram")])).toBe("gram");
    expect(unitsLabel([unit("u1", "gram"), unit("u2", "cup")])).toBe("2 units");
  });
});
