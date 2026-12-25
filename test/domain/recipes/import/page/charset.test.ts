import { describe, expect, test } from "vitest";
import { decodedPage } from "../../../../../src/domain/recipes/import/page/charset";

/** "½ é" as a Western European page writes it. */
const LATIN = new Uint8Array([0xbd, 0x20, 0xe9]);
const withMeta = (meta: string, body: Uint8Array) => new Uint8Array([...new TextEncoder().encode(meta), ...body]);

describe("decodedPage", () => {
  test("UTF-8 is read as UTF-8, even under a server that says otherwise", () => {
    expect(decodedPage(new TextEncoder().encode("½ crème"), "text/html; charset=iso-8859-1")).toBe("½ crème");
  });

  test("the set the server names is used", () => {
    expect(decodedPage(LATIN, "text/html; charset=ISO-8859-1")).toBe("½ é");
    expect(decodedPage(new Uint8Array([0x8b, 0xca, 0x8e, 0x71]), 'text/html; charset="Shift_JIS"')).toBe("玉子");
  });

  test.each(['<meta charset="iso-8859-2">', '<meta http-equiv="Content-Type" content="text/html; charset=iso-8859-2">'])(
    "the page's own %s is used when the server names none",
    (meta) => {
      expect(decodedPage(withMeta(meta, LATIN), "text/html")).toBe(`${meta}˝ é`);
    }
  );

  test("a page that says nothing, or names no set there is, is Western European", () => {
    expect(decodedPage(LATIN)).toBe("½ é");
    expect(decodedPage(LATIN, "text/html; charset=nonsense")).toBe("½ é");
  });
});
