import type { Database } from "bun:sqlite";
import { asc, eq } from "drizzle-orm";
import type { FoodLink } from "../../../domain/library/library";
import { lazy } from "../../../lib/lazy";
import { getDb } from "../../../server/core/db";
import { orm } from "../../connection/client";
import { food } from "../food/schema";
import { foodLibrary } from "./schema";

/** The household's links from its foods to the library's entries (decisions.md row 233). */
export function libraryRepository(db: Database) {
  const dz = orm(db);

  return {
    /** Every link, by food id. */
    links: (): FoodLink[] => dz.select({ foodId: foodLibrary.foodId, entry: foodLibrary.entry }).from(foodLibrary).orderBy(asc(foodLibrary.foodId)).all(),

    /**
     * Link a food to an entry, or to none with null; `undefined` takes the link
     * away, so the food is matched by its names again. False when the food is
     * unknown.
     */
    setLink(foodId: string, entry: string | null | undefined): boolean {
      if (!dz.select({ id: food.id }).from(food).where(eq(food.id, foodId)).get()) return false;
      if (entry === undefined) dz.delete(foodLibrary).where(eq(foodLibrary.foodId, foodId)).run();
      else dz.insert(foodLibrary).values({ foodId, entry }).onConflictDoUpdate({ target: foodLibrary.foodId, set: { entry } }).run();
      return true;
    },
  };
}

export type LibraryRepository = ReturnType<typeof libraryRepository>;

/** The repository over the application database. Tests build their own with `libraryRepository(db)`. */
export default lazy(getDb, libraryRepository);
