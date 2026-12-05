import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

export const DEFAULT_DATA_DIR = "./data";

/** Resolve the runtime volume from `DATA_DIR`, defaulting to `./data`. */
export function dataDir(env: Record<string, string | undefined> = process.env): string {
  const dir = env.DATA_DIR?.trim();
  return resolve(dir && dir.length > 0 ? dir : DEFAULT_DATA_DIR);
}

/** Where backups, and the copies a restore keeps of what it replaced, are written: `<DATA_DIR>/backups`. */
export function backupsDir(root: string = dataDir()): string {
  return join(root, "backups");
}

/** Create the runtime volume if it is missing. Idempotent. Returns the absolute path. */
export function ensureDataDir(dir: string = dataDir()): string {
  mkdirSync(dir, { recursive: true });
  return dir;
}

/** Everything that must happen before the first request. */
export function boot(): { dataDir: string } {
  return { dataDir: ensureDataDir() };
}

/** Whether the server could start: up, or why not and how many tries in a row have failed. */
export type BootStatus = { ok: true } | { ok: false; error: string; failures: number; at: string };

/** A start that is tried again on a later request rather than given up on. */
export type Booter = {
  /** The last attempt's outcome; null before the first. */
  status: () => BootStatus | null;
  /** Start if not yet started and the last failure is old enough to try again; returns the outcome. */
  ensure: () => BootStatus;
};

export type BooterOptions = {
  /** No more than one attempt per this long after a failure. */
  retryMs?: number;
  /** After this many failures in a row the process exits non-zero, for the container's restart policy to start it fresh. */
  maxFailures?: number;
  /** Injectable for tests: exits the process, after the current response has gone. */
  exit?: (code: number) => void;
  now?: () => number;
  log?: (message: string) => void;
};

/** A database that cannot open or migrate is tried again no more often than this. */
export const BOOT_RETRY_MS = 10_000;
/** Failed starts in a row before the process gives up and exits. */
export const BOOT_MAX_FAILURES = 5;

/**
 * Run `start` (open, migrate, seed, arm the alarms) once it succeeds, and not
 * before. A failure is remembered for `retryMs`, during which requests are
 * answered from it without trying again; after that the next request tries
 * again, so a volume mounted late or a lock released recovers on its own.
 * After `maxFailures` failures in a row the process exits with 1, since
 * Docker restarts a process that exits but not one that is merely unhealthy.
 */
export function createBooter(start: () => void, opts: BooterOptions = {}): Booter {
  const retryMs = opts.retryMs ?? BOOT_RETRY_MS;
  const maxFailures = opts.maxFailures ?? BOOT_MAX_FAILURES;
  const now = opts.now ?? Date.now;
  const log = opts.log ?? ((message: string) => console.error(message));
  const exit = opts.exit ?? ((code: number) => void setTimeout(() => process.exit(code), 250));
  let status: BootStatus | null = null;
  let lastTry = 0;
  return {
    status: () => status,
    ensure() {
      if (status?.ok) return status;
      if (status && now() - lastTry < retryMs) return status;
      lastTry = now();
      try {
        start();
        status = { ok: true };
      } catch (error) {
        const failures = (status?.ok === false ? status.failures : 0) + 1;
        const message = error instanceof Error ? error.message : String(error);
        status = { ok: false, error: message, failures, at: new Date(lastTry).toISOString() };
        log(`garnish could not start (attempt ${failures} of ${maxFailures}): ${message}`);
        if (failures >= maxFailures) {
          log(`garnish gave up after ${failures} failed starts; exiting so it can be restarted`);
          exit(1);
        }
      }
      return status;
    },
  };
}
