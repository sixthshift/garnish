import type { Database } from "bun:sqlite";
import { asc, eq } from "drizzle-orm";
import type { DefinitionLink } from "../../../domain/library/library";
import { lazy } from "../../../lib/lazy";
import { getDb } from "../../../server/core/db";
import { orm } from "../../connection/client";
import { ingredientDefinition } from "../ingredientDefinition/schema";
import { definitionLibrary } from "./schema";

/** The household's links from its definitions to the library's entries. */
export function libraryRepository(db: Database) {
  const dz = orm(db);

  return {
    /** Every link, by definition id. */
    links: (): DefinitionLink[] =>
      dz
        .select({ definitionId: definitionLibrary.definitionId, entry: definitionLibrary.entry })
        .from(definitionLibrary)
        .orderBy(asc(definitionLibrary.definitionId))
        .all(),

    /**
     * Link a definition to an entry, or to none with null; `undefined` takes the link
     * away, so the definition is matched by its names again. False when the definition is
     * unknown.
     */
    setLink(definitionId: string, entry: string | null | undefined): boolean {
      if (!dz.select({ id: ingredientDefinition.id }).from(ingredientDefinition).where(eq(ingredientDefinition.id, definitionId)).get()) return false;
      if (entry === undefined) dz.delete(definitionLibrary).where(eq(definitionLibrary.definitionId, definitionId)).run();
      else dz.insert(definitionLibrary).values({ definitionId, entry }).onConflictDoUpdate({ target: definitionLibrary.definitionId, set: { entry } }).run();
      return true;
    },
  };
}

export type LibraryRepository = ReturnType<typeof libraryRepository>;

/** The repository over the application database. Tests build their own with `libraryRepository(db)`. */
export default lazy(getDb, libraryRepository);
