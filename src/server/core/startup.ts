// The server's one start: create DATA_DIR, open, migrate and seed the database, arm the alarms and the auto planner.
// Tried at load and again on a later request when it failed (`createBooter`), so a failure is not
// sticky; the health route reports it.
import { autoPlanner } from "../plan/autoPlanner";
import { alarms } from "../push/alarms";
import { boot, createBooter } from "./boot";
import { getDb } from "./db";

export const startup = createBooter(() => {
  boot();
  getDb();
  // Timer alarms set before a restart still fire.
  alarms.arm();
  // Planning on its own: armed for the set hour, and catching up on a run missed while the server was down.
  autoPlanner.arm();
});
