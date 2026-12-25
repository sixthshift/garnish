// The server's one start: create DATA_DIR, open, migrate and seed the database, put right a restore stopped part-way,
// arm the alarms and the auto planner.
// Tried at load and again on a later request when it failed (`createBooter`), so a failure is not
// sticky; the health route reports it.
import backups from "../../db/models/backup/repo";
import { giveStarterPictures } from "../../db/seed/starterPictures";
import { messageFrom } from "../../lib/errors";
import { generationOfSnapshot, sweepRestores } from "../backup/restore";
import { autoPlanner } from "../plan/autoPlanner";
import { alarms } from "../push/alarms";
import { boot, createBooter } from "./boot";
import { getDb } from "./db";
import diagnostics from "./diagnostics";
import { moveIngredientPictures } from "./images";

export const startup = createBooter(() => {
  const { dataDir } = boot();
  getDb();
  // A restore stopped part-way: the photos that match the database put back, and its leftovers cleared.
  const swept = sweepRestores(dataDir, backups.generation(), generationOfSnapshot);
  if (swept.putBack !== null || swept.removed.length > 0 || swept.stranded.length > 0) {
    diagnostics.record({
      source: "server",
      level: "warning",
      name: "restore",
      message:
        swept.putBack === null
          ? "Cleared what an interrupted restore left behind"
          : swept.putBack.from === "backup"
            ? "A restore was interrupted after it replaced the data: its photos were put in place"
            : "A restore was interrupted before it replaced the data: the photos from before it were put back",
      detail: { ...swept },
    });
  }
  // After the restore is put right, since it moves `images/`. A missing picture never stops the server.
  try {
    moveIngredientPictures(dataDir);
    giveStarterPictures(getDb(), dataDir);
  } catch (error) {
    diagnostics.record({
      source: "server",
      level: "warning",
      name: "ingredient-pictures",
      message: `The ingredients' pictures could not be put in place: ${messageFrom(error)}`,
    });
  }
  // Timer alarms set before a restart still fire.
  alarms.arm();
  // Planning on its own: armed for the set hour, and catching up on a run missed while the server was down.
  autoPlanner.arm();
});
