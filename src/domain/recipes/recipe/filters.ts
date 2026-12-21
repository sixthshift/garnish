import { z } from "zod";

export const tagMatchSchema = z.enum(["any", "all"]);
export type TagMatch = z.infer<typeof tagMatchSchema>;

/**
 * The tags the filter bar shows as selected: the legacy `tag` param (still
 * used by the recipe view's tag chip links) folded into `tags`, de-duplicated
 * and blanks dropped. Pure.
 */
export function selectedTags(tag: string | undefined, tags: readonly string[] | undefined): string[] {
  const all = [tag, ...(tags ?? [])].map((t) => t?.trim()).filter((t): t is string => Boolean(t));
  return [...new Set(all)];
}
