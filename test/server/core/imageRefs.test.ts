// Stored image references against a temp DATA_DIR: what a write may name
// (only a bare <uuid>.<ext> that is in its folder), what a backup will open,
// and that a photo file goes once no row names it — and not before.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { createRecipe, deleteRecipe, duplicateRecipe, getRecipe, updateRecipe } from "../../../src/api/rpc/recipes";
import { createTimelineEvent, deleteTimelineEvent } from "../../../src/api/rpc/timeline";
import { backupRepository } from "../../../src/db/models/backup/repo";
import recipes from "../../../src/db/models/recipe/repo";
import timeline from "../../../src/db/models/timeline/repo";
import type { Recipe, RecipeInput } from "../../../src/domain/recipes/recipe";
import { readZip } from "../../../src/lib/zip";
import { handleUploadImage, MAX_UPLOAD_BYTES } from "../../../src/server/api/images";
import { takeBackup } from "../../../src/server/backup/take";
import { getDb } from "../../../src/server/core/db";
import { imageDir } from "../../../src/server/core/images";
import { callServerFn, useTempDataDir } from "../../helpers/server";
import { PNG_BYTES } from "../../helpers/zip";

const tmp = useTempDataDir();

const jpg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0xff, 0xd9]);

/** A file in `kind`'s folder, named for a fresh id: what an upload leaves. */
function storedFile(kind: "recipe" | "step" | "timeline", ext = "png"): string {
  const name = `${crypto.randomUUID()}.${ext}`;
  mkdirSync(imageDir(kind), { recursive: true });
  writeFileSync(join(imageDir(kind), name), PNG_BYTES);
  return name;
}

const exists = (kind: "recipe" | "step" | "timeline", file: string) => existsSync(join(imageDir(kind), file));

function doc(overrides: Partial<RecipeInput> = {}): RecipeInput {
  return {
    name: "Flatbread",
    parts: [{ name: "", ingredients: [{ quantity: 200, note: "flour" }], steps: [{ text: "Mix." }, { text: "Bake." }] }],
    ...overrides,
  };
}

function upload(id: string, bytes: Uint8Array, type = "image/png"): Promise<Response> {
  const form = new FormData();
  form.set("image", new Blob([bytes as unknown as ArrayBuffer], { type }), "photo");
  return handleUploadImage(new Request(`http://localhost/api/recipes/${id}/image`, { method: "POST", body: form }), id);
}

describe("a write names only a stored photo", () => {
  test.each(["../../garnish.db", "../garnish.db", "garnish.db", "images/x.png", `${crypto.randomUUID()}.png`])(
    "a cook-log entry naming %j is refused, and nothing is logged",
    async (image) => {
      const recipe = await callServerFn(createRecipe, doc());
      await expect(callServerFn(createTimelineEvent, { recipeId: recipe.id, event: { occurredOn: "2026-12-01", image } })).rejects.toThrow(
        /not a stored timeline photo/
      );
      expect(timeline.list(recipe.id)).toEqual([]);
    }
  );

  test("a cook-log entry naming a stored photo is logged", async () => {
    const recipe = await callServerFn(createRecipe, doc());
    const image = storedFile("timeline");
    const event = await callServerFn(createTimelineEvent, { recipeId: recipe.id, event: { occurredOn: "2026-12-01", image } });
    expect(event.image).toBe(image);
  });

  test("a recipe or a step naming a path is refused on create and on save", async () => {
    await expect(callServerFn(createRecipe, doc({ image: "../../garnish.db" }))).rejects.toThrow(/not a stored recipe photo/);
    const stepPath = doc();
    stepPath.parts[0]!.steps = [{ text: "Mix.", image: "../../../garnish.db" }];
    await expect(callServerFn(createRecipe, stepPath)).rejects.toThrow(/not a stored step photo/);

    const recipe = await callServerFn(createRecipe, doc());
    await expect(callServerFn(updateRecipe, { id: recipe.id, doc: { ...doc(), image: "../garnish.db" } })).rejects.toThrow(/not a stored recipe photo/);
    // A photo of another folder is not this one's either.
    await expect(callServerFn(updateRecipe, { id: recipe.id, doc: { ...doc(), image: storedFile("step") } })).rejects.toThrow();
    expect((await callServerFn(getRecipe, { slug: recipe.slug })).image).toBeNull();
  });

  test("a save keeps the photo names the recipe already had, even when the file has gone", async () => {
    const recipe = await callServerFn(createRecipe, doc());
    const lost = `${crypto.randomUUID()}.jpg`;
    recipes.ref(recipe.id).setImage(lost);
    const current = await callServerFn(getRecipe, { slug: recipe.slug });
    const saved = await callServerFn(updateRecipe, { id: recipe.id, doc: { ...doc(), image: lost, name: "Flatbread, crisp" } });
    expect(saved.image).toBe(lost);
    expect(current.image).toBe(lost);
  });
});

test("a backup never opens a path outside images/, whatever a row names", async () => {
  const recipe = await callServerFn(createRecipe, doc());
  // As the old createTimelineEvent let in: the row names the database itself.
  const event = timeline.create(recipe.id, { occurredOn: "2026-12-01", message: "", image: "../../garnish.db", servings: null });
  expect(timeline.get(event.id)?.image).toBe("../../garnish.db");
  recipes.ref(recipe.id).setImage("../garnish.db");

  const taken = await takeBackup(backupRepository(getDb()), tmp.dir);
  const names = (await readZip(taken.bytes)).map((entry) => entry.name);
  expect(names).toEqual(["garnish.json", "missing-images.txt"]);
  expect(taken.missingImages.sort()).toEqual(["images/../garnish.db", "images/timeline/../../garnish.db"]);
});

describe("a photo goes once nothing names it", () => {
  test("deleting a recipe deletes its photo, its steps' and its cook log's", async () => {
    const recipeImage = storedFile("recipe");
    const stepImage = storedFile("step");
    const logged = storedFile("timeline");
    const withPhotos = doc({ image: recipeImage });
    withPhotos.parts[0]!.steps = [{ text: "Mix.", image: stepImage }];
    const recipe = await callServerFn(createRecipe, withPhotos);
    await callServerFn(createTimelineEvent, { recipeId: recipe.id, event: { occurredOn: "2026-12-01", image: logged } });

    await callServerFn(deleteRecipe, { id: recipe.id });
    expect(exists("recipe", recipeImage)).toBe(false);
    expect(exists("step", stepImage)).toBe(false);
    expect(exists("timeline", logged)).toBe(false);
  });

  test("deleting a cook-log entry deletes its photo", async () => {
    const recipe = await callServerFn(createRecipe, doc());
    const image = storedFile("timeline");
    const event = await callServerFn(createTimelineEvent, { recipeId: recipe.id, event: { occurredOn: "2026-12-01", image } });
    await callServerFn(deleteTimelineEvent, { id: event.id });
    expect(exists("timeline", image)).toBe(false);
  });

  test("a save that drops a step deletes its photo; a file another recipe still names stays", async () => {
    const shared = storedFile("step");
    const own = storedFile("step");
    const first = doc();
    first.parts[0]!.steps = [
      { text: "Mix.", image: own },
      { text: "Bake.", image: shared },
    ];
    const recipe = await callServerFn(createRecipe, first);
    const other = doc({ name: "Pita" });
    other.parts[0]!.steps = [{ text: "Roll.", image: shared }];
    await callServerFn(createRecipe, other);

    const stored: Recipe = await callServerFn(getRecipe, { slug: recipe.slug });
    const kept = stored.parts[0]!.steps[0]!;
    await callServerFn(updateRecipe, { id: recipe.id, doc: { ...doc(), parts: [{ ...stored.parts[0]!, steps: [kept] }] } });
    expect(exists("step", own)).toBe(true);
    expect(exists("step", shared)).toBe(true);

    await callServerFn(updateRecipe, { id: recipe.id, doc: { ...doc(), parts: [{ ...stored.parts[0]!, steps: [{ ...kept, image: null }] }] } });
    expect(exists("step", own)).toBe(false);
  });

  test("a failed save deletes nothing", async () => {
    const image = storedFile("recipe");
    const recipe = await callServerFn(createRecipe, doc({ image }));
    await expect(callServerFn(updateRecipe, { id: recipe.id, doc: doc(), expectedUpdatedAt: "2000-01-01T00:00:00.000Z" })).rejects.toThrow(/changed elsewhere/);
    expect(exists("recipe", image)).toBe(true);
  });
});

describe("duplicate", () => {
  test("the copy has its own photo files, so replacing the original's leaves the copy's", async () => {
    const original = await callServerFn(createRecipe, doc());
    await upload(original.id, PNG_BYTES);
    const stepImage = storedFile("step");
    const withStep = await callServerFn(getRecipe, { slug: original.slug });
    withStep.parts[0]!.steps[0]!.image = stepImage;
    await callServerFn(updateRecipe, { id: original.id, doc: withStep });

    const copy = await callServerFn(duplicateRecipe, { id: original.id });
    expect(copy.image).toBe(`${copy.id}.png`);
    expect(exists("recipe", copy.image!)).toBe(true);
    const copiedStep = copy.parts[0]!.steps[0]!;
    expect(copiedStep.image).toBe(`${copiedStep.id}.png`);
    expect(exists("step", copiedStep.image!)).toBe(true);

    // A new photo in another format: the original's old file goes, the copy's stays.
    const replaced = await upload(original.id, jpg, "image/jpeg");
    expect(await replaced.json()).toEqual({ image: `${original.id}.jpg` });
    expect(exists("recipe", `${original.id}.png`)).toBe(false);
    expect(exists("recipe", copy.image!)).toBe(true);
  });

  test("a recipe that shares a photo file from before keeps it when the other's is replaced", async () => {
    const original = await callServerFn(createRecipe, doc());
    await upload(original.id, PNG_BYTES);
    const other = await callServerFn(createRecipe, doc({ name: "Pita" }));
    // As a duplicate made before photos were copied: the same file named by both.
    recipes.ref(other.id).setImage(`${original.id}.png`);
    await upload(original.id, jpg, "image/jpeg");
    expect(exists("recipe", `${original.id}.png`)).toBe(true);
  });

  test("the copy keeps each step's title, summary and links", async () => {
    const original = await callServerFn(createRecipe, doc());
    const stored = await callServerFn(getRecipe, { slug: original.slug });
    const row = stored.parts[0]!.ingredients[0]!;
    stored.parts[0]!.steps[0] = { ...stored.parts[0]!.steps[0]!, title: "Make the dough", summary: "It should be soft.", ingredientIds: [row.id] };
    await callServerFn(updateRecipe, { id: original.id, doc: stored });

    const copy = await callServerFn(duplicateRecipe, { id: original.id });
    const step = copy.parts[0]!.steps[0]!;
    expect(step).toMatchObject({ title: "Make the dough", text: "Mix.", summary: "It should be soft." });
    expect(step.ingredientIds).toEqual([copy.parts[0]!.ingredients[0]!.id]);
    expect(copy.parts[0]!.ingredients[0]!.id).not.toBe(row.id);
  });
});

describe("the upload cap", () => {
  test("a body whose Content-Length is over the cap is refused before it is read", async () => {
    const recipe = await callServerFn(createRecipe, doc());
    let pulled = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulled += 1;
        controller.enqueue(new Uint8Array(1024));
      },
    });
    const res = await handleUploadImage(
      new Request(`http://localhost/api/recipes/${recipe.id}/image`, {
        method: "POST",
        body,
        headers: { "content-type": "multipart/form-data; boundary=x", "content-length": String(MAX_UPLOAD_BYTES + 1) },
        duplex: "half",
      } as RequestInit),
      recipe.id
    );
    expect(res.status).toBe(413);
    expect(pulled).toBeLessThanOrEqual(1);
  });

  test("a body with no length is cut off as soon as it passes the cap", async () => {
    const recipe = await callServerFn(createRecipe, doc());
    let sent = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        sent += 1024 * 1024;
        controller.enqueue(new Uint8Array(1024 * 1024));
      },
    });
    const res = await handleUploadImage(
      new Request(`http://localhost/api/recipes/${recipe.id}/image`, {
        method: "POST",
        body,
        headers: { "content-type": "multipart/form-data; boundary=x" },
        duplex: "half",
      } as RequestInit),
      recipe.id
    );
    expect(res.status).toBe(413);
    expect(sent).toBeLessThan(MAX_UPLOAD_BYTES + 4 * 1024 * 1024);
  });
});
