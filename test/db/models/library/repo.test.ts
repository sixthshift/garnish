// The household's links from its definitions to the library,
// against the real migrations: set, changed, taken away, and gone with the definition.
import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { type DefinitionRepository, definitionRepository } from "../../../../src/db/models/ingredientDefinition/repo";
import { type LibraryRepository, libraryRepository } from "../../../../src/db/models/library/repo";
import { migratedDb } from "../../../helpers/db";

let db: Database;
let definitions: DefinitionRepository;
let library: LibraryRepository;
beforeEach(() => {
  db = migratedDb();
  definitions = definitionRepository(db);
  library = libraryRepository(db);
});

test("a link is set, changed, set to none and taken away", () => {
  const steak = definitions.create({ name: "stewing steak" });
  expect(library.setLink(steak.id, "beef-chuck")).toBe(true);
  expect(library.links()).toEqual([{ definitionId: steak.id, entry: "beef-chuck" }]);
  library.setLink(steak.id, null);
  expect(library.links()).toEqual([{ definitionId: steak.id, entry: null }]);
  library.setLink(steak.id, undefined);
  expect(library.links()).toEqual([]);
});

test("an unknown ingredient is refused, and a deleted or merged-away ingredient's link goes with it", () => {
  expect(library.setLink("no-such-definition", "beef-chuck")).toBe(false);
  const steak = definitions.create({ name: "stewing steak" });
  const chuck = definitions.create({ name: "chuck" });
  const shin = definitions.create({ name: "shin" });
  library.setLink(steak.id, "beef-chuck");
  library.setLink(shin.id, "beef-shin");
  definitions.merge(steak.id, chuck.id);
  definitions.remove(shin.id);
  expect(library.links()).toEqual([]);
});
