// The words of a page's field, its entities and markup gone.
import { describe, expect, test } from "vitest";
import { decodeEntities, text } from "../../../../../src/domain/recipes/import/scraped/text";

describe("decodeEntities and text", () => {
  test("named and numeric entities decode", () => {
    expect(decodeEntities("Salt &amp; pepper")).toBe("Salt & pepper");
    expect(decodeEntities("Nan&#39;s recipe")).toBe("Nan's recipe");
    expect(decodeEntities("Nan&#x2019;s recipe")).toBe("Nan’s recipe");
    expect(decodeEntities("&frac12; cup")).toBe("½ cup");
  });

  test("accented letters and the other fractions decode, each in its own case", () => {
    expect(decodeEntities("Cr&egrave;me fra&icirc;che, &Eacute;pices")).toBe("Crème fraîche, Épices");
    expect(decodeEntities("&frac13; cup, 20 &times; 30 cm, 180&deg;C")).toBe("⅓ cup, 20 × 30 cm, 180°C");
  });

  test("an entity nobody knows, or a number no character has, is left as written", () => {
    expect(decodeEntities("&notareal; thing")).toBe("&notareal; thing");
    expect(decodeEntities("2 eggs &#9999999;")).toBe("2 eggs &#9999999;");
  });

  test("tags are stripped and runs of whitespace collapsed within a line", () => {
    expect(text("<p>Sharp   and buttery.</p>")).toBe("Sharp and buttery.");
    expect(text("  spaced  out  ")).toBe("spaced out");
  });

  test("a newline the source wrote is kept, because that is what splits a step block", () => {
    expect(text("Mix.\n  Bake.  ")).toBe("Mix.\nBake.");
  });

  test("line breaks survive as newlines so a block can still be split", () => {
    expect(text("Mix.<br>Bake.")).toBe("Mix.\nBake.");
    expect(text("<p>Mix.</p><p>Bake.</p>")).toBe("Mix.\nBake.");
  });

  test("a number is text and anything else is empty", () => {
    expect(text(4)).toBe("4");
    expect(text(null)).toBe("");
    expect(text(undefined)).toBe("");
    expect(text({ a: 1 })).toBe("");
  });
});
