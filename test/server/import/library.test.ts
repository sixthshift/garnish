// A whole Mealie or Tandoor export brought in from Settings › Backup: every recipe
// saved without a review, definitions matched or made, recipes already here skipped, nested Tandoor recipes linked.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import definitions from "../../../src/db/models/ingredientDefinition/repo";
import recipes from "../../../src/db/models/recipe/repo";
import units from "../../../src/db/models/unit/repo";
import { type FileRecipe, IMPORT_FIELD, Importer } from "../../../src/domain/recipes/import";
import { handleImportLibrary } from "../../../src/server/api/importFile";
import { checkLibrary, childrenFirst, importLibrary } from "../../../src/server/import/library";
import { useTempDataDir } from "../../helpers/server";
import { makeZip, PNG_BYTES } from "../../helpers/zip";

useTempDataDir();

const FIXTURES = join(import.meta.dirname, "../../fixtures");
const unreachable = () => Promise.reject(new Error("not reached"));
const files = new Importer({ fetchPage: unreachable, model: unreachable });
const read = (name: string, bytes: Uint8Array) => files.import({ kind: "file", file: { name, bytes } });

/** A Mealie backup of the lemon tart, with its picture, and a pancake recipe. */
async function mealieBackup(): Promise<Uint8Array> {
  const tart = JSON.parse(readFileSync(join(FIXTURES, "mealie/lemon-tart.json"), "utf8")) as { id: string; name: string };
  return makeZip([
    { name: "database.json", bytes: new TextEncoder().encode(JSON.stringify({ recipes: [tart, { ...tart, id: "other", name: "Pancakes", orgURL: "" }] })) },
    { name: `data/recipes/${tart.id}/images/original.png`, bytes: PNG_BYTES },
  ]);
}

/** Tandoor's tart, which nests the curd, listed before the curd. */
function tandoorExport(): Promise<FileRecipe[]> {
  const one = (name: string) => JSON.parse(readFileSync(join(FIXTURES, "tandoor", name), "utf8")) as unknown;
  return read("tandoor.json", new TextEncoder().encode(JSON.stringify([one("lemon-tart.json"), one("lemon-curd.json")])));
}

test("every recipe is saved, its ingredients made once and its picture kept", async () => {
  const found = await read("backup.zip", await mealieBackup());
  const report = await importLibrary(found);

  expect(report.imported.map((recipe) => recipe.name)).toEqual(["Lemon tart", "Pancakes"]);
  expect(report.skipped).toEqual([]);
  expect(report.failed).toEqual([]);
  expect(report.definitionsCreated).toBeGreaterThan(0);

  const tart = recipes.get(report.imported[0]!.slug)!;
  expect(tart.image).toMatch(/\.png$/);
  // A definition the export names is made, and its rows point at it rather than standing as text.
  const rows = tart.parts.flatMap((part) => part.ingredients);
  expect(rows.some((row) => row.definition !== null)).toBe(true);
  // The second recipe found the first's definitions: none of them twice.
  const names = definitions.list().map((definition) => definition.name.toLowerCase());
  expect(new Set(names).size).toBe(names.length);
});

test("a second run adds nothing: what is here is left alone", async () => {
  const found = await read("backup.zip", await mealieBackup());
  await importLibrary(found);
  const before = definitions.list().length;
  const unitsBefore = units.list().length;
  const recipesBefore = recipes.query().length;

  expect(checkLibrary(found)).toMatchObject({ recipes: 2, alreadyHere: 2 });
  const again = await importLibrary(found);
  expect(again.imported).toEqual([]);
  expect(again.skipped.map((recipe) => recipe.name)).toEqual(["Lemon tart", "Pancakes"]);
  expect(again.definitionsCreated).toBe(0);
  expect(again.unitsCreated).toBe(0);
  expect(definitions.list()).toHaveLength(before);
  expect(units.list()).toHaveLength(unitsBefore);
  expect(recipes.query()).toHaveLength(recipesBefore);
});

test("a nested Tandoor recipe is saved first, and the parent's row is the ingredient that is that recipe", async () => {
  const found = await tandoorExport();
  expect(childrenFirst(found).map((recipe) => recipe.name)).toEqual(["Lemon curd", "Lemon tart"]);

  const report = await importLibrary(found);
  expect(report.imported.map((recipe) => recipe.name)).toEqual(["Lemon curd", "Lemon tart"]);
  const curd = recipes.get(report.imported[0]!.slug)!;
  const tart = recipes.get(report.imported[1]!.slug)!;
  const curdRow = tart.parts.flatMap((part) => part.ingredients).find((row) => row.definition?.name.toLowerCase() === "lemon curd");
  expect(curdRow?.definition?.recipeId).toBe(curd.id);
});

test("the route's check counts and writes nothing; without it, it imports", async () => {
  const upload = async (url: string) => {
    const form = new FormData();
    form.append(IMPORT_FIELD, new File([(await mealieBackup()) as BlobPart], "backup.zip", { type: "application/zip" }));
    return handleImportLibrary(new Request(url, { method: "POST", body: form }));
  };

  const checked = await upload("http://localhost/api/import/library?check=1");
  expect(await checked.json()).toEqual({ recipes: 2, alreadyHere: 0, names: ["Lemon tart", "Pancakes"] });
  expect(recipes.query()).toHaveLength(0);

  const done = await upload("http://localhost/api/import/library");
  expect(done.status).toBe(200);
  expect(((await done.json()) as { imported: unknown[] }).imported).toHaveLength(2);
  expect(recipes.query()).toHaveLength(2);
});
