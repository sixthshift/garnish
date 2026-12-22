// A food's picture against a temp DATA_DIR: uploaded and served from
// images/foods/, and its file gone once no food names it, whichever way it was let go.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { createFood, deleteFood, listFoods, mergeFood, updateFood } from "../../../../../../src/api/rpc/foods";
import { handleGetImage, handleUploadFoodImage } from "../../../../../../src/server/api/images";
import { imageDir } from "../../../../../../src/server/core/images";
import { callServerFn, useTempDataDir } from "../../../../../helpers/server";
import { PNG_BYTES } from "../../../../../helpers/zip";

useTempDataDir();
const JPG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0xff, 0xd9]);

async function upload(id: string, bytes: Uint8Array = PNG_BYTES): Promise<string> {
  const form = new FormData();
  form.set("image", new Blob([bytes as unknown as ArrayBuffer]), "photo");
  const response = await handleUploadFoodImage(new Request(`http://localhost/api/foods/${id}/image`, { method: "POST", body: form }), id);
  expect(response.status).toBe(200);
  return ((await response.json()) as { image: string }).image;
}
const kept = (file: string) => existsSync(join(imageDir("food"), file));

test("an upload is the food's picture, served from its own folder; another replaces it and its file", async () => {
  const food = await callServerFn(createFood, { name: "galangal" });
  const first = await upload(food.id);
  expect(first).toBe(`${food.id}.png`);
  expect(new Uint8Array(await (await handleGetImage("food", first)).arrayBuffer())).toEqual(PNG_BYTES);
  expect((await handleGetImage("recipe", first)).status).toBe(404);

  const second = await upload(food.id, JPG);
  expect((await callServerFn(listFoods, {}))[0]).toMatchObject({ image: second });
  expect(readdirSync(imageDir("food"))).toEqual([second]);
});

test("an unknown food is refused", async () => {
  const id = "99999999-9999-4999-8999-999999999999";
  expect((await handleUploadFoodImage(new Request("http://localhost", { method: "POST", body: new FormData() }), id)).status).toBe(404);
});

test("taking the picture off, or deleting the food, takes its file; any other edit leaves it", async () => {
  const food = await callServerFn(createFood, { name: "galangal" });
  const image = await upload(food.id);
  await callServerFn(updateFood, { id: food.id, aliases: ["laos root"] });
  expect(kept(image)).toBe(true);
  expect(await callServerFn(updateFood, { id: food.id, image: null })).toMatchObject({ image: null });
  expect(kept(image)).toBe(false);

  const again = await upload(food.id);
  await callServerFn(deleteFood, { id: food.id });
  expect(kept(again)).toBe(false);
});

test("a merge keeps one picture: the target's, or the source's when the target has none", async () => {
  const [a, b, c] = [
    await callServerFn(createFood, { name: "a" }),
    await callServerFn(createFood, { name: "b" }),
    await callServerFn(createFood, { name: "c" }),
  ];
  const ofA = await upload(a.id);
  expect(await callServerFn(mergeFood, { sourceId: a.id, targetId: b.id })).toMatchObject({ image: ofA });
  expect(kept(ofA)).toBe(true);
  const ofC = await upload(c.id);
  expect(await callServerFn(mergeFood, { sourceId: c.id, targetId: b.id })).toMatchObject({ image: ofA });
  expect(kept(ofC)).toBe(false);
  expect(kept(ofA)).toBe(true);
});
