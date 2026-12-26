import { asc, eq } from "drizzle-orm";
import { linksTo, printedWords, type Step, storedWords } from "../../../domain/recipes/recipe";
import type { Executor } from "../../connection/client";
import { part, step, stepIngredient } from "./schema";

/**
 * Write one step, however it came: a saved document, a restyle's layout or a
 * restored backup. Here its words or its actions are kept, never both
 * (`storedWords`), and an action's use of a row that is not among the
 * recipe's `rows` is dropped, as a link to one is, and so is its link to a
 * note that is not among its `notes`.
 */
export function insertStep(
  tx: Executor,
  row: Omit<Step, "ingredientIds"> & { partId: string; position: number },
  { rows, notes }: { rows: Pick<ReadonlySet<string>, "has">; notes: Pick<ReadonlySet<string>, "has"> }
): void {
  const { text, summary, actions } = storedWords(row);
  tx.insert(step)
    .values({
      id: row.id,
      partId: row.partId,
      position: row.position,
      title: row.title,
      text,
      summary,
      image: row.image,
      actions:
        actions?.map(({ noteIds, ...action }) => ({
          ...action,
          uses: action.uses.filter((use) => rows.has(use.ingredientId)),
          ...linksTo(noteIds, (id) => notes.has(id)),
        })) ?? null,
    })
    .run();
}

/** The same ordering and cross-part links for opening a recipe and rearranging it, each step with the words it reads as. */
export function readSteps(db: Executor, recipeId: string) {
  const stepRows = db
    .select({ id: step.id, partId: step.partId, title: step.title, text: step.text, summary: step.summary, image: step.image, actions: step.actions })
    .from(step)
    .innerJoin(part, eq(part.id, step.partId))
    .where(eq(part.recipeId, recipeId))
    .orderBy(asc(part.position), asc(step.position))
    .all()
    .map(printedWords);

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
