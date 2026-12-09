import { Layout } from "./layout";
import type { Flash } from "./layout";
import type { SessionUser } from "../session";
import { getDict, type Lang } from "../i18n";

type Common = { user: SessionUser; perms: Set<string>; flash?: Flash; lang?: Lang };

type Ranges = { minutes: number; min: number; max: number; days: number; minDays: number; maxDays: number };

/** Administration → Session settings: how long an idle browser stays signed
 *  in, and how long one session lasts in total. Both values live in
 *  app_settings; public/app.js and the login handler read them, so a change
 *  applies without a redeploy. */
export function AutoLogoutPage(props: Common & Ranges) {
  const { user, perms, flash, lang, minutes, min, max, days, minDays, maxDays } = props;
  const t = getDict(lang ?? "en");
  return (
    <Layout title={t("idle.title")} lang={lang} user={user} perms={perms} active="/admin/settings" flash={flash ?? null}>
      <div class="page-head">
        <div>
          <h1>{t("idle.title")}</h1>
          <p class="page-sub">{t("idle.intro")}</p>
        </div>
        <div class="page-head-actions">
          <a class="btn secondary" href="/">{t("nav.dashboard")}</a>
        </div>
      </div>

      <form method="post" action="/admin/settings" class="card brand-form">
        <div class="form-grid">
          <label class="field">
            <span class="lbl">{t("idle.minutes")}</span>
            <input type="number" name="idle_minutes" value={minutes} min={min} max={max} step={1}
              inputmode="numeric" required />
            <span class="field-hint">{t("idle.hint")}</span>
          </label>
          <label class="field">
            <span class="lbl">{t("session.days")}</span>
            <input type="number" name="session_days" value={days} min={minDays} max={maxDays} step={1}
              inputmode="numeric" required />
            <span class="field-hint">{t("session.daysHint")}</span>
          </label>
        </div>
        <p class="hint">{t("idle.note")}</p>
        <div class="actions">
          <button class="btn" type="submit">{t("dept.save")}</button>
        </div>
      </form>
    </Layout>
  );
}
