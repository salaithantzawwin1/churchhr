import { Layout } from "./layout";
import type { Flash } from "./layout";
import type { SessionUser } from "../session";
import { getDict, type Lang } from "../i18n";

type Common = { user: SessionUser; perms: Set<string>; flash?: Flash; lang?: Lang };

/** Administration → Auto logout: how long an idle browser stays signed in.
 *  The value is stored in app_settings and read by public/app.js through
 *  /session-config, so a change applies without a redeploy. */
export function AutoLogoutPage(props: Common & { minutes: number; min: number; max: number }) {
  const { user, perms, flash, lang, minutes, min, max } = props;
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
        </div>
        <p class="hint">{t("idle.note")}</p>
        <div class="actions">
          <button class="btn" type="submit">{t("dept.save")}</button>
        </div>
      </form>
    </Layout>
  );
}
