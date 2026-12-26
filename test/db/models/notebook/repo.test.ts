import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { type NotebookRepository, notebookRepository } from "../../../../src/db/models/notebook/repo";
import { migratedDb } from "../../../helpers/db";

let db: Database;
let repo: NotebookRepository;
beforeEach(() => {
  db = migratedDb();
  repo = notebookRepository(db);
});

const at = (minute: number) => `2026-12-09T10:${String(minute).padStart(2, "0")}:00.000Z`;

test("a note is added under the device's id and listed newest first", () => {
  repo.save({ id: "a", text: "Older", at: at(1) });
  repo.save({ id: "b", text: "Newer", at: at(2) });
  expect(repo.list().map((note) => note.text)).toEqual(["Newer", "Older"]);
  expect(repo.get("a")).toEqual({ id: "a", text: "Older", createdAt: at(1), updatedAt: at(1) });
});

test("the later edit wins, whichever arrives last, and sending one twice changes nothing", () => {
  repo.save({ id: "a", text: "First", at: at(1) });
  repo.save({ id: "a", text: "Edited on the laptop", at: at(5) });
  // An edit made offline on the phone earlier, arriving now.
  repo.save({ id: "a", text: "Edited on the phone", at: at(3) });
  expect(repo.get("a")).toMatchObject({ text: "Edited on the laptop", createdAt: at(1), updatedAt: at(5) });
  repo.save({ id: "a", text: "Edited on the laptop", at: at(5) });
  expect(repo.list()).toHaveLength(1);
});

test("a note brought back keeps when it was first written", () => {
  repo.save({ id: "a", text: "Back again", at: at(9), createdAt: at(1) });
  expect(repo.get("a")).toMatchObject({ createdAt: at(1), updatedAt: at(9) });
});

test("deleting a note, and one already gone, is not an error", () => {
  repo.save({ id: "a", text: "Gone soon", at: at(1) });
  expect(repo.remove("a")).toBe(true);
  expect(repo.remove("a")).toBe(false);
  expect(repo.list()).toEqual([]);
});
