import { createServerFn } from "@tanstack/react-start";
import backups from "../../db/models/backup/repo";
import { notFoundMiddleware } from "../../server/core/fn";

// Backup and restore themselves are server routes (`src/app/features/settings/routes/api/`), since a file goes up and down.

/**
 * How many restores the database has had (decisions.md row 244). A device
 * reads it before sending the changes it queued, its shopping ticks or its
 * notebook edits, and drops them when it has changed: they were made against
 * data a restore has since replaced.
 */
export const restoreGeneration = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .handler(async () => ({ generation: backups.generation() }));
