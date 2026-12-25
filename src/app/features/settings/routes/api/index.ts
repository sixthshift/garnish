import { backupZipRoute, restoreRoute } from "./backup";
import { getDefinitionImageRoute, uploadDefinitionImageRoute } from "./definitionImages";
import { importLibraryRoute } from "./importLibrary";

/** Settings' server routes, Settings › Backup's (a whole library brought in, the backup taken, and a restore) and a definition's picture. Server only. */
export const settingsApiRoutes = [importLibraryRoute, backupZipRoute, restoreRoute, getDefinitionImageRoute, uploadDefinitionImageRoute] as const;
