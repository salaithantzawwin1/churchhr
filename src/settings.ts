import { sql } from "drizzle-orm";
import type { DB } from "./db/client";

/** Auto-logout minutes used when nothing is saved yet. Matches the old
 *  IDLE_TIMEOUT_SECONDS default of 20 minutes. */
export const IDLE_DEFAULT_MINUTES = 20;
export const IDLE_MIN_MINUTES = 1;
export const IDLE_MAX_MINUTES = 480;

/** Total life of a session (cookie + database row) when nothing is saved. */
export const SESSION_DAYS_DEFAULT = 7;
export const SESSION_DAYS_MIN = 1;
export const SESSION_DAYS_MAX = 365;

const IDLE_KEY = "idle_timeout_minutes";
const SESSION_KEY = "session_ttl_days";

function inRange(value: unknown, min: number, max: number): number | null {
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

/** Reads one integer setting. Never throws: a database that has not run 0050
 *  yet (or a deleted row) falls back to the default instead of breaking every
 *  page render. */
async function readSetting(db: DB, key: string, min: number, max: number, fallback: number): Promise<number> {
  try {
    const row = (await db.all<{ value: string }>(
      sql`SELECT value FROM app_settings WHERE key = ${key} LIMIT 1`,
    ))[0];
    return inRange(row?.value, min, max) ?? fallback;
  } catch {
    return fallback;
  }
}

async function writeSetting(db: DB, key: string, value: number): Promise<void> {
  await db.run(sql`
    INSERT INTO app_settings (key, value, updated_at)
    VALUES (${key}, ${String(value)}, unixepoch())
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`);
}

/** Saved auto-logout delay, or the default. */
export function loadIdleTimeoutMinutes(db: DB): Promise<number> {
  return readSetting(db, IDLE_KEY, IDLE_MIN_MINUTES, IDLE_MAX_MINUTES, IDLE_DEFAULT_MINUTES);
}

export async function saveIdleTimeoutMinutes(db: DB, minutes: number): Promise<void> {
  await writeSetting(db, IDLE_KEY, inRange(minutes, IDLE_MIN_MINUTES, IDLE_MAX_MINUTES) ?? IDLE_DEFAULT_MINUTES);
}

/** Saved session lifetime in days, or the default. */
export function loadSessionTtlDays(db: DB): Promise<number> {
  return readSetting(db, SESSION_KEY, SESSION_DAYS_MIN, SESSION_DAYS_MAX, SESSION_DAYS_DEFAULT);
}

export async function saveSessionTtlDays(db: DB, days: number): Promise<void> {
  await writeSetting(db, SESSION_KEY, inRange(days, SESSION_DAYS_MIN, SESSION_DAYS_MAX) ?? SESSION_DAYS_DEFAULT);
}
