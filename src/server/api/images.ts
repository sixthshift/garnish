import { join } from "node:path";
import type { ImageKind } from "../../app/features/settings/model/backup";
import images from "../../db/models/image/repo";
import definitions from "../../db/models/ingredientDefinition/repo";
import recipes from "../../db/models/recipe/repo";
import timeline from "../../db/models/timeline/repo";
import { IMAGE_FIELD, type ImageExtension, imageContentType, MAX_IMAGE_BYTES, sniffImage } from "../../lib/imageFile";
import { releaseImages } from "../core/imageRefs";
import { imageDir, storeImage } from "../core/images";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const badRequest = (error: string): Response => Response.json({ error }, { status: 400 });
const notFound = (error: string): Response => Response.json({ error }, { status: 404 });

const tooLarge = (): Response => Response.json({ error: `file larger than ${MAX_IMAGE_BYTES} bytes` }, { status: 413 });

/** The most a whole upload body may be: the image and room for the multipart boundary and part headers around it. */
export const MAX_UPLOAD_BYTES = MAX_IMAGE_BYTES + 64 * 1024;

/**
 * The request body, read no further than `limit` bytes: null as soon as it
 * goes past, so an oversized upload is refused without being held in memory
 * whole, whatever its Content-Length said (or whether it said anything).
 */
export async function readCapped(request: Request, limit: number): Promise<Uint8Array<ArrayBuffer> | null> {
  if (request.body === null) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
  const body = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    body.set(chunk, at);
    at += chunk.byteLength;
  }
  return body;
}

/**
 * The image in a multipart body's `image` field, or the error saying why there
 * is none: 413 for a body too large (by its Content-Length before anything is
 * read, else as soon as the stream passes the cap), 400 for the rest.
 */
async function readImageUpload(request: Request): Promise<{ bytes: Uint8Array; ext: ImageExtension } | Response> {
  const declared = Number(request.headers.get("content-length") ?? Number.NaN);
  if (Number.isFinite(declared) && declared > MAX_UPLOAD_BYTES) return tooLarge();
  const body = await readCapped(request, MAX_UPLOAD_BYTES);
  if (body === null) return tooLarge();
  let form: FormData;
  try {
    form = await new Response(body, { headers: { "content-type": request.headers.get("content-type") ?? "" } }).formData();
  } catch {
    return badRequest("expected a multipart/form-data body");
  }
  const file = form.get(IMAGE_FIELD);
  if (!(file instanceof Blob)) return badRequest(`missing file field "${IMAGE_FIELD}"`);
  if (file.size === 0) return badRequest("empty file");
  if (file.size > MAX_IMAGE_BYTES) return tooLarge();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = sniffImage(bytes);
  return ext ? { bytes, ext } : badRequest("not a png, jpeg, webp or gif image");
}

type Owner = {
  /** What a 404 names: "recipe <id>". */
  what: string;
  /** Whether the owner exists, checked before the body is read. */
  exists: () => boolean;
  /** The file the owner names now, if any: let go of once the new one is in place. */
  current: () => string | null;
  /** Point the owner at the stored file; false when it has gone meanwhile. */
  setImage: (file: string) => boolean;
};

/**
 * One upload: store the file as `id`'s `kind` image, point its owner at it and
 * answer `{ image: "<id>.<ext>" }`, Mealie's shape. The file the owner named
 * before goes from the disk once no row names it (a copy may still share it).
 * 404 for an unknown owner, 413 for an oversized body, 400 for a missing or
 * non-image file.
 */
async function upload(request: Request, kind: ImageKind, id: string, owner: Owner): Promise<Response> {
  if (!UUID.test(id) || !owner.exists()) return notFound(`${owner.what} not found`);
  const file = await readImageUpload(request);
  if (file instanceof Response) return file;
  const previous = owner.current();
  const image = await storeImage(imageDir(kind), id.toLowerCase(), file.ext, file.bytes, (name) => images.inUse(kind, name));
  if (!owner.setImage(image)) return notFound(`${owner.what} not found`);
  if (previous !== null && previous !== image) releaseImages([{ kind, file: previous }]);
  return Response.json({ image });
}

/** POST /api/recipes/:id/image — the recipe's photo. */
export function handleUploadImage(request: Request, recipeId: string): Promise<Response> {
  return upload(request, "recipe", recipeId, {
    what: `recipe ${recipeId}`,
    exists: () => Boolean(recipes.getById(recipeId)),
    current: () => recipes.getById(recipeId)?.image ?? null,
    setImage: (image) => recipes.ref(recipeId).setImage(image),
  });
}

/** POST /api/recipes/:id/steps/:stepId/image — a step's photo; 404 for a step never saved or not this recipe's. */
export function handleUploadStepImage(request: Request, recipeId: string, stepId: string): Promise<Response> {
  return upload(request, "step", stepId, {
    what: `step ${stepId}`,
    exists: () => UUID.test(recipeId) && recipes.ref(recipeId).hasStep(stepId),
    current: () => recipes.ref(recipeId).stepImage(stepId),
    setImage: (image) => recipes.ref(recipeId).setStepImage(stepId, image),
  });
}

/** POST /api/timeline/:id/image — a cook-log entry's photo. */
export function handleUploadTimelineImage(request: Request, eventId: string): Promise<Response> {
  return upload(request, "timeline", eventId, {
    what: `timeline event ${eventId}`,
    exists: () => Boolean(timeline.get(eventId)),
    current: () => timeline.get(eventId)?.image ?? null,
    setImage: (image) => timeline.setImage(eventId, image),
  });
}

/** POST /api/ingredients/:id/image — a definition's picture. */
export function handleUploadDefinitionImage(request: Request, definitionId: string): Promise<Response> {
  return upload(request, "definition", definitionId, {
    what: `ingredient ${definitionId}`,
    exists: () => Boolean(definitions.get(definitionId)),
    current: () => definitions.get(definitionId)?.image ?? null,
    setImage: (image) => definitions.setImage(definitionId, image),
  });
}

/**
 * GET /api/images/[steps/|timeline/|definitions/]:file — a stored `kind` image. 400 when
 * the name is not one this server writes (so `..` and separators never reach
 * the filesystem), 404 when the file is absent. A replaced image keeps its
 * URL, so the browser revalidates every time; the ETag (size and modified
 * time) lets an unchanged image answer 304 with no body.
 */
export async function handleGetImage(kind: ImageKind, file: string, request?: Request): Promise<Response> {
  const contentType = imageContentType(file);
  if (!contentType) return badRequest("invalid image name");
  const blob = Bun.file(join(imageDir(kind), file));
  if (!(await blob.exists())) return notFound(`image ${file} not found`);
  const etag = `W/"${blob.size.toString(36)}-${Math.trunc(blob.lastModified).toString(36)}"`;
  const headers = { etag, "cache-control": "private, max-age=0, must-revalidate" };
  if (request?.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
  return new Response(blob, { headers: { ...headers, "content-type": contentType, "content-length": String(blob.size) } });
}
