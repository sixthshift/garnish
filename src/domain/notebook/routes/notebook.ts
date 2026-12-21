import { createRoute } from "@tanstack/react-router";
import { restoreGeneration } from "../../../api/rpc/backup";
import { listNotes } from "../../../api/rpc/notebook";
import { lazyPage } from "../../../lib/lazyPage";
import { Route as rootRoute } from "../../../routes/root";
import type { Note } from "../notebook";

export type NotebookData = {
  /** The notes as last read, or null when they could not be read (away from home, never read on this device). */
  notes: Note[] | null;
  /** The restore generation the notes were read under, or null when it could not be read (offline). */
  generation: number | null;
};

export const notebookRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "notebook",
  // A failed read is not an error page: notes jotted here while away still show, and land when the phone is home.
  loader: async (): Promise<NotebookData> => {
    const [notes, generation] = await Promise.all([
      listNotes().catch(() => null),
      restoreGeneration().then(
        (read) => read.generation,
        () => null
      ),
    ]);
    return { notes, generation };
  },
  component: lazyPage(() => import("../pages/NotebookPage"), "NotebookPage"),
});
