-- App-wide settings an administrator can change without a redeploy. One row per
-- key, so a new setting needs no schema change. The idle auto-logout timer
-- (Administration -> Auto logout) is stored here; a missing row means "use the
-- built-in default".
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
