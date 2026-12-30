import { messageFrom } from "../../../../lib/errors";
import { dataUrlFile, fetchedImageFile, uploadRecipeImage } from "../../../../lib/images";
import { fetchImage } from "../../../../server/import/imageFetch";

/**
 * The picture at an address, an import's or one given in the editor, as a file
 * to upload. A `data:` URL is already the bytes (an image out of an uploaded
 * Mealie backup, or one copied from a page), so it is rebuilt here
 * rather than fetched through the server, which only reads http(s).
 */
export async function imageFromUrl(url: string): Promise<File> {
  return url.trim().startsWith("data:") ? dataUrlFile(url) : fetchedImageFile(await fetchImage({ data: { url } }));
}

/** Check and Style share one choice. A download can finish after the user
 * replaces or removes it without ever changing that choice. */
export type RecipePicture = File | { url: string; download: Promise<File | null> } | null;

export function importPicture(url: string | null): RecipePicture {
  return url ? { url, download: imageFromUrl(url).catch(() => null) } : null;
}

/** The document is already saved. Retry a failed import once and report a picture failure separately. */
export async function savePicture(id: string, picture: RecipePicture): Promise<string | null> {
  if (!picture) return null;
  try {
    const file = "download" in picture ? ((await picture.download) ?? (await imageFromUrl(picture.url))) : picture;
    await uploadRecipeImage(id, file);
    return null;
  } catch (error) {
    return messageFrom(error);
  }
}
