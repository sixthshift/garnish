import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import library from "../../db/models/library/repo";
import { Id } from "../../domain/recipes/reference";
import { NotFound } from "../../server/core/errors";
import { notFoundMiddleware } from "../../server/core/fn";
import { savePractice } from "../../server/import/practice";

/** Every definition the household has linked to the library by hand, or to none. */
export const listDefinitionLinks = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .handler(async () => library.links());

/** A slug of the library: lower case words joined by hyphens. */
const Slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

/**
 * How a definition meets the library: `link` an entry, `none` for nothing in it, or
 * `names` to take the household's link away and match it by its names again.
 */
export const DefinitionLinkInput = z.object({
  definitionId: Id,
  link: z.discriminatedUnion("by", [
    z.object({ by: z.literal("entry"), entry: Slug }),
    z.object({ by: z.literal("none") }),
    z.object({ by: z.literal("names") }),
  ]),
});
export type DefinitionLinkInput = z.infer<typeof DefinitionLinkInput>;

export const setDefinitionLink = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(DefinitionLinkInput)
  .handler(async ({ data: { definitionId, link } }) => {
    const entry = link.by === "entry" ? link.entry : link.by === "none" ? null : undefined;
    if (!library.setLink(definitionId, entry)) throw new NotFound("definition", definitionId);
    return library.links();
  });

export const SavePracticeInput = z.object({ slug: Slug, index: z.number().int().nonnegative() });

/** A lesson's practice recipe saved as one of the household's, as an import nobody reviews saves; the one already here when it was saved before. */
export const savePracticeRecipe = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(SavePracticeInput)
  .handler(async ({ data }) => savePractice(data.slug, data.index));
