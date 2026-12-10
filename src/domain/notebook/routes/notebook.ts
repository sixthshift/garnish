import { createRoute } from "@tanstack/react-router";
import { listNotes } from "../../../api/rpc/notebook";
import { lazyPage } from "../../../lib/lazyPage";
import { Route as rootRoute } from "../../../routes/root";
import type { Note } from "../notebook";

export type NotebookData = {
  /** The notes as last read, or null when they could not be read (away from home, never read on this device). */
  notes: Note[] | null;
};

export const notebookRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "notebook",
  // A failed read is not an error page: notes jotted here while away still show, and land when the phone is home.
  loader: async (): Promise<NotebookData> => ({ notes: await listNotes().catch(() => null) }),
  component: lazyPage(() => import("../pages/NotebookPage"), "NotebookPage"),
});
