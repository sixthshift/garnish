import { backupZipRoute, restoreRoute } from "./backup";
import { getFoodImageRoute, uploadFoodImageRoute } from "./foodImages";
import { importLibraryRoute } from "./importLibrary";

/** Settings' server routes, Settings › Backup's (a whole library brought in, the backup taken, and a restore) and a food's picture. Server only. */
export const settingsApiRoutes = [importLibraryRoute, backupZipRoute, restoreRoute, getFoodImageRoute, uploadFoodImageRoute] as const;
