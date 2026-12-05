import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import recipes from "../../db/models/recipe/repo";
import timeline from "../../db/models/timeline/repo";
import { timelineEventInputSchema } from "../../domain/recipes/recipe";
import { NotFound } from "../../server/core/errors";
import { notFoundMiddleware } from "../../server/core/fn";
import { checkImage, releaseImages } from "../../server/core/imageRefs";

const recipeId = z.uuid();

export const ListTimelineInput = z.object({ recipeId });

export const CreateTimelineEventInput = z.object({ recipeId, event: timelineEventInputSchema });

export const DeleteTimelineEventInput = z.object({ id: z.uuid() });

/** A recipe's logged cooks, newest first. */
export const listTimeline = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .validator(ListTimelineInput)
  .handler(async ({ data }) => timeline.list(data.recipeId));

/**
 * Log a cook. Pulls `recipe.last_made` up to the recipe's latest date and
 * returns the stored event. 404 for an unknown recipe, so a stale page cannot
 * write an orphan row. An `image` must be a stored cook-log photo (a bare
 * `<uuid>.<ext>` in `images/timeline/`); anything else is refused, so the row
 * can never point a backup or a delete outside it. The photo is normally
 * uploaded onto the event afterwards, with `image` left null.
 */
export const createTimelineEvent = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(CreateTimelineEventInput)
  .handler(async ({ data }) => {
    if (!recipes.getById(data.recipeId)) throw new NotFound("recipe", data.recipeId);
    checkImage("timeline", data.event.image);
    return timeline.create(data.recipeId, data.event);
  });

/** Delete a logged cook and recompute the recipe's last made date. Its photo goes with it, once nothing else names the file. */
export const deleteTimelineEvent = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(DeleteTimelineEventInput)
  .handler(async ({ data }) => {
    const event = timeline.get(data.id);
    if (!event || !timeline.remove(data.id)) throw new NotFound("timeline event", data.id);
    if (event.image !== null) releaseImages([{ kind: "timeline", file: event.image }]);
    return { id: data.id };
  });
