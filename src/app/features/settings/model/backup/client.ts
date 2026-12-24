import type { BackupCounts } from "./schema";

/** The multipart field a backup travels in. The restore route reads the same name. */
export const BACKUP_FIELD = "file";

/** Where a fresh backup downloads from. */
export const BACKUP_URL = "/api/backup.zip";

/**
 * The response header a backup download names its missing photos in: how many
 * the database named whose files were not on disk. The zip lists them in
 * `MISSING_IMAGES_FILE`.
 */
export const MISSING_IMAGES_HEADER = "x-garnish-missing-images";

/** The file inside a backup zip listing the photos it could not carry, one path a line; only there when one was missing. */
export const MISSING_IMAGES_FILE = "missing-images.txt";

/** Where a backup is posted to be checked (`?check=1`) or restored. */
export const RESTORE_URL = "/api/restore";

/**
 * What the backup holds beside what the database holds now, and how many house
 * style statements it carries that a restore leaves out (`unusedStatements`).
 * Nothing has been written.
 */
export type RestoreCheck = { createdAt: string; backup: BackupCounts; current: BackupCounts; unusedStatements: number };
/** What was put back, and the file name the old database was kept under in `backups/`. */
export type RestoreDone = { createdAt: string; counts: BackupCounts; snapshot: string };

/** A restore the server refused, with every reason; nothing was written. */
export class RestoreRefused extends Error {
  constructor(readonly problems: string[]) {
    super(problems[0] ?? "That backup could not be restored");
  }
}

/** The slice of `fetch` used here; injectable for tests. */
export type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

async function post<T>(url: string, file: File, fetcher: Fetcher): Promise<T> {
  const body = new FormData();
  body.append(BACKUP_FIELD, file);
  const response = await fetcher(url, { method: "POST", body });
  const payload = (await response.json().catch(() => ({}))) as T & { problems?: string[] };
  if (!response.ok) throw new RestoreRefused(payload.problems ?? [`That backup could not be read (${response.status})`]);
  return payload;
}

/** A backup fetched for saving: the zip, the name the server gave it, and how many photos it could not carry. */
export type DownloadedBackup = { blob: Blob; fileName: string; missingImages: number };

/** Fetch a fresh backup. Throws on a failed response. */
export async function downloadBackup(fetcher: Fetcher = fetch): Promise<DownloadedBackup> {
  const response = await fetcher(BACKUP_URL);
  if (!response.ok) throw new Error(`The backup could not be made (${response.status})`);
  const fileName = /filename="([^"]+)"/.exec(response.headers.get("content-disposition") ?? "")?.[1] ?? "garnish-backup.zip";
  const missingImages = Number(response.headers.get(MISSING_IMAGES_HEADER) ?? 0) || 0;
  return { blob: await response.blob(), fileName, missingImages };
}

/** Read and check a backup on the server without restoring it. Throws `RestoreRefused`. */
export function checkRestore(file: File, fetcher: Fetcher = fetch): Promise<RestoreCheck> {
  return post(`${RESTORE_URL}?check=1`, file, fetcher);
}

/** Replace the household's data with a backup. Throws `RestoreRefused`, having changed nothing. */
export function restore(file: File, fetcher: Fetcher = fetch): Promise<RestoreDone> {
  return post(RESTORE_URL, file, fetcher);
}
