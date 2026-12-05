import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { IMAGE_TYPES, type ImageExtension, MAX_IMAGE_BYTES, sniffImage } from "../../lib/imageFile";

/** What the server sends back for a fetched URL: enough to rebuild the file client-side. */
export type FetchedImage = {
  ext: ImageExtension;
  contentType: string;
  /** The image bytes, base64. */
  base64: string;
  /** Decoded length in bytes, so the client need not measure it. */
  size: number;
  /** A file name to give the rebuilt File; from the URL's last path segment. */
  name: string;
};

/** The pasted text as an http(s) URL, or null for anything else (file:, data:, javascript:, nonsense). Pure. */
export function parseImageUrl(raw: string): URL | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  return url;
}

/** A file name for the rebuilt File: the URL's last path segment under the sniffed extension, else "image". Pure. */
export function fetchedImageName(url: URL, ext: ImageExtension): string {
  const raw = url.pathname.split("/").filter(Boolean).pop() ?? "";
  let last = raw;
  try {
    last = decodeURIComponent(raw);
  } catch {
    // A malformed escape stays as it is; the sanitiser below handles it.
  }
  const stem = last
    .replace(/\.[^.]*$/, "")
    .replace(/[^\w.-]+/g, "-")
    .slice(0, 64);
  return `${stem === "" ? "image" : stem}.${ext}`;
}

/** Bytes as base64. Pure. */
export function toBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64");
}

/** The slice of `fetch` used here; injectable for tests. */
export type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

/** Every address a host name resolves to; injectable for tests. */
export type Resolver = (hostname: string) => Promise<string[]>;

/** How long to wait on an image before giving up. */
export const IMAGE_TIMEOUT_MS = 15_000;

/** How many redirects an image may take, each checked as the first address was. */
const MAX_REDIRECTS = 5;

/** Whether the text is an IPv6 address's shape: hex groups and colons, perhaps ending in a dotted IPv4. Pure. */
const isIPv6 = (text: string): boolean => text.includes(":") && /^[0-9a-f:]+(?:\d+\.\d+\.\d+\.\d+)?$/i.test(text);

/**
 * The host's addresses through the system resolver; a literal address is its
 * own. The resolver is imported when first asked for, so this module, whose
 * server function the editor imports, pulls nothing of Node into the browser.
 */
export const resolveHost: Resolver = async (hostname) => {
  const host = hostname.replace(/^\[|\]$/g, "");
  if (octets(host) !== null || isIPv6(host)) return [host];
  const { lookup } = await import("node:dns/promises");
  return (await lookup(host, { all: true, verbatim: true })).map((entry) => entry.address);
};

/** An IPv4 address as its four octets, or null when it is not one. */
function octets(address: string): number[] | null {
  const parts = address.split(".");
  if (parts.length !== 4) return null;
  const numbers = parts.map(Number);
  return numbers.every((n, i) => /^\d{1,3}$/.test(parts[i]!) && n <= 255) ? numbers : null;
}

/**
 * Whether an address is one an image fetch must not reach: this machine
 * (loopback, unspecified), the local network (private, link-local, carrier
 * NAT, unique-local) or multicast and reserved space. An IPv4 address
 * wrapped in IPv6 is judged as itself. Pure.
 */
export function isInternalAddress(address: string): boolean {
  const lower = address
    .toLowerCase()
    .replace(/^\[|\]$/g, "")
    .replace(/%.*$/, "");
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(lower);
  const v4 = octets(mapped ? mapped[1]! : lower);
  if (v4 !== null) {
    const [a, b] = v4 as [number, number, number, number];
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0 && v4[2] === 0) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    );
  }
  if (!isIPv6(lower)) return true; // not an address at all: refuse rather than guess
  if (lower === "::" || lower === "::1") return true;
  const head = Number.parseInt(lower.split(":")[0] || "0", 16);
  return (
    (head & 0xfe00) === 0xfc00 || // unique-local fc00::/7
    (head & 0xffc0) === 0xfe80 || // link-local fe80::/10
    (head & 0xff00) === 0xff00 || // multicast ff00::/8
    lower.startsWith("::ffff:") || // a mapped address in hex form
    lower.startsWith("64:ff9b:") // NAT64, which can reach IPv4 private space
  );
}

/** Throws unless every address the URL's host resolves to is a public one. */
async function assertPublic(url: URL, resolve: Resolver): Promise<void> {
  let addresses: string[];
  try {
    addresses = await resolve(url.hostname);
  } catch {
    throw new Error(`Could not reach ${url.hostname}`);
  }
  if (addresses.length === 0) throw new Error(`Could not reach ${url.hostname}`);
  if (addresses.some(isInternalAddress)) throw new Error(`${url.hostname} is on a private network; garnish only fetches images from the public internet`);
}

/** The body, read no further than `cap` bytes: a larger one throws as soon as it passes the cap. */
async function readCapped(response: Response, cap: number): Promise<Uint8Array> {
  const tooLarge = () => new Error(`file larger than ${cap} bytes`);
  const declared = Number(response.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > cap) throw tooLarge();
  if (response.body === null) return new Uint8Array();
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > cap) {
      await reader.cancel();
      throw tooLarge();
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

/**
 * GET the URL and return the image it holds. Throws with a message meant for
 * the editor when the URL is not http(s), resolves to a private or internal
 * address (checked again at every redirect), is unreachable or slower than
 * `IMAGE_TIMEOUT_MS`, an error response, empty, larger than the upload cap
 * (stopped reading as soon as it passes), or not a png/jpeg/webp/gif.
 */
export async function fetchImageBytes(raw: string, fetcher: Fetcher = fetch, resolve: Resolver = resolveHost): Promise<FetchedImage> {
  const first = parseImageUrl(raw);
  if (!first) throw new Error("Enter an http or https image URL");

  const signal = AbortSignal.timeout(IMAGE_TIMEOUT_MS);
  let url = first;
  let response: Response | null = null;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublic(url, resolve);
    try {
      response = await fetcher(url.href, { redirect: "manual", signal });
    } catch {
      throw new Error(`Could not reach ${url.hostname}`);
    }
    const location = response.status >= 300 && response.status < 400 ? response.headers.get("location") : null;
    if (location === null) break;
    const next = parseImageUrl(new URL(location, url).href);
    if (!next) throw new Error("The image redirected somewhere that is not an http or https address");
    url = next;
    response = null;
  }
  if (response === null) throw new Error("The image redirected too many times");
  if (!response.ok) throw new Error(`The image could not be fetched (${response.status})`);

  let bytes: Uint8Array;
  try {
    bytes = await readCapped(response, MAX_IMAGE_BYTES);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("file larger")) throw error;
    throw new Error(`Could not reach ${url.hostname}`);
  }
  if (bytes.length === 0) throw new Error("empty file");
  if (bytes.length > MAX_IMAGE_BYTES) throw new Error(`file larger than ${MAX_IMAGE_BYTES} bytes`);
  const ext = sniffImage(bytes);
  if (!ext) throw new Error("not a png, jpeg, webp or gif image");

  return { ext, contentType: IMAGE_TYPES[ext], base64: toBase64(bytes), size: bytes.length, name: fetchedImageName(first, ext) };
}

export const FetchImageInput = z.object({ url: z.string().trim().min(1) });

/** Fetch an image from a pasted URL. The bytes come back base64; nothing is written to disk here. */
export const fetchImage = createServerFn({ method: "POST" })
  .validator(FetchImageInput)
  .handler(async ({ data }) => fetchImageBytes(data.url));
