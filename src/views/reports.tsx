import { Layout, type Flash } from "./layout";
import type { SessionUser } from "../session";
import { countLabel, getDict, type Lang } from "../i18n";
import { qs } from "../util";

type Common = { user: SessionUser; perms: Set<string>; flash?: Flash; lang?: Lang };

export type ReportListRow = {
  id: number;
  report_date: string;
  title: string;
  status: string;
  state_name: string;
  state_name_en: string | null;
  township: string | null;
  author_id: number;
  region_id: number;
  author_name: string;
  attendance: number | null;
  new_contacts: number | null;
  follow_ups: number | null;
};

export type ReportFormValues = Record<string, string>;

export type ReportDetail = ReportListRow & {
  body: string;
  challenges: string | null;
  prayer_requests: string | null;
  next_steps: string | null;
  review_note: string | null;
  reviewer_name: string | null;
  created_at: number;
  updated_at: number;
  reviewed_at: number | null;
};

/** One saved edit: `changes` is the JSON string written by the edit route. */
export type ReportEdit = {
  id: number;
  edited_at: number;
  editor_name: string;
  changes: string;
};

type ReportEditChange = { field: string; from: string | null; to: string | null };

const EDIT_FIELD_KEYS: Record<string, string> = {
  report_date: "rep.date",
  region_id: "rep.state",
  township: "rep.township",
  title: "rep.titleField",
  body: "rep.body",
  attendance: "rep.attendance",
  new_contacts: "rep.newContacts",
  follow_ups: "rep.followUps",
  challenges: "rep.challenges",
  prayer_requests: "rep.prayer",
  next_steps: "rep.nextSteps",
};
const LONG_EDIT_FIELDS = new Set(["body", "challenges", "prayer_requests", "next_steps"]);

function parseEditChanges(raw: string): ReportEditChange[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is ReportEditChange =>
        !!c && typeof c.field === "string" &&
        (typeof c.from === "string" || c.from === null) &&
        (typeof c.to === "string" || c.to === null),
    );
  } catch {
    return [];
  }
}

/** Region diffs store ids; everything else is already display text. */
function editValue(value: string | null, field: string, regionNames: Record<number, string>): string {
  if (value === null || value === "") return "—";
  if (field === "region_id") return regionNames[Number(value)] ?? `#${value}`;
  return value;
}

/** State label in the UI language (English falls back to the Myanmar name). */
function stateName(r: { state_name: string; state_name_en: string | null }, lang: Lang) {
  return lang !== "mm" && r.state_name_en ? r.state_name_en : r.state_name;
}

/** D1 stores unix seconds; show "YYYY-MM-DD HH:MM" in Myanmar time (UTC+6:30),
 * matching the report dates, instead of the Worker's UTC clock. */
const YANGON_OFFSET_SECONDS = 6.5 * 3600;
function stamp(unix: number | null | undefined) {
  if (!unix) return "";
  return new Date((unix + YANGON_OFFSET_SECONDS) * 1000).toISOString().slice(0, 16).replace("T", " ");
}

function statusLabel(t: (key: string) => string, status: string) {
  if (status === "reviewed") return t("rep.statusReviewed");
  if (status === "draft") return t("rep.statusDraft");
  return t("rep.statusSubmitted");
}

export function ReportsListPage(props: Common & {
  rows: ReportListRow[];
  total: number;
  range: { from: string; to: string };
  team: boolean;
  status: string;
  quickRanges: { key: string; label: string; from: string; to: string }[];
  canCreate: boolean;
  canReview: boolean;
  /** Submitted reports not reviewed yet in this range (leaders only). */
  awaiting?: number;
  authors?: { id: number; username: string }[];
  authorId?: number | null;
  /** True when the caller already has today's report in any status. */
  todaySubmitted?: boolean;
  /** Today's report id, so the button can reopen it instead of offering a new one. */
  todayReportId?: number | null;
}) {
  const {
    user, perms, flash, lang, rows, total, range, team, status, quickRanges,
    canCreate, canReview, awaiting = 0, authors = [], authorId = null,
    todaySubmitted = false, todayReportId = null,
  } = props;
  const L = lang ?? "en";
  const t = getDict(L);
  const columns = 5 + (team ? 1 : 0);
  const allTime = range.from === "2000-01-01";
  const rangeText = allTime ? t("rep.allTime") : `${range.from} → ${range.to}`;
  const linkQs = (from: string, to: string, withTeam = team) => qs({
    from, to, scope: withTeam ? "team" : null, status: status || null,
    author: withTeam && authorId ? String(authorId) : null,
  });
  // The detail page's back button returns to this exact filtered view instead
  // of the unfiltered list.
  const listHref = `/reports${linkQs(range.from, range.to)}`;
  const needsReviewHref = `/reports${qs({
    from: range.from, to: range.to, scope: team ? "team" : null, status: "submitted",
    author: team && authorId ? String(authorId) : null,
  })}`;
  return (
    <Layout title={t("rep.title")} lang={lang} user={user} perms={perms} active="/reports" flash={flash ?? null}>
      <div class="page-head">
        <h1>
          {t("rep.title")}
          <span class="count-pill">{countLabel(t, "rep.count", total)}</span>
        </h1>
        <div class="actions" style="margin:0">
          <a class="btn secondary" href={`/reports/export${linkQs(range.from, range.to)}`}>
            {t("rep.exportCsv")}
          </a>
          {canCreate && (todaySubmitted
            ? (
              <a class="btn secondary" href={todayReportId ? `/reports/${todayReportId}` : "/reports"}
                 aria-disabled="true" title={t("rep.todayDone")}>
                {t("rep.todayDone")}
              </a>
            )
            : <a class="btn" href="/reports/new">{t("rep.new")}</a>)}
        </div>
      </div>

      <details class="filter-box reports-filter-box" open>
        <summary>
          <span>{t("rep.filter")} <span class="range">{rangeText}</span>{status && <span class="range"> · {statusLabel(t, status)}</span>}</span>
          <span class="chev" aria-hidden="true">▾</span>
        </summary>
        <form method="get" action="/reports" class="filters reports-filter" data-remember>
          <input type="hidden" name="scope" value={team ? "team" : ""} />
          <div class="reports-chip-row">
            {canReview && (
              <div class="tabs reports-tabs" role="group" aria-label={t("rep.scope")}
                   onkeydown="if(event.key==='Enter'){const el=event.target;if(el&&el.dataset&&el.dataset.scope){event.preventDefault();const f=el.closest('form');if(f){const h=f.querySelector('input[name=scope]');if(h)h.value=el.dataset.scope==='team'?'team':'';f.submit();}}}">
                <button type="button" data-scope="mine" class={`btn sm ${team ? "secondary" : ""}`}
                        aria-pressed={!team ? "true" : "false"}
                        onclick="{const d=this.closest('form');const s=d.querySelector('input[name=scope]');if(s)s.value='';d.submit();}">
                  {t("rep.mine")}
                </button>
                <button type="button" data-scope="team" class={`btn sm ${team ? "" : "secondary"}`}
                        aria-pressed={team ? "true" : "false"}
                        onclick="{const d=this.closest('form');const s=d.querySelector('input[name=scope]');if(s)s.value='team';d.submit();}">
                  {t("rep.team")}
                </button>
              </div>
            )}
            <div class="quick-ranges reports-quick" aria-label={t("rep.quickRanges")} role="radiogroup">
              {quickRanges.map((r) => (
                <button type="button" role="radio" aria-checked={r.from === range.from && r.to === range.to ? "true" : "false"}
                  class={`quick-chip${r.from === range.from && r.to === range.to ? " active" : ""}`}
                  data-from={r.from} data-to={r.to}
                  onclick="{const d=this.closest('form');d.querySelector('[name=from]').value=this.dataset.from;d.querySelector('[name=to]').value=this.dataset.to;d.submit();}">
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <label class="field range-field">
            <span class="lbl">{t("rep.from")}</span>
            <input type="text" name="from" value={range.from}
              placeholder="YYYY-MM-DD" inputmode="numeric" autocomplete="off" data-datepicker="1" />
          </label>
          <label class="field range-field">
            <span class="lbl">{t("rep.to")}</span>
            <input type="text" name="to" value={range.to}
              placeholder="YYYY-MM-DD" inputmode="numeric" autocomplete="off" data-datepicker="1" />
          </label>
          {team && authors.length > 0 && (
            <label class="field">
              <span class="lbl">{t("rep.author")}</span>
              <select name="author">
                <option value="">{t("rep.allAuthors")}</option>
                {authors.map((a) => (
                  <option value={String(a.id)} selected={authorId === a.id}>{a.username}</option>
                ))}
              </select>
            </label>
          )}
          <label class="field">
            <span class="lbl">{t("rep.status")}</span>
            <select name="status">
              <option value="">{t("rep.allStatuses")}</option>
              <option value="submitted" selected={status === "submitted"}>{t("rep.statusSubmitted")}</option>
              <option value="reviewed" selected={status === "reviewed"}>{t("rep.statusReviewed")}</option>
              <option value="draft" selected={status === "draft"}>{t("rep.statusDraft")}</option>
            </select>
          </label>
          <div class="actions">
            <button class="btn secondary" type="submit">{t("rep.filter")}</button>
          </div>
        </form>
      </details>

      {canReview && awaiting > 0 && (
        <a class={`review-flag${status === "submitted" ? " is-on" : ""}`} href={needsReviewHref}>
          <strong>{awaiting}</strong> {t("rep.awaiting")} <span aria-hidden="true">→</span>
        </a>
      )}

      <p class="muted small">{t("rep.hint")}</p>

      <div class="tbl-wrap reports-wrap">
        <table class="list-tbl reports-tbl">
          <thead>
            <tr>
              <th>{t("rep.date")}</th>
              <th>{t("rep.titleField")}</th>
              <th>{t("rep.state")}</th>
              <th>{t("rep.township")}</th>
              {team && <th>{t("rep.author")}</th>}
              <th>{t("rep.status")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr class="empty-row">
                <td colSpan={columns} class="empty-state">
                  <strong>{t("rep.empty")}</strong>
                  {canCreate && (todaySubmitted
                    ? (
                      <div class="small">{t("rep.todayDone")}</div>
                    )
                    : (
                      <>
                        <div class="small">{t("rep.emptyHint")}</div>
                        <a class="btn sm empty-action" href="/reports/new">{t("rep.new")}</a>
                      </>
                    ))}
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr>
                  <td class="report-date" data-label={t("rep.date")}>{r.report_date}</td>
                  <td class="cell-wrap report-title" data-label={t("rep.titleField")}>
                    <a href={`/reports/${r.id}${qs({ back: listHref })}`}>{r.title}</a>
                  </td>
                  <td data-label={t("rep.state")}>{stateName(r, L)}</td>
                  <td data-label={t("rep.township")}>{r.township ?? ""}</td>
                  {team && <td data-label={t("rep.author")}>{r.author_name}</td>}
                  <td class="report-status" data-label={t("rep.status")}>
                    <span class={`badge${r.status === "reviewed" ? " active" : ""}`}>{statusLabel(t, r.status)}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

export function ReportFormPage(props: Common & {
  values: ReportFormValues;
  errors: string[];
  regions: { id: number; name: string }[];
  maxDate: string;
  mode?: "create" | "edit";
  reportId?: number;
}) {
  const { user, perms, flash, lang, values: v, errors, regions, maxDate, mode = "create", reportId } = props;
  const t = getDict(lang ?? "en");
  const editing = mode === "edit";
  const num = (key: string) => v[key] ?? "";
  const action = editing ? `/reports/${reportId}/edit` : "/reports";
  return (
    <Layout title={editing ? t("rep.editTitle") : t("rep.newTitle")} lang={lang} user={user} perms={perms} active="/reports" flash={flash ?? null}>
      <div class="page-head">
        <h1>{editing ? t("rep.editTitle") : t("rep.newTitle")}</h1>
        <a class="btn secondary" href="/reports">{t("rep.backToList")}</a>
      </div>

      {editing && <p class="muted small">{t("rep.editHint")}</p>}

      {errors.length > 0 && (
        <div class="flash err">
          <strong>{t("form.invalid")}</strong>
          <ul class="err-list">{errors.map((e) => <li>{e}</li>)}</ul>
        </div>
      )}

      <form method="post" action={action} class="report-form" data-unsaved-guard="1">
        <div class="card">
          <h2>{t("rep.details")}</h2>
          <div class="form-grid">
            <label class="field">
              <span class="lbl">{t("rep.date")}</span>
              <input type="text" name="report_date" required max={maxDate} value={v.report_date ?? ""}
                placeholder="YYYY-MM-DD" inputmode="numeric" autocomplete="off" data-datepicker="1" data-today="1" data-today-label={t("rep.today")} />
            </label>
            <label class="field">
              <span class="lbl">{t("rep.state")}</span>
              <select name="region_id" required>
                <option value="">{t("form.choose")}</option>
                {regions.map((r) => (
                  <option value={String(r.id)} selected={v.region_id === String(r.id)}>{r.name}</option>
                ))}
              </select>
            </label>
            <label class="field">
              <span class="lbl">{t("rep.township")}</span>
              <input type="text" name="township" maxLength={80} value={v.township ?? ""} />
            </label>
            <label class="field span-2">
              <span class="lbl">{t("rep.titleField")}</span>
              <input type="text" name="title" required maxLength={120} value={v.title ?? ""} />
            </label>
          </div>
        </div>

        <div class="card">
          <h2>{t("rep.numbers")}</h2>
          <div class="form-grid">
            <label class="field">
              <span class="lbl">{t("rep.attendance")}</span>
              <input type="number" name="attendance" inputmode="numeric" min="0" max="100000" step="1" value={num("attendance")} />
            </label>
            <label class="field">
              <span class="lbl">{t("rep.newContacts")}</span>
              <input type="number" name="new_contacts" inputmode="numeric" min="0" max="100000" step="1" value={num("new_contacts")} />
            </label>
            <label class="field">
              <span class="lbl">{t("rep.followUps")}</span>
              <input type="number" name="follow_ups" inputmode="numeric" min="0" max="100000" step="1" value={num("follow_ups")} />
            </label>
          </div>
        </div>

        <div class="card">
          <h2>{t("rep.notes")}</h2>
          <div class="form-grid">
            <label class="field span-2">
              <span class="lbl">{t("rep.body")}</span>
              <textarea name="body" required maxLength={3000} style="min-height:180px">{v.body ?? ""}</textarea>
            </label>
            <label class="field span-2">
              <span class="lbl">{t("rep.challenges")}</span>
              <textarea name="challenges" maxLength={1000}>{v.challenges ?? ""}</textarea>
            </label>
            <label class="field span-2">
              <span class="lbl">{t("rep.prayer")}</span>
              <textarea name="prayer_requests" maxLength={1000}>{v.prayer_requests ?? ""}</textarea>
            </label>
            <label class="field span-2">
              <span class="lbl">{t("rep.nextSteps")}</span>
              <textarea name="next_steps" maxLength={1000}>{v.next_steps ?? ""}</textarea>
            </label>
          </div>
        </div>

        <div class="actions report-form-actions">
          <a class="btn secondary" href="/reports">{t("rep.cancel")}</a>
          <button class="btn secondary" type="submit" name="intent" value="draft" formnovalidate>
            {t("rep.draftSave")}
          </button>
          <button class="btn" type="submit" name="intent" value="submit">
            {editing ? t("rep.update") : t("rep.submit")}
          </button>
        </div>
        <p class="muted small report-draft-hint">{t("rep.draftHint")}</p>
      </form>
    </Layout>
  );
}

export function ReportDetailPage(props: Common & {
  report: ReportDetail;
  canReview: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  edits?: ReportEdit[];
  regionNames?: Record<number, string>;
  /** The filtered list this page was opened from, used by the back button. */
  backHref?: string;
}) {
  const {
    user, perms, flash, lang, report: r, canReview, canEdit = false, canDelete = false,
    edits = [], regionNames = {}, backHref = "/reports",
  } = props;
  const L = lang ?? "en";
  const t = getDict(L);
  // Date, place and author sit under the title, so the grid only carries the
  // timestamps that belong to the report's lifecycle. The date is not repeated
  // and an edit that never happened is not listed twice with the same minute.
  const submitted = stamp(r.created_at);
  const updated = stamp(r.updated_at);
  const facts: [string, string][] = [[t("rep.createdAt"), submitted]];
  if (updated && updated !== submitted) facts.push([t("rep.updatedAt"), updated]);
  if (r.reviewer_name) facts.push([t("rep.reviewer"), r.reviewer_name]);
  if (r.reviewed_at) facts.push([t("rep.reviewedAt"), stamp(r.reviewed_at)]);
  const place = [stateName(r, L), r.township].filter(Boolean).join(" · ");
  const byline = [r.report_date, place, `${t("rep.by")} ${r.author_name}`].filter(Boolean).join(" · ");
  // The counters are always shown: a blank one is information the reviewer
  // needs, not a section that quietly disappears.
  const counts: [string, string][] = [
    [t("rep.attendance"), r.attendance == null ? "" : String(r.attendance)],
    [t("rep.newContacts"), r.new_contacts == null ? "" : String(r.new_contacts)],
    [t("rep.followUps"), r.follow_ups == null ? "" : String(r.follow_ups)],
  ];
  const reviewForm = (
    <form method="post" action={`/reports/${r.id}/review`}>
      <label class="field">
        <span class="lbl">{t("rep.reviewNote")}</span>
        <textarea name="review_note" maxLength={1000} style="min-height:100px">{r.review_note ?? ""}</textarea>
      </label>
      <div class="actions">
        <button class="btn" type="submit">
          {r.status === "reviewed" ? t("rep.reviewUpdate") : t("rep.reviewAction")}
        </button>
      </div>
    </form>
  );
  return (
    <Layout title={r.title} lang={lang} user={user} perms={perms} active="/reports" flash={flash ?? null}>
      <div class="page-head report-head">
        <div class="report-head-main">
          <h1>
            {r.title}
            <span class={`badge${r.status === "reviewed" ? " active" : r.status === "submitted" ? " warn" : ""}`}>
              {statusLabel(t, r.status)}
            </span>
          </h1>
          <p class="report-byline">{byline}</p>
        </div>
        <div class="actions print-hide" style="margin:0">
          <a class="btn secondary" href={backHref}>{t("rep.backToList")}</a>
          {canEdit && (
            <a class={`btn${canReview ? " secondary" : ""}`} href={`/reports/${r.id}/edit`}>{t("rep.edit")}</a>
          )}
          <button class="btn secondary" type="button" data-print>{t("rep.print")}</button>
          {canDelete && (
            <form method="post" action={`/reports/${r.id}/delete`} data-confirm={t("rep.confirmDelete")}>
              <button class="btn outline-danger" type="submit">{t("members.delete")}</button>
            </form>
          )}
        </div>
      </div>

      {r.status === "draft" && canEdit && (
        <div class="flash warn draft-banner">
          <div>
            <strong>{t("rep.statusDraft")}</strong>
            <p class="small">{t("rep.draftBanner")}</p>
          </div>
          <form method="post" action={`/reports/${r.id}/submit`}>
            <button class="btn" type="submit">{t("rep.submitForReview")}</button>
          </form>
        </div>
      )}

      {/* Reviewers act here first. A pending review is a disclosure: open on a
          desktop, folded to its summary on a phone (public/app.js) so the report
          stays in view. A finished review keeps a compact summary instead. */}
      {r.status === "reviewed" ? (
        <div class="card detail-card review-done">
          <h2>{t("rep.review")}</h2>
          <p class="review-meta">
            <strong>{r.reviewer_name ?? "—"}</strong>
            {r.reviewed_at && <span> · {stamp(r.reviewed_at)}</span>}
          </p>
          {r.review_note
            ? <div class="report-body">{r.review_note}</div>
            : <p class="muted small">{t("rep.noReviewNote")}</p>}
          {canReview && (
            <details class="review-update">
              <summary>{t("rep.reviewUpdate")}</summary>
              {reviewForm}
            </details>
          )}
        </div>
      ) : canReview ? (
        <details class="card detail-card review-panel" open data-collapse-on-phone>
          <summary>
            <span class="review-title">{t("rep.review")}</span>
          </summary>
          <p class="muted small">{t("rep.reviewHint")}</p>
          {reviewForm}
        </details>
      ) : r.review_note ? (
        <div class="card detail-card">
          <h2>{t("rep.reviewNote")}</h2>
          <div class="report-body">{r.review_note}</div>
        </div>
      ) : null}

      <div class="card detail-card">
        <h2>{t("rep.details")}</h2>
        <div class="detail-grid report-facts">
          {facts.map(([label, value]) => (
            <div class="detail-item">
              <span class="k">{label}</span>
              <span class={`v${value ? "" : " empty"}`}>{value || "—"}</span>
            </div>
          ))}
        </div>
        <p class="muted small report-tz">{t("rep.timezone")}</p>
      </div>

      <div class="stat-grid report-stats">
        {counts.map(([label, value]) => (
          <div class={`stat${value ? "" : " is-empty"}`}>
            <div class={`n${value ? "" : " is-empty"}`}>{value || "—"}</div>
            <div class="t">{label}</div>
          </div>
        ))}
      </div>

      {/* One document instead of four boxes: the narrative leads, the optional
          fields follow under their own headings, separated by a hairline. */}
      <div class="card detail-card report-doc">
        <section class="report-section">
          <h2>{t("rep.body")}</h2>
          <div class="report-body">{r.body}</div>
        </section>
        {r.challenges && (
          <section class="report-section">
            <h3>{t("rep.challenges")}</h3>
            <div class="report-body">{r.challenges}</div>
          </section>
        )}
        {r.prayer_requests && (
          <section class="report-section">
            <h3>{t("rep.prayer")}</h3>
            <div class="report-body">{r.prayer_requests}</div>
          </section>
        )}
        {r.next_steps && (
          <section class="report-section">
            <h3>{t("rep.nextSteps")}</h3>
            <div class="report-body">{r.next_steps}</div>
          </section>
        )}
      </div>

{edits.length > 0 && (
        <div class="card detail-card">
          <h2>{t("rep.history")}</h2>
          <p class="muted small">{t("rep.historyHint")}</p>
          <ol class="edit-hist">
            {edits.map((entry) => {
              const changes = parseEditChanges(entry.changes);
              return (
                <li>
                  <div class="edit-meta">{stamp(entry.edited_at)} · {entry.editor_name}</div>
                  <ul class="edit-changes">
                    {changes.map((c) => {
                      const label = t(EDIT_FIELD_KEYS[c.field] ?? c.field);
                      const before = editValue(c.from, c.field, regionNames);
                      const after = editValue(c.to, c.field, regionNames);
                      return (
                        <li>
                          {LONG_EDIT_FIELDS.has(c.field) ? (
                            <details class="edit-diff">
                              <summary>{label}</summary>
                              <div class="edit-pair">
                                <span class="k">{t("rep.before")}</span>
                                <div class="report-body">{before}</div>
                              </div>
                              <div class="edit-pair">
                                <span class="k">{t("rep.after")}</span>
                                <div class="report-body">{after}</div>
                              </div>
                            </details>
                          ) : (
                            <div class="edit-change">
                              <span class="k">{label}</span>
                              <span class="edit-old">{before}</span>
                              <span class="edit-arrow" aria-hidden="true">→</span>
                              <span class="edit-new">{after}</span>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ol>
        </div>
      )}

    </Layout>
  );
}
