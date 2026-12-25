// A definition's picture against a temp DATA_DIR: uploaded and served from
// images/ingredients/, and its file gone once no definition names it, whichever way it was let go.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { createDefinition, deleteDefinition, listDefinitions, mergeDefinition, updateDefinition } from "../../../../../../src/api/rpc/ingredientDefinitions";
import { handleGetImage, handleUploadDefinitionImage } from "../../../../../../src/server/api/images";
import { imageDir } from "../../../../../../src/server/core/images";
import { callServerFn, useTempDataDir } from "../../../../../helpers/server";
import { PNG_BYTES } from "../../../../../helpers/zip";

useTempDataDir();
const JPG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0xff, 0xd9]);

async function upload(id: string, bytes: Uint8Array = PNG_BYTES): Promise<string> {
  const form = new FormData();
  form.set("image", new Blob([bytes as unknown as ArrayBuffer]), "photo");
  const response = await handleUploadDefinitionImage(new Request(`http://localhost/api/ingredients/${id}/image`, { method: "POST", body: form }), id);
  expect(response.status).toBe(200);
  return ((await response.json()) as { image: string }).image;
}
const kept = (file: string) => existsSync(join(imageDir("definition"), file));

test("an upload is the ingredient's picture, served from its own folder; another replaces it and its file", async () => {
  const definition = await callServerFn(createDefinition, { name: "galangal" });
  const first = await upload(definition.id);
  expect(first).toBe(`${definition.id}.png`);
  expect(new Uint8Array(await (await handleGetImage("definition", first)).arrayBuffer())).toEqual(PNG_BYTES);
  expect((await handleGetImage("recipe", first)).status).toBe(404);

  const second = await upload(definition.id, JPG);
  expect((await callServerFn(listDefinitions, {}))[0]).toMatchObject({ image: second });
  expect(readdirSync(imageDir("definition"))).toEqual([second]);
});

test("an unknown ingredient is refused", async () => {
  const id = "99999999-9999-4999-8999-999999999999";
  expect((await handleUploadDefinitionImage(new Request("http://localhost", { method: "POST", body: new FormData() }), id)).status).toBe(404);
});

test("taking the picture off, or deleting the ingredient, takes its file; any other edit leaves it", async () => {
  const definition = await callServerFn(createDefinition, { name: "galangal" });
  const image = await upload(definition.id);
  await callServerFn(updateDefinition, { id: definition.id, aliases: ["laos root"] });
  expect(kept(image)).toBe(true);
  expect(await callServerFn(updateDefinition, { id: definition.id, image: null })).toMatchObject({ image: null });
  expect(kept(image)).toBe(false);

  const again = await upload(definition.id);
  await callServerFn(deleteDefinition, { id: definition.id });
  expect(kept(again)).toBe(false);
});

test("a merge keeps one picture: the target's, or the source's when the target has none", async () => {
  const [a, b, c] = [
    await callServerFn(createDefinition, { name: "a" }),
    await callServerFn(createDefinition, { name: "b" }),
    await callServerFn(createDefinition, { name: "c" }),
  ];
  const ofA = await upload(a.id);
  expect(await callServerFn(mergeDefinition, { sourceId: a.id, targetId: b.id })).toMatchObject({ image: ofA });
  expect(kept(ofA)).toBe(true);
  const ofC = await upload(c.id);
  expect(await callServerFn(mergeDefinition, { sourceId: c.id, targetId: b.id })).toMatchObject({ image: ofA });
  expect(kept(ofC)).toBe(false);
  expect(kept(ofA)).toBe(true);
});
