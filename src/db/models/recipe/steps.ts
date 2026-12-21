import { asc, eq } from "drizzle-orm";
import type { Executor } from "../../connection/client";
import { part, step, stepIngredient } from "./schema";

/** The same ordering and cross-part links for opening a recipe and rearranging it. */
export function readSteps(db: Executor, recipeId: string) {
  const stepRows = db
    .select({ id: step.id, partId: step.partId, title: step.title, text: step.text, summary: step.summary, image: step.image })
    .from(step)
    .innerJoin(part, eq(part.id, step.partId))
    .where(eq(part.recipeId, recipeId))
    .orderBy(asc(part.position), asc(step.position))
    .all();

  // Step links, in the order they were written. Both ends are in this recipe
  // by construction, so joining through the step's part scopes the read.
  const linkRows = db
    .select({ stepId: stepIngredient.stepId, ingredientId: stepIngredient.ingredientId })
    .from(stepIngredient)
    .innerJoin(step, eq(step.id, stepIngredient.stepId))
    .innerJoin(part, eq(part.id, step.partId))
    .where(eq(part.recipeId, recipeId))
    .orderBy(asc(stepIngredient.position))
    .all();

  const linksByStep = new Map<string, string[]>();
  for (const link of linkRows) {
    const list = linksByStep.get(link.stepId) ?? [];
    list.push(link.ingredientId);
    linksByStep.set(link.stepId, list);
  }

  return { stepRows, linksByStep };
}
