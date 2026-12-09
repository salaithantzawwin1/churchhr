import { sql } from "drizzle-orm";
import type { DB } from "./db/client";

/** Auto-logout minutes used when nothing is saved yet. Matches the old
 *  IDLE_TIMEOUT_SECONDS default of 20 minutes. */
export const IDLE_DEFAULT_MINUTES = 20;
export const IDLE_MIN_MINUTES = 1;
export const IDLE_MAX_MINUTES = 480;

const IDLE_KEY = "idle_timeout_minutes";

function validMinutes(value: unknown): number | null {
  const n = Number(value);
  if (!Number.isInteger(n) || n < IDLE_MIN_MINUTES || n > IDLE_MAX_MINUTES) return null;
  return n;
}

/** Saved auto-logout delay, or the default. Never throws: a database that has
 *  not run 0050 yet (or a deleted row) falls back to the default instead of
 *  breaking every page render. */
export async function loadIdleTimeoutMinutes(db: DB): Promise<number> {
  try {
    const row = (await db.all<{ value: string }>(
      sql`SELECT value FROM app_settings WHERE key = ${IDLE_KEY} LIMIT 1`,
    ))[0];
    return validMinutes(row?.value) ?? IDLE_DEFAULT_MINUTES;
  } catch {
    return IDLE_DEFAULT_MINUTES;
  }
}

export async function saveIdleTimeoutMinutes(db: DB, minutes: number): Promise<void> {
  const value = validMinutes(minutes) ?? IDLE_DEFAULT_MINUTES;
  await db.run(sql`
    INSERT INTO app_settings (key, value, updated_at)
    VALUES (${IDLE_KEY}, ${String(value)}, unixepoch())
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`);
}
