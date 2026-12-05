// The server's one start: create DATA_DIR, open, migrate and seed the database, arm the alarms.
// Tried at load and again on a later request when it failed (`createBooter`), so a failure is not
// sticky; the health route reports it.
import { alarms } from "../push/alarms";
import { boot, createBooter } from "./boot";
import { getDb } from "./db";

export const startup = createBooter(() => {
  boot();
  getDb();
  // Timer alarms set before a restart still fire.
  alarms.arm();
});
