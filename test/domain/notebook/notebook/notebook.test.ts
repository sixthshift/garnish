// The notebook's pure core (decisions.md row 262): what a note may be, its
// links, and the device's queue of changes applied to what was last read.
import { describe, expect, test } from "vitest";
import {
  applyChanges,
  NOTE_MAX_LENGTH,
  type Note,
  noteParts,
  parseChanges,
  queueChange,
  saveNoteSchema,
  waitingLabel,
} from "../../../../src/domain/notebook/notebook";

const at = (minute: number) => `2026-12-09T10:${String(minute).padStart(2, "0")}:00.000Z`;
const note = (id: string, text: string, minute: number): Note => ({ id, text, createdAt: at(minute), updatedAt: at(minute) });

describe("a note", () => {
  test("is trimmed at its ends, keeps its lines, and must say something", () => {
    expect(saveNoteSchema.parse({ id: "n1", text: "  Hong shao rou\nMum's version  ", at: at(0) }).text).toBe("Hong shao rou\nMum's version");
    expect(saveNoteSchema.safeParse({ id: "n1", text: "   ", at: at(0) }).success).toBe(false);
    expect(saveNoteSchema.safeParse({ id: "n1", text: "x".repeat(NOTE_MAX_LENGTH + 1), at: at(0) }).success).toBe(false);
    expect(saveNoteSchema.safeParse({ id: "n1", text: "ok", at: "yesterday" }).success).toBe(false);
  });

  test("its web addresses are cut out as links, without the punctuation after them", () => {
    expect(noteParts("See https://thewoksoflife.com/ma-po-tofu/. Or ask Mum")).toEqual([
      { text: "See ", at: 0 },
      { text: "https://thewoksoflife.com/ma-po-tofu/", at: 4, href: "https://thewoksoflife.com/ma-po-tofu/" },
      { text: ". Or ask Mum", at: 41 },
    ]);
    expect(noteParts("no links here")).toEqual([{ text: "no links here", at: 0 }]);
    expect(noteParts("(http://a.test/x)")).toEqual([
      { text: "(", at: 0 },
      { text: "http://a.test/x", at: 1, href: "http://a.test/x" },
      { text: ")", at: 16 },
    ]);
  });
});

describe("the queue", () => {
  test("keeps one change a note, the last, at the end", () => {
    let queue = queueChange([], { kind: "save", id: "a", text: "one", at: at(1) });
    queue = queueChange(queue, { kind: "save", id: "b", text: "two", at: at(2) });
    queue = queueChange(queue, { kind: "save", id: "a", text: "one, edited", at: at(3) });
    expect(queue.map((change) => [change.id, change.kind === "save" ? change.text : null])).toEqual([
      ["b", "two"],
      ["a", "one, edited"],
    ]);
    queue = queueChange(queue, { kind: "delete", id: "b", at: at(4) });
    expect(queue.map((change) => [change.id, change.kind])).toEqual([
      ["a", "save"],
      ["b", "delete"],
    ]);
  });

  test("is shown applied to what was read: a new note on top, an edit in place, a delete gone", () => {
    const read = [note("old", "Older", 1), note("mid", "Middle", 2)];
    const shown = applyChanges(read, [
      { kind: "save", id: "new", text: "Newest", at: at(5) },
      { kind: "save", id: "old", text: "Older, edited", at: at(6) },
      { kind: "delete", id: "mid", at: at(7) },
    ]);
    expect(shown.map((n) => n.text)).toEqual(["Newest", "Older, edited"]);
    expect(shown[1]).toMatchObject({ createdAt: at(1), updatedAt: at(6) });
  });

  test("a note brought back by Undo returns to its place", () => {
    const shown = applyChanges([note("b", "Later", 5)], [{ kind: "save", id: "a", text: "Earlier", at: at(9), createdAt: at(1) }]);
    expect(shown.map((n) => n.id)).toEqual(["b", "a"]);
  });

  test("a stored queue keeps what it recognises and drops the rest", () => {
    expect(
      parseChanges([
        { kind: "save", id: "a", text: "ok", at: at(1) },
        { kind: "save", id: "b", at: at(1) },
        { kind: "delete", id: "c", at: at(2) },
        { kind: "tick", id: "d", at: at(2) },
        "junk",
      ])
    ).toEqual([
      { kind: "save", id: "a", text: "ok", at: at(1) },
      { kind: "delete", id: "c", at: at(2) },
    ]);
    expect(parseChanges({ not: "a list" })).toEqual([]);
  });

  test("says how many changes are waiting", () => {
    expect(waitingLabel(0)).toBe("");
    expect(waitingLabel(1)).toBe("1 change waiting");
    expect(waitingLabel(3)).toBe("3 changes waiting");
  });
});
