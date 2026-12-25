/** How much of a page is looked through for its own word on its character set. HTML asks for it in the first kilobyte; pages are sloppier. */
const HEAD_BYTES = 4096;

/** The character set `declared` names, or null when there is none of that name. */
function decoderFor(declared: string | undefined): TextDecoder | null {
  if (declared === undefined) return null;
  try {
    return new TextDecoder(declared);
  } catch {
    return null;
  }
}

/**
 * A page's bytes as text. Most are UTF-8, and text in another set almost never
 * passes for it, so it is tried first, whatever the page claims. Then the set
 * the `Content-Type` names, or the page's own `<meta>`, and for a page that
 * says nothing Western European, as a browser would. An older site's "½ cup crème fraîche" would
 * otherwise lose its half. Pure.
 */
export function decodedPage(bytes: Uint8Array, contentType = ""): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    const head = new TextDecoder("windows-1252").decode(bytes.subarray(0, HEAD_BYTES));
    const named = /charset\s*=\s*["']?\s*([\w-]+)/i;
    const decoder = decoderFor(named.exec(contentType)?.[1]) ?? decoderFor(/<meta\b[^>]*?charset\s*=\s*["']?\s*([\w-]+)/i.exec(head)?.[1]);
    return (decoder ?? new TextDecoder("windows-1252")).decode(bytes);
  }
}
