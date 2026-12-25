import type { Database } from "bun:sqlite";
import { eq } from "drizzle-orm";
import type { ImageKind } from "../../../app/features/settings/model/backup";
import { lazy } from "../../../lib/lazy";
import { getDb } from "../../../server/core/db";
import { orm } from "../../connection/client";
import { ingredientDefinition } from "../ingredientDefinition/schema";
import { recipe, step } from "../recipe/schema";
import { timelineEvent } from "../timeline/schema";

/**
 * Which rows name a stored image. A photo file is owned by no one table: a
 * recipe, a step, a definition or a cook-log entry points at it by name, and a file goes
 * from the disk only once nothing points at it any more. No tables of its own.
 */
export function imageRepository(db: Database) {
  const dz = orm(db);

  return {
    /** Whether any row of `kind` still names `file`. */
    inUse(kind: ImageKind, file: string): boolean {
      switch (kind) {
        case "recipe":
          return dz.select({ id: recipe.id }).from(recipe).where(eq(recipe.image, file)).limit(1).all().length > 0;
        case "step":
          return dz.select({ id: step.id }).from(step).where(eq(step.image, file)).limit(1).all().length > 0;
        case "definition":
          return dz.select({ id: ingredientDefinition.id }).from(ingredientDefinition).where(eq(ingredientDefinition.image, file)).limit(1).all().length > 0;
        case "timeline":
          return dz.select({ id: timelineEvent.id }).from(timelineEvent).where(eq(timelineEvent.image, file)).limit(1).all().length > 0;
      }
    },
  };
}

export type ImageRepository = ReturnType<typeof imageRepository>;

/** The repository over the application database. Tests build their own with `imageRepository(db)`. */
export default lazy(getDb, imageRepository);
