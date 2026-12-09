// The Notebook page (decisions.md row 262): what each layout draws for notes,
// for none and for a notebook that could not be read; and the route end to
// end, its loader reading what the server functions wrote. The presses are
// e2e/notebook.spec.ts's.
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { deleteNote, listNotes, saveNote } from "../../../../src/api/rpc/notebook";
import { NotebookBoard } from "../../../../src/domain/notebook/components/desktop/NotebookBoard";
import { NotebookList } from "../../../../src/domain/notebook/components/mobile/NotebookList";
import type { NotebookViewProps } from "../../../../src/domain/notebook/components/notebookView";
import type { Note } from "../../../../src/domain/notebook/notebook";
import { renderRoute } from "../../../helpers/routes";
import { callServerFn, useTempDataDir } from "../../../helpers/server";

const local = vi.hoisted(() => async (importOriginal: () => Promise<Record<string, unknown>>) => {
  const { runLocally } = await import("../../../helpers/server");
  return runLocally(await importOriginal());
});
vi.mock("../../../../src/api/rpc/notebook", local);

const note: Note = {
  id: "00000000-0000-4000-8000-000000000001",
  text: "Find a hong shao rou\nhttps://thewoksoflife.com/",
  createdAt: "2026-09-11T05:04:00.000Z",
  updatedAt: "2026-09-11T05:04:00.000Z",
};
const props = (over: Partial<NotebookViewProps> = {}): NotebookViewProps => ({
  notes: [note],
  pending: 0,
  unread: false,
  onAdd: () => {},
  onEdit: () => {},
  onDelete: () => {},
  ...over,
});

describe.each([
  ["a phone", NotebookList],
  ["a desktop", NotebookBoard],
])("on %s", (_, View) => {
  test("the box to jot in, then each note with its link, its day and its menu", () => {
    const html = renderToString(<View {...props()} />);
    expect(html).toContain(">Notebook</h1>");
    expect(html).toContain('aria-label="New note"');
    expect(html).toContain(">Add note</button>");
    expect(html).toContain('href="https://thewoksoflife.com/"');
    expect(html).toContain('target="_blank"');
    expect(html).toMatch(/11 Sept? 2026/);
    expect(html).toContain('aria-label="Edit note: Find a hong shao rou"');
    expect(html).toContain('aria-label="Actions for Find a hong shao rou"');
    expect(html).not.toContain("notebook-pending");
  });

  test("an empty notebook says what it is for", () => {
    expect(renderToString(<View {...props({ notes: [] })} />)).toContain("Nothing jotted down yet.");
  });

  test("changes waiting, and a notebook that could not be read, are said", () => {
    const html = renderToString(<View {...props({ pending: 2, unread: true })} />);
    expect(html).toContain("2 changes waiting");
    expect(html).toContain("Can&#x27;t reach garnish to show the notebook.");
  });
});

describe("the route", () => {
  useTempDataDir();

  test("reads the notes the server functions wrote, newest first, and leaves a deleted one out", async () => {
    await callServerFn(saveNote, { id: "a", text: "Older note", at: "2026-12-09T10:00:00.000Z" });
    await callServerFn(saveNote, { id: "b", text: "Newer note", at: "2026-12-09T11:00:00.000Z" });
    await callServerFn(saveNote, { id: "c", text: "Gone", at: "2026-12-09T12:00:00.000Z" });
    await callServerFn(deleteNote, { id: "c" });
    expect((await listNotes()).map((n) => n.text)).toEqual(["Newer note", "Older note"]);

    const html = await renderRoute("/notebook");
    expect(html.indexOf("Newer note")).toBeGreaterThan(-1);
    expect(html.indexOf("Newer note")).toBeLessThan(html.indexOf("Older note"));
    expect(html).not.toContain(">Gone<");
  });
});
