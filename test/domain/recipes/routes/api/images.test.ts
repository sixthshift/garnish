// The photo routes of a recipe, a step and a cook against a temp DATA_DIR. What
// each owner's photo does is one table: upload then fetch returns the same
// bytes from its own folder, replacement drops the old extension, an unknown
// owner is refused. The upload's own checks (a bad file, a bad name) and the
// ETag are one handler's for every kind, so they are asked of a recipe's alone.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import type { ImageKind } from "../../../../../src/app/features/settings/model/backup";
import { recipeRepository } from "../../../../../src/db/models/recipe/repo";
import { timelineRepository } from "../../../../../src/db/models/timeline/repo";
import { type Recipe, recipeInputSchema } from "../../../../../src/domain/recipes/recipe";
import { getImageRoute, uploadImageRoute } from "../../../../../src/domain/recipes/routes/api/images";
import { getStepImageRoute, uploadStepImageRoute } from "../../../../../src/domain/recipes/routes/api/stepImages";
import { getTimelineImageRoute, uploadTimelineImageRoute } from "../../../../../src/domain/recipes/routes/api/timelineImages";
import { handleGetImage, handleUploadImage, handleUploadStepImage, handleUploadTimelineImage } from "../../../../../src/server/api/images";
import { getDb } from "../../../../../src/server/core/db";
import { JPG, PNG } from "../../../../helpers/images";
import { handlersOf } from "../../../../helpers/routes";
import { useTempDataDir } from "../../../../helpers/server";

const tmp = useTempDataDir();

const missing = "99999999-9999-4999-8999-999999999999";

const recipes = () => recipeRepository(getDb());
const timeline = () => timelineRepository(getDb());

const newRecipe = (): Recipe => recipes().create(recipeInputSchema.parse({ name: "Flatbread", parts: [{ steps: [{ text: "Knead it." }] }] }));
const createRecipe = async () => newRecipe().id;
const stepIdOf = (recipe: Recipe) => recipe.parts[0]!.steps[0]!.id;

/** The multipart body an upload sends; no file at all for null. */
function body(bytes: BodyInit | null, field = "image", type = "image/png", name = "photo.png"): FormData {
  const form = new FormData();
  if (bytes !== null) form.set(field, new Blob([bytes as ArrayBuffer], { type }), name);
  return form;
}
const post = (path: string, form: FormData) => new Request(`http://localhost${path}`, { method: "POST", body: form });

const upload = (id: string, ...file: Parameters<typeof body>) => handleUploadImage(post(`/api/recipes/${id}/image`, body(...file)), id);

const bytesOf = async (res: Response) => new Uint8Array(await res.arrayBuffer());

/** Something with a photo: the ids its upload address carries, the one its file is named for last. */
type Owner = { ids: string[]; image: () => string | null | undefined };

type Kind = {
  kind: ImageKind;
  folder: string;
  create: () => Owner;
  upload: (ids: string[], form: FormData) => Promise<Response>;
  path: (ids: string[]) => string;
  params: (ids: string[]) => Record<string, string>;
  url: string;
  routes: { post: Parameters<typeof handlersOf>[0]; get: Parameters<typeof handlersOf>[0] };
  /** The other kinds' addresses, which must not serve this one's file. */
  others: ImageKind[];
};

const recipePath = ([id]: string[]) => `/api/recipes/${id}/image`;
const stepPath = ([id, stepId]: string[]) => `/api/recipes/${id}/steps/${stepId}/image`;
const cookPath = ([id]: string[]) => `/api/timeline/${id}/image`;

const kinds: Kind[] = [
  {
    kind: "recipe",
    folder: "images",
    create: () => {
      const { id } = newRecipe();
      return { ids: [id], image: () => recipes().getById(id)?.image };
    },
    path: recipePath,
    upload: (ids, form) => handleUploadImage(post(recipePath(ids), form), ids[0]!),
    params: ([id]) => ({ id: id! }),
    url: "/api/images",
    routes: { post: uploadImageRoute, get: getImageRoute },
    others: ["step", "timeline"],
  },
  {
    kind: "step",
    folder: "images/steps",
    create: () => {
      const recipe = newRecipe();
      return { ids: [recipe.id, stepIdOf(recipe)], image: () => recipes().getById(recipe.id)?.parts[0]!.steps[0]!.image };
    },
    path: stepPath,
    upload: (ids, form) => handleUploadStepImage(post(stepPath(ids), form), ids[0]!, ids[1]!),
    params: ([id, stepId]) => ({ id: id!, stepId: stepId! }),
    url: "/api/images/steps",
    routes: { post: uploadStepImageRoute, get: getStepImageRoute },
    others: ["recipe", "timeline"],
  },
  {
    kind: "timeline",
    folder: "images/timeline",
    create: () => {
      const { id } = timeline().create(newRecipe().id, { occurredOn: "2026-09-11", message: "", image: null, servings: null });
      return { ids: [id], image: () => timeline().get(id)?.image };
    },
    path: cookPath,
    upload: (ids, form) => handleUploadTimelineImage(post(cookPath(ids), form), ids[0]!),
    params: ([id]) => ({ id: id! }),
    url: "/api/images/timeline",
    routes: { post: uploadTimelineImageRoute, get: getTimelineImageRoute },
    others: ["recipe", "step"],
  },
];

describe.each(kinds)("a $kind's photo", ({ kind, folder, create, upload, path, params, url, routes, others }) => {
  const dir = () => join(tmp.dir, folder);

  test("upload then GET returns the same bytes with the image content type, and its owner points at the file", async () => {
    const { ids, image } = create();
    const file = `${ids.at(-1)}.png`;
    const posted = await upload(ids, body(PNG));
    expect(posted.status).toBe(200);
    expect(await posted.json()).toEqual({ image: file });

    const got = await handleGetImage(kind, file);
    expect(got.status).toBe(200);
    expect(got.headers.get("content-type")).toBe("image/png");
    expect(got.headers.get("content-length")).toBe(String(PNG.length));
    expect(await bytesOf(got)).toEqual(PNG);

    expect(existsSync(join(dir(), file))).toBe(true);
    expect(image()).toBe(file);
    for (const other of others) expect((await handleGetImage(other, file)).status, other).toBe(404);
  });

  test("uploading a different format replaces the file and the stored name", async () => {
    const { ids, image } = create();
    const id = ids.at(-1);
    await upload(ids, body(PNG));
    const replaced = await upload(ids, body(JPG, "image", "image/jpeg", "photo.jpg"));
    expect(await replaced.json()).toEqual({ image: `${id}.jpg` });

    expect(readdirSync(dir())).toEqual([`${id}.jpg`]);
    expect((await handleGetImage(kind, `${id}.png`)).status).toBe(404);
    const got = await handleGetImage(kind, `${id}.jpg`);
    expect(got.headers.get("content-type")).toBe("image/jpeg");
    expect(await bytesOf(got)).toEqual(JPG);
    expect(image()).toBe(`${id}.jpg`);
  });

  test("an unknown owner is 404 and nothing is written", async () => {
    const { ids } = create();
    for (const unknown of [missing, "not-a-uuid"]) {
      expect((await upload([...ids.slice(0, -1), unknown], body(PNG))).status, unknown).toBe(404);
    }
    expect(existsSync(dir())).toBe(false);
  });

  test("routes wire POST and GET to the handlers with their path params", async () => {
    const { ids } = create();
    const file = `${ids.at(-1)}.png`;
    expect(handlersOf(routes.post).GET).toBeUndefined();
    expect(handlersOf(routes.get).POST).toBeUndefined();

    const posted = await handlersOf(routes.post).POST!({ request: post(path(ids), body(PNG)), params: params(ids) });
    expect(await posted.json()).toEqual({ image: file });

    const got = await handlersOf(routes.get).GET!({ request: new Request(`http://localhost${url}/${file}`), params: { file } });
    expect(await bytesOf(got)).toEqual(PNG);
  });
});

test("a step's photo survives a save, because the document carries it", async () => {
  const recipe = newRecipe();
  const stepId = stepIdOf(recipe);
  await handleUploadStepImage(post(stepPath([recipe.id, stepId]), body(PNG)), recipe.id, stepId);

  const stored = recipes().getById(recipe.id)!;
  recipes()
    .ref(recipe.id)
    .replace(recipeInputSchema.parse({ ...stored, name: "Flatbread, again" }));

  expect(recipes().getById(recipe.id)?.parts[0]!.steps[0]!.image).toBe(`${stepId}.png`);
});

test("a step of another recipe, or of none, is 404 and nothing is written", async () => {
  const stepId = stepIdOf(newRecipe());
  for (const recipeId of [missing, newRecipe().id]) {
    expect((await handleUploadStepImage(post(stepPath([recipeId, stepId]), body(PNG)), recipeId, stepId)).status).toBe(404);
  }
  expect(existsSync(join(tmp.dir, "images/steps"))).toBe(false);
});

test("an unchanged image answers its ETag with a bodiless 304, and a replaced one does not", async () => {
  const id = await createRecipe();
  await upload(id, PNG);
  const get = (etag?: string) =>
    handleGetImage("recipe", `${id}.png`, new Request(`http://localhost/api/images/${id}.png`, { headers: etag ? { "if-none-match": etag } : {} }));

  const first = await get();
  const etag = first.headers.get("etag");
  expect(etag).toMatch(/^W\/".+"$/);
  expect(first.headers.get("cache-control")).toBe("private, max-age=0, must-revalidate");

  const again = await get(etag ?? "");
  expect(again.status).toBe(304);
  expect(again.headers.get("etag")).toBe(etag);
  expect(await again.text()).toBe("");

  // A different image under the same name: different size, so a different tag and the new bytes.
  await upload(id, Uint8Array.from([...PNG, 0]));
  const replaced = await get(etag ?? "");
  expect(replaced.status).toBe(200);
  expect(replaced.headers.get("etag")).not.toBe(etag);
});

test("the format comes from the bytes, not the declared type or file name", async () => {
  const id = await createRecipe();
  const res = await upload(id, JPG, "image", "image/png", "photo.png");
  expect(await res.json()).toEqual({ image: `${id}.jpg` });
});

test.each([
  ["no file field", (id: string) => upload(id, null)],
  ["wrong field name", (id: string) => upload(id, PNG, "photo")],
  ["empty file", (id: string) => upload(id, new Uint8Array())],
  ["not an image", (id: string) => upload(id, new TextEncoder().encode("<svg/>"), "image", "image/svg+xml", "x.svg")],
  [
    "string field instead of a file",
    (id: string) => {
      const form = new FormData();
      form.set("image", "base64-would-go-here");
      return handleUploadImage(new Request(`http://localhost/api/recipes/${id}/image`, { method: "POST", body: form }), id);
    },
  ],
  [
    "json body",
    (id: string) =>
      handleUploadImage(
        new Request(`http://localhost/api/recipes/${id}/image`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: "{}",
        }),
        id
      ),
  ],
])("bad upload is 400: %s", async (_label, send) => {
  const id = await createRecipe();
  const res = await send(id);
  expect(res.status).toBe(400);
  expect(typeof (await res.json()).error).toBe("string");
  expect(recipeRepository(getDb()).getById(id)?.image).toBeNull();
});

test.each(["../garnish.db", "..", "images/x.png", "x/y.png", "garnish.db", `${missing}.svg`, ""])(
  "GET rejects a name that is not <uuid>.<ext>: %j",
  async (file) => {
    const res = await handleGetImage("recipe", file);
    expect(res.status).toBe(400);
  }
);

test("GET of a well-formed but absent image is 404", async () => {
  expect((await handleGetImage("recipe", `${missing}.png`)).status).toBe(404);
});
