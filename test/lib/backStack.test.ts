// The pure half of the history as a pile of cards (decisions.md row 273): an
// entry's depth and overlay marker, the trail of what each depth held, and
// how "return to" decides between stepping back and replacing. The browser
// half (the pop listener, the overlay entries) is driven by e2e/back-stack.spec.ts.
import { describe, expect, test } from "vitest";
import { depthOf, isPlainClick, overlayOf, pathOf, recordEntry, returnMove } from "../../src/lib/backStack";

describe("depthOf", () => {
  test("reads the router's index", () => {
    expect(depthOf({ __TSR_index: 3, key: "a" })).toBe(3);
  });

  test("is 0 for an entry the router never wrote, or a broken index", () => {
    expect(depthOf(null)).toBe(0);
    expect(depthOf({})).toBe(0);
    expect(depthOf({ __TSR_index: -1 })).toBe(0);
    expect(depthOf({ __TSR_index: "2" })).toBe(0);
  });
});

test("overlayOf reads an overlay entry's marker, and nothing else", () => {
  expect(overlayOf({ __TSR_index: 1, garnishOverlay: "o1" })).toBe("o1");
  expect(overlayOf({ __TSR_index: 1 })).toBeUndefined();
  expect(overlayOf(null)).toBeUndefined();
});

test("pathOf drops the search and the hash", () => {
  expect(pathOf("/recipes?tags=quick#top")).toBe("/recipes");
  expect(pathOf("/recipes/pie#method")).toBe("/recipes/pie");
  expect(pathOf("/plan")).toBe("/plan");
});

describe("recordEntry", () => {
  test("a push forgets every card above the new one", () => {
    const trail = ["/", "/recipes", "/recipes/pie", "/recipes/pie/edit"];
    expect(recordEntry(trail, 2, "/recipes/tart", "PUSH")).toEqual(["/", "/recipes", "/recipes/tart"]);
  });

  test("a replace or a step only records where it landed, keeping what is above for Forward", () => {
    const trail = ["/", "/recipes", "/recipes/pie"];
    expect(recordEntry(trail, 1, "/recipes?tags=quick", "REPLACE")).toEqual(["/", "/recipes?tags=quick", "/recipes/pie"]);
    expect(recordEntry(trail, 0, "/", "BACK")).toEqual(trail);
  });

  test("a depth past what was seen leaves the cards between unknown", () => {
    expect(recordEntry([], 2, "/plan/fill", "REPLACE")).toEqual([null, null, "/plan/fill"]);
  });
});

describe("returnMove", () => {
  const trail = ["/", "/recipes?tags=quick", "/recipes/pie/edit"];

  test("steps back when the card below is that page, keeping the list's filters", () => {
    expect(returnMove(trail, 2, "/recipes")).toBe("back");
  });

  test("exact: steps back and then sets the target's own search", () => {
    expect(returnMove(trail, 2, "/recipes", true)).toBe("back-then-replace");
    expect(returnMove(trail, 2, "/recipes?tags=quick", true)).toBe("back");
  });

  test("replaces when the card below is another page, or nothing is known of it", () => {
    expect(returnMove(trail, 2, "/recipes/pie")).toBe("replace");
    expect(returnMove(trail, 0, "/")).toBe("replace");
    expect(returnMove([null, "/plan/fill"], 1, "/plan")).toBe("replace");
  });
});

test("isPlainClick takes only an unmodified primary click, so a modified one still opens a tab", () => {
  const click = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false };
  expect(isPlainClick(click)).toBe(true);
  expect(isPlainClick({ ...click, metaKey: true })).toBe(false);
  expect(isPlainClick({ ...click, ctrlKey: true })).toBe(false);
  expect(isPlainClick({ ...click, button: 1 })).toBe(false);
  expect(isPlainClick({ ...click, defaultPrevented: true })).toBe(false);
});
