// Fetching a recipe image from a pasted URL: the pure helpers, the fetch
// against a local fixture server, and the server function itself (M13.5).
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { MAX_IMAGE_BYTES } from "../../../src/lib/imageFile";
import {
  fetchedImageName,
  fetchImage,
  fetchImageBytes,
  isInternalAddress,
  parseImageUrl,
  type Resolver,
  toBase64,
} from "../../../src/server/import/imageFetch";
import { callServerFn } from "../../helpers/server";

const ascii = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));
const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const gif = ascii("GIF89a-fixture");

// The fixture server is on loopback, which the fetch refuses; these tests stand
// in a resolver that calls every host public, as the internet's would.
const publicHost: Resolver = async () => ["93.184.215.14"];

describe("parseImageUrl", () => {
  test.each(["https://example.com/a.jpg", "http://192.168.1.4:8080/pic.png"])("accepts %s", (raw) => {
    expect(parseImageUrl(raw)?.href).toBe(new URL(raw).href);
  });

  test("trims surrounding whitespace", () => {
    expect(parseImageUrl("  https://example.com/a.jpg \n")?.pathname).toBe("/a.jpg");
  });

  test.each(["", "not a url", "/local/path.png", "file:///etc/passwd", "data:image/png;base64,AAA", "javascript:alert(1)"])("rejects %j", (raw) => {
    expect(parseImageUrl(raw)).toBeNull();
  });
});

describe("fetchedImageName", () => {
  test.each([
    ["https://example.com/photos/lemon-tart.jpeg", "png", "lemon-tart.png"],
    ["https://example.com/photos/lemon%20tart.jpg", "jpg", "lemon-tart.jpg"],
    ["https://example.com/", "webp", "image.webp"],
    ["https://example.com/a/b/", "gif", "b.gif"],
  ])("%s -> %s", (raw, ext, expected) => {
    expect(fetchedImageName(new URL(raw), ext as "png")).toBe(expected);
  });
});

test("toBase64 round-trips through Buffer", () => {
  expect(toBase64(png)).toBe(Buffer.from(png).toString("base64"));
  expect(Uint8Array.from(Buffer.from(toBase64(gif), "base64"))).toEqual(gif);
});

// A local fixture server, so the fetch under test is a real one over HTTP.
let base = "";
let server: { stop: (force?: boolean) => void } | undefined;

beforeAll(() => {
  const listener = Bun.serve({
    port: 0,
    fetch(request) {
      const { pathname } = new URL(request.url);
      if (pathname === "/tart.png") return new Response(png, { headers: { "content-type": "image/png" } });
      if (pathname === "/photo") return new Response(gif, { headers: { "content-type": "application/octet-stream" } });
      if (pathname === "/notes.txt") return new Response("just words", { headers: { "content-type": "text/plain" } });
      if (pathname === "/empty") return new Response(new Uint8Array());
      if (pathname === "/huge") return new Response(new Uint8Array(MAX_IMAGE_BYTES + 1));
      if (pathname === "/moved") return new Response(null, { status: 302, headers: { location: "/tart.png" } });
      if (pathname === "/inward") return new Response(null, { status: 302, headers: { location: "http://10.0.0.1/tart.png" } });
      if (pathname === "/endless")
        return new Response(
          new ReadableStream({
            pull(controller) {
              controller.enqueue(new Uint8Array(1024 * 1024));
            },
          })
        );
      return new Response("nope", { status: 404 });
    },
  });
  server = listener;
  base = `http://127.0.0.1:${listener.port}`;
});

afterAll(() => server?.stop(true));

describe("fetchImageBytes", () => {
  test("returns the bytes, format and a file name for a local fixture URL", async () => {
    const fetched = await fetchImageBytes(`${base}/tart.png`, fetch, publicHost);
    expect(fetched.ext).toBe("png");
    expect(fetched.contentType).toBe("image/png");
    expect(fetched.size).toBe(png.length);
    expect(fetched.name).toBe("tart.png");
    expect(Uint8Array.from(Buffer.from(fetched.base64, "base64"))).toEqual(png);
  });

  test("sniffs the format rather than trusting the URL or the content type", async () => {
    const fetched = await fetchImageBytes(`${base}/photo`, fetch, publicHost);
    expect(fetched.ext).toBe("gif");
    expect(fetched.name).toBe("photo.gif");
  });

  test.each([
    ["not an image", "/notes.txt", "not a png, jpeg, webp or gif image"],
    ["empty body", "/empty", "empty file"],
    ["over the cap", "/huge", `file larger than ${MAX_IMAGE_BYTES} bytes`],
    ["an endless body, stopped at the cap", "/endless", `file larger than ${MAX_IMAGE_BYTES} bytes`],
    ["an error response", "/missing", "The image could not be fetched (404)"],
  ])("rejects %s", async (_label, path, message) => {
    await expect(fetchImageBytes(`${base}${path}`, fetch, publicHost)).rejects.toThrow(message);
  });

  test("follows a redirect, checking where it lands", async () => {
    expect((await fetchImageBytes(`${base}/moved`, fetch, publicHost)).ext).toBe("png");
    const resolver: Resolver = async (host) => (host === "10.0.0.1" ? ["10.0.0.1"] : ["93.184.215.14"]);
    await expect(fetchImageBytes(`${base}/inward`, fetch, resolver)).rejects.toThrow("10.0.0.1 is on a private network");
  });

  test.each([
    ["http://127.0.0.1/a.png", "127.0.0.1"],
    ["http://localhost/a.png", "localhost"],
    ["http://[::1]/a.png", "[::1]"],
    ["http://169.254.169.254/latest/meta-data", "169.254.169.254"],
    ["http://192.168.1.4:8080/pic.png", "192.168.1.4"],
  ])("refuses %s without fetching it", async (url, host) => {
    let called = false;
    const fetcher = async () => {
      called = true;
      return new Response(png);
    };
    await expect(fetchImageBytes(url, fetcher)).rejects.toThrow(`${host} is on a private network`);
    expect(called).toBe(false);
  });

  test("refuses a public name that resolves to a private address", async () => {
    await expect(fetchImageBytes("https://images.example.com/a.png", fetch, async () => ["10.1.2.3"])).rejects.toThrow("is on a private network");
  });

  test("gives up on a server that never answers", async () => {
    const fetcher = (_url: string, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(new Error("aborted"))));
    const timeout = AbortSignal.timeout;
    AbortSignal.timeout = () => timeout.call(AbortSignal, 10);
    try {
      await expect(fetchImageBytes("https://slow.example.com/a.png", fetcher, publicHost)).rejects.toThrow("Could not reach slow.example.com");
    } finally {
      AbortSignal.timeout = timeout;
    }
  });

  test("rejects a URL that is not http(s) without fetching", async () => {
    let called = false;
    const fetcher = async () => {
      called = true;
      return new Response(png);
    };
    await expect(fetchImageBytes("file:///etc/passwd", fetcher)).rejects.toThrow("Enter an http or https image URL");
    expect(called).toBe(false);
  });

  test("rejects an unreachable host by name", async () => {
    const fetcher = () => Promise.reject(new Error("connect ECONNREFUSED"));
    await expect(fetchImageBytes("https://nowhere.invalid/a.png", fetcher, publicHost)).rejects.toThrow("Could not reach nowhere.invalid");
  });
});

describe("isInternalAddress", () => {
  test.each([
    "127.0.0.1",
    "10.0.0.8",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.0.1",
    "169.254.169.254",
    "100.64.0.1",
    "0.0.0.0",
    "224.0.0.1",
    "::1",
    "::",
    "fe80::1",
    "fd12:3456::1",
    "fc00::1",
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
    "not-an-address",
  ])("refuses %s", (address) => {
    expect(isInternalAddress(address)).toBe(true);
  });

  test.each(["93.184.215.14", "172.32.0.1", "8.8.8.8", "2606:4700:4700::1111", "::ffff:8.8.8.8"])("allows %s", (address) => {
    expect(isInternalAddress(address)).toBe(false);
  });
});

describe("fetchImage", () => {
  test("refuses an address on this machine", async () => {
    await expect(callServerFn(fetchImage, { url: `${base}/tart.png` })).rejects.toThrow("127.0.0.1 is on a private network");
  });

  test("refuses a blank URL at the validator", async () => {
    await expect(callServerFn(fetchImage, { url: "   " })).rejects.toThrow();
  });

  test("surfaces the fetch failure", async () => {
    await expect(callServerFn(fetchImage, { url: "ftp://example.com/a.png" })).rejects.toThrow("Enter an http or https image URL");
  });
});
