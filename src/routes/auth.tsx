import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { eq, sql } from "drizzle-orm";
import type { AppEnv } from "../env";
import { getDb, type DB } from "../db/client";
import { users, loginAttempts } from "../db/schema";
import { hashIterations, hashPassword, parseIterations, verifyPassword } from "../auth";
import { checkPasswordPolicy } from "../password";
import { logAudit } from "../audit";
import { isHttpsRequest } from "../util";
import {
  getSessionUser,
  createSession,
  destroySession,
  nowSeconds,
  purgeExpiredSessions,
  destroyOtherSessions,
} from "../session";
import { LoginPage, ProfilePage } from "../views/auth";
import { getDict } from "../i18n";
import type { Flash } from "../views/layout";
import { loadBranding } from "../branding";
import { loadIdleTimeoutMinutes, loadSessionTtlDays } from "../settings";
import { clearAccessCache, forgetSession, rememberDisplayName } from "../middleware";

const MAX_FAILED_ATTEMPTS = 10;
const LOCK_SECONDS = 600;
const LAST_USER_COOKIE = "last_user";
const LAST_USER_MAX_AGE = 60 * 60 * 24 * 365;
/** Why the visitor is on the login page. The idle timer sets it in the browser
 * and GET /logout sets it on the server, because a redirect chain can drop the
 * ?msg= query (an already-dead session sends /logout?auto=1 straight to
 * /login). GET /login reads it and shows the warning. */
const LOGOUT_REASON_COOKIE = "logout_reason";
const LOGOUT_REASON_MAX_AGE = 120;
/** "Save password" keeps the session cookie on this device; otherwise the
 * cookie dies with the browser so reopening it requires signing in again.
 * Either way the total lifetime is the administrator's session setting. */

// Per-IP sliding window: at most 10 attempts inside 10 minutes, else 15-min wait.
const IP_WINDOW_SECONDS = 600;
const IP_MAX_ATTEMPTS = 25;
const IP_WAIT_SECONDS = 900;

/** Counted inside the sliding window; prunes old rows opportunistically. */
async function ipRateLimited(db: DB, ip: string, now: number): Promise<boolean> {
  const rows = await db.all<{ n: number }>(
    sql`SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ${ip} AND at > ${now - IP_WINDOW_SECONDS}`,
  );
  return Number(rows[0]?.n ?? 0) >= IP_MAX_ATTEMPTS;
}

async function recordAttempt(db: DB, ip: string, now: number): Promise<void> {
  await db.insert(loginAttempts).values({ ip, at: now });
  // Keep the log bounded: drop window-adjacent old rows occasionally.
  if (Math.random() < 0.05) {
    await db.all(sql`DELETE FROM login_attempts WHERE at < ${now - IP_WINDOW_SECONDS * 3}`);
  }
}

/** Public routes: reachable without a session, registered before requireAuth. */
export const publicAuthRoutes = new Hono<AppEnv>();

publicAuthRoutes.get("/login", async (c) => {
  const lang = c.get("lang");
  const token = getCookie(c, "session");
  if (token) {
    const db = getDb(c.env);
    const user = await getSessionUser(db, token);
    if (user) return c.redirect(user.mustChangePassword ? "/profile?msg=change" : "/", 302);
  }
  // Bounced back by the client-side idle timer? The query or the marker cookie
  // set by public/app.js and GET /logout is enough.
  const t = getDict(c.get("lang"));
  const autoLoggedOut =
    c.req.query("msg") === "auto-logout" || getCookie(c, LOGOUT_REASON_COOKIE) === "idle";
  const flash = autoLoggedOut
    ? { kind: "warn" as const, text: t("login.autoLogout") }
    : undefined;
  // Remember only a username that actually signed in (set on success below).
  const rawLastUser = getCookie(c, LAST_USER_COOKIE);
  let lastUser: string | undefined;
  if (rawLastUser) {
    try { lastUser = decodeURIComponent(rawLastUser); } catch { lastUser = rawLastUser; }
  }
  const branding = await loadBranding(getDb(c.env));
  return c.html(<LoginPage lang={lang} flash={flash} username={lastUser} branding={branding} />);
});

/** Auto-logout delay for public/app.js, set in Administration → Auto logout.
 *  Public and identical for every visitor: it holds no personal data. */
publicAuthRoutes.get("/session-config", async (c) => {
  const minutes = await loadIdleTimeoutMinutes(getDb(c.env));
  return c.json({ idleSeconds: minutes * 60 }, 200, {
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex",
  });
});

/** Public brand mark: the photo set in Administration → Login branding. */
publicAuthRoutes.get("/branding/photo", async (c) => {
  const db = getDb(c.env);
  const row = (await db.all<{ photo: ArrayBuffer | number[] | null; updatedAt: number }>(sql`
    SELECT photo, updated_at AS updatedAt FROM app_branding WHERE id = 1 LIMIT 1`))[0];
  if (!row?.photo) return c.notFound();
  const bytes = Array.isArray(row.photo) ? Uint8Array.from(row.photo) : new Uint8Array(row.photo);
  const etag = `W/"brand-${row.updatedAt}-${bytes.byteLength}"`;
  const headers = {
    "Content-Type": "image/webp",
    "Content-Length": String(bytes.byteLength),
    "Cache-Control": "public, max-age=300",
    ETag: etag,
  };
  if (c.req.header("if-none-match") === etag) return new Response(null, { status: 304, headers });
  return new Response(bytes, { headers });
});

publicAuthRoutes.post("/login", async (c) => {
  const body = await c.req.parseBody();
  const username = String(body.username ?? "").trim();
  const password = String(body.password ?? "");
  const db = getDb(c.env);
  const now = nowSeconds();
  const t = getDict(c.get("lang"));

  const remember = String(body.remember ?? "") === "1";
  const branding = await loadBranding(db);
  const fail = (msg: string, status: 401 | 429 = 401) =>
    c.html(<LoginPage error={msg} username={username} remember={remember} lang={c.get("lang")} branding={branding} />, status);

  // ---- per-IP sliding-window rate limit (independent of the account checks,
  // so it stops brute-forcing different usernames from one address) ----
  const ip =
    c.req.header("CF-Connecting-IP") ||
    c.req.header("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "local";
  if (await ipRateLimited(db, ip, now)) return fail(t("login.rateLimited"), 429);

  // Exact match first, then a case-insensitive one when it is unambiguous: a
  // capitalised username is a typing slip, not a wrong password.
  let user = (await db.select().from(users).where(eq(users.username, username)).limit(1))[0];
  if (!user && username) {
    const ci = await db.select().from(users)
      .where(sql`lower(${users.username}) = ${username.toLowerCase()}`).limit(2);
    if (ci.length === 1 && ci[0]) user = ci[0];
  }
  if (!user || user.active !== 1) {
    // Spend the same PBKDF2 work as a real check so response timing does not
    // reveal whether a username exists.
    await hashPassword(password || "x", parseIterations(c.env.PBKDF2_ITERATIONS));
    await recordAttempt(db, ip, now);
    return fail(t("login.error"));
  }
  if (user.lockedUntil > now) return fail(t("login.locked"), 429);

  const ok = password.length > 0 && (await verifyPassword(password, user.passwordHash));
  if (!ok) {
    await recordAttempt(db, ip, now);
    // A lockout that has already run out starts a fresh count, otherwise the
    // next single typo would immediately lock the account for another window.
    const expiredLock = user.lockedUntil > 0 && user.lockedUntil <= now;
    const attempts = (expiredLock ? 0 : user.failedAttempts) + 1;
    const lockedUntil = attempts >= MAX_FAILED_ATTEMPTS ? now + LOCK_SECONDS : expiredLock ? 0 : user.lockedUntil;
    await db
      .update(users)
      .set({ failedAttempts: attempts, lockedUntil })
      .where(eq(users.id, user.id));
    await logAudit(db, {
      action: lockedUntil > now ? "login.locked" : "login.failed",
      entity: "session", entityId: null,
      userId: user.id, username: user.username,
      ip, userAgent: c.req.header("user-agent") ?? "",
      method: "POST", path: new URL(c.req.url).pathname, status: 401,
    });
    return fail(t("login.error"));
  }

  await db.update(users).set({ failedAttempts: 0, lockedUntil: 0 }).where(eq(users.id, user.id));
  // Upgrade the stored hash when PBKDF2_ITERATIONS has been raised since this
  // account last chose a password. The password is already verified in memory,
  // so this costs one more derivation on that account's first sign-in and no
  // migration or forced reset is needed.
  const targetIterations = parseIterations(c.env.PBKDF2_ITERATIONS);
  const storedIterations = hashIterations(user.passwordHash);
  if (storedIterations !== null && storedIterations < targetIterations) {
    await db
      .update(users)
      .set({ passwordHash: await hashPassword(password, targetIterations) })
      .where(eq(users.id, user.id));
  }
  // A good sign-in clears this address's recent failures: an office shares one
  // public IP, so one person's typos must not lock everybody else out.
  await db.all(sql`DELETE FROM login_attempts WHERE ip = ${ip}`);
  const ttlSeconds = (await loadSessionTtlDays(db)) * 24 * 60 * 60;
  const token = await createSession(db, user.id, ttlSeconds);
  setCookie(c, "session", token, {
    path: "/",
    httpOnly: true,
    sameSite: "Lax",
    // No maxAge unless the user asked to save it: a browser-session cookie
    // stops the app from silently signing in when the browser is reopened.
    ...(remember ? { maxAge: ttlSeconds } : {}),
    secure: isHttpsRequest(c),
  });
  setCookie(c, LAST_USER_COOKIE, encodeURIComponent(user.username), {
    path: "/",
    httpOnly: true,
    sameSite: "Lax",
    maxAge: LAST_USER_MAX_AGE,
    secure: isHttpsRequest(c),
  });
  deleteCookie(c, LOGOUT_REASON_COOKIE, { path: "/" });
  await purgeExpiredSessions(db);
  await logAudit(db, {
    action: "login.success",
    entity: "session", entityId: null,
    userId: user.id, username: user.username,
    summary: remember ? "remember" : null,
    ip, userAgent: c.req.header("user-agent") ?? "",
    method: "POST", path: new URL(c.req.url).pathname, status: 302,
  });
  return c.redirect(user.mustChangePassword === 1 ? "/profile?msg=change" : "/", 302);
});

/** Protected profile/logout routes; registered after requireAuth. */
export const profileRoutes = new Hono<AppEnv>();

/** GET support for the idle auto-logout link (browser navigates, not posts). */
profileRoutes.get("/logout", async (c) => {
  const db = getDb(c.env);
  const token = getCookie(c, "session");
  if (token) await destroySession(db, token);
  forgetSession(token);
  deleteCookie(c, "session", { path: "/" });
  if (c.req.query("auto")) {
    setCookie(c, LOGOUT_REASON_COOKIE, "idle", {
      path: "/",
      maxAge: LOGOUT_REASON_MAX_AGE,
      httpOnly: true,
      sameSite: "Lax",
      secure: isHttpsRequest(c),
    });
    return c.redirect("/login?msg=auto-logout", 302);
  }
  return c.redirect("/login", 302);
});

profileRoutes.post("/logout", async (c) => {
  const db = getDb(c.env);
  const token = getCookie(c, "session");
  if (token) await destroySession(db, token);
  forgetSession(token);
  deleteCookie(c, "session", { path: "/" });
  return c.redirect("/login", 302);
});

profileRoutes.get("/profile", (c) => {
  const user = c.get("user");
  const t = getDict(c.get("lang"));
  const q = c.req.query();
  let flash: Flash = null;
  if (q.ok === "name") flash = { kind: "ok", text: t("profile.nameSaved") };
  else if (q.err === "name") flash = { kind: "err", text: t("profile.nameTooLong") };
  else if (q.ok) flash = { kind: "ok", text: t("profile.changed") };
  else if (q.msg === "change") flash = { kind: "warn", text: t("profile.mustChange") };
  else if (q.err === "wrong") flash = { kind: "err", text: t("profile.errWrong") };
  else if (q.err === "weak") flash = { kind: "err", text: t("profile.errWeak") };
  else if (q.err === "policy") flash = { kind: "err", text: `${t("profile.errPolicy")}` };
  else if (q.err === "mismatch") flash = { kind: "err", text: t("profile.errMismatch") };
  return c.html(
    <ProfilePage username={user.username} displayName={user.displayName ?? ""}
      mustChange={user.mustChangePassword} flash={flash} lang={c.get("lang")} />,
  );
});

/** Anyone may rename themselves: the byline and the review credit prefer this
 * name over the login handle, while admin edits cover other accounts. */
profileRoutes.post("/profile/name", async (c) => {
  const user = c.get("user");
  const body = await c.req.parseBody();
  const name = String(body.display_name ?? "").trim();
  if (name.length > 80) return c.redirect("/profile?err=name", 302);
  const db = getDb(c.env);
  await db.update(users).set({ displayName: name }).where(eq(users.id, user.id));
  // The topbar reads the cached session, so show the new name at once.
  rememberDisplayName(user.id, name || null);
  return c.redirect("/profile?ok=name", 302);
});

profileRoutes.post("/profile", async (c) => {
  const user = c.get("user");
  const body = await c.req.parseBody();
  const current = String(body.current_password ?? "");
  const next = String(body.new_password ?? "");
  const confirm = String(body.confirm_password ?? "");
  const redirect = (err?: string) =>
    c.redirect(err ? `/profile?err=${err}` : "/profile?ok=1", 302);

  if (next.length < 8) return redirect("weak");
  const pwFail = checkPasswordPolicy(next);
  if (pwFail) return redirect("policy");
  if (next !== confirm) return redirect("mismatch");

  const db = getDb(c.env);
  const [row] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
  if (!row) return redirect("wrong");
  const ok = await verifyPassword(current, row.passwordHash);
  if (!ok) return redirect("wrong");

  const iterations = parseIterations(c.env.PBKDF2_ITERATIONS);
  const passwordHash = await hashPassword(next, iterations);
  await db
    .update(users)
    .set({ passwordHash, mustChangePassword: 0 })
    .where(eq(users.id, user.id));
  // A changed password signs out the account's other devices but keeps this one.
  await destroyOtherSessions(db, user.id, getCookie(c, "session") ?? null);
  clearAccessCache();
  return redirect();
});
