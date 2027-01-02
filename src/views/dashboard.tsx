import { Layout } from "./layout";
import type { Flash } from "./layout";
import type { SessionUser } from "../session";
import type { DashboardData } from "../dashboard";
import type { HealthResult } from "../health";
import { countLabel, getDict, pluralLabel, type Lang } from "../i18n";
import { GENDERS, GENDERS_EN, GENDERS_KR } from "../enums";
import { qs } from "../util";

/** Inline stroke icons (lucide-style, 24×24 viewBox) for the dashboard cards. */
const ICONS: Record<string, any> = {
  users: [
    <circle cx="9" cy="8" r="3.5" />,
    <path d="M2.5 19.5a6.5 6.5 0 0 1 13 0" />,
    <path d="M16 5.3a3.5 3.5 0 0 1 0 5.4" />,
    <path d="M17.8 13.9a6.5 6.5 0 0 1 3.7 5.6" />,
  ],
  check: [<circle cx="12" cy="12" r="9" />, <path d="m8.3 12.4 2.5 2.5 4.9-5.4" />],
  out: [<circle cx="12" cy="12" r="9" />, <path d="M7.5 12h8.5" />, <path d="m12.8 8.7 3.3 3.3-3.3 3.3" />],
  pause: [<circle cx="12" cy="12" r="9" />, <path d="M8.7 12h6.6" />],
  alert: [
    <path d="M10.3 4.2 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z" />,
    <path d="M12 9v4" />,
    <path d="M12 16.5h.01" />,
  ],
  report: [
    <rect x="5" y="4" width="14" height="17" rx="2" />,
    <path d="M9 4V2.8h6V4" />,
    <path d="M8.5 10h7" />,
    <path d="M8.5 14h7" />,
    <path d="M8.5 18h4" />,
  ],
  plus: [
    <circle cx="9" cy="8" r="3.5" />,
    <path d="M2.5 19.5a6.5 6.5 0 0 1 13 0" />,
    <path d="M19 8v6" />,
    <path d="M16 11h6" />,
  ],
};

function Ico(props: { name: string; tone?: string }) {
  return (
    <span class={"ico" + (props.tone ? ` ${props.tone}` : "")} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round">{ICONS[props.name]}</svg>
    </span>
  );
}

/** KPI card: a link when the viewer may open the member list, otherwise a plain card. */
function Kpi(props: { href?: string; cls: string; children?: any }) {
  if (props.href) {
    return <a class={`kpi kpi-link ${props.cls}`} href={props.href}>{props.children}</a>;
  }
  return <div class={`kpi ${props.cls}`}>{props.children}</div>;
}

const pct = (n: number, of: number) => (of > 0 ? Math.round((n / of) * 1000) / 10 : 0);

export function DashboardPage(props: {
  user: SessionUser;
  perms: Set<string>;
  flash?: Flash;
  data: DashboardData;
  health: HealthResult;
  lang?: Lang;
}) {
  const { user, perms, flash, data, health, lang } = props;
  const t = getDict(lang ?? "en");
  const isEn = (lang ?? "en") === "en";
  const stateName = (r: { name: string; name_en?: string | null }) =>
    isEn && r.name_en ? r.name_en : r.name;
  /** Only regions that actually have members, busiest first. */
  const byState = data.byState
    .filter((r) => r.n > 0)
    .sort((a, b) => b.n - a.n || stateName(a).localeCompare(stateName(b)));
  /** Widest state count drives the ranked bars. */
  const maxState = Math.max(1, ...byState.map((r) => r.n));
  /** The card shows the five busiest regions; /regions has the full breakdown. */
  const topStates = byState.slice(0, 5);
  /** One region gets a compact summary instead of a full-width bar. */
  const singleState = byState.length === 1 ? byState[0]! : null;
  /** Share of the registry's regions that currently hold members. */
  const coveragePct = data.byState.length > 0 ? Math.round((byState.length / data.byState.length) * 100) : 0;
  const unknown = data.unknown ?? 0;
  const genderTotal = data.male + data.female + unknown;
  const malePct = pct(data.male, genderTotal);
  const femalePct = pct(data.female, genderTotal);
  const unknownPct = genderTotal > 0 ? Math.round((100 - malePct - femalePct) * 10) / 10 : 0;
  const maxAge = Math.max(1, ...data.ageGroups.map((g) => g.male + g.female));
  const active = data.byStatus.active ?? 0;
  const moved = data.byStatus.moved ?? 0;
  const inactive = data.byStatus.inactive ?? 0;
  const canView = perms.has("members.view");
  /** Active records still missing a detail, in the order the card lists them. */
  const gapItems = [
    { key: "family_group", label: t("dash.gapFamilyGroup"), n: data.gaps.familyGroup },
    { key: "home_cell", label: t("dash.gapHomeCell"), n: data.gaps.homeCell },
    { key: "phone", label: t("dash.gapPhone"), n: data.gaps.phone },
    { key: "dob", label: t("dash.gapDob"), n: data.gaps.dob },
  ];
  const gapTotal = gapItems.reduce((sum, g) => sum + g.n, 0);
  const gapTop = [...gapItems].sort((a, b) => b.n - a.n)[0];
  const incompleteMembers = data.gaps.members;
  const pendingReports = data.reports.totals.pending;
  const canCreate = perms.has("members.create");
  const canReviewReports = perms.has("reports.view");
  const hasAttention = canView || canReviewReports || canCreate;
  const scopeLabel = data.scopeAll ? t("dash.allStates") : `${pluralLabel(t, "dash.stateScope", data.stateCount)}`;
  const genderLabels: Record<string, string> =
    (lang ?? "en") === "mm" ? GENDERS : (lang ?? "en") === "kr" ? GENDERS_KR : GENDERS_EN;
  /** Current query params, used to build "remove this filter" links. */
  const activeParams = {
    state: data.filters.state,
    gender: data.filters.gender,
    home_cell: data.filters.homeCell,
    township: data.filters.township,
  };
  const withoutFilter = (key: keyof typeof activeParams) => `/${qs({ ...activeParams, [key]: null })}`;
  const chips: { key: string; label: string; href: string }[] = [];
  if (data.filters.state) {
    const region = data.filterRegions.find((r) => r.id === data.filters.state);
    if (region) chips.push({ key: "state", label: stateName(region), href: withoutFilter("state") });
  }
  if (data.filters.gender && genderLabels[data.filters.gender]) {
    chips.push({ key: "gender", label: genderLabels[data.filters.gender]!, href: withoutFilter("gender") });
  }
  if (data.filters.homeCell) {
    const cell = data.homeCells.find((o) => o.id === data.filters.homeCell);
    if (cell) chips.push({ key: "home_cell", label: cell.label, href: withoutFilter("home_cell") });
  }
  if (data.filters.township) {
    chips.push({ key: "township", label: data.filters.township, href: withoutFilter("township") });
  }

  /** The four dashboard cards, rendered in row-major order (State, Gender,
   *  Age, Recently added) so DOM order equals the visible order at every width. */
  const stateCard = () => (
    <section class="card dash-card dash-state">
      <div class="dc-head">
        <h2>{t("dash.state")}</h2>
        {canView && <a href="/regions">{t("dash.viewAll")} →</a>}
      </div>
      {singleState ? (
        <div class="state-compact">
          <div class="sc-main">
            <div class="sc-region">
              {canView
                ? <a class="sc-name" href={`/members${qs({ state: singleState.id })}`}>{stateName(singleState)}</a>
                : <span class="sc-name">{stateName(singleState)}</span>}
              <span class="sc-share">{pct(singleState.n, data.total)}%</span>
            </div>
            <div class="sc-count">
              <b>{singleState.n}</b>
              <span>{pluralLabel(t, "dash.count", singleState.n)}</span>
            </div>
          </div>
          <div class="sc-cov">
            <div class="sc-cov-head">
              <span>{t("dash.coverage")}</span>
              <b>{byState.length} / {data.byState.length}</b>
            </div>
            <div class="sc-bar" role="presentation">
              <span style={`width:${coveragePct}%`} />
            </div>
          </div>
        </div>
      ) : byState.length === 0 ? (
        <div class="state-empty">
          <p class="muted small">{t("dash.none")}</p>
        </div>
      ) : (
        <ol class="rank-list" aria-label={t("dash.state")}>
          {topStates.map((r, i) => (
            <li class="rank-row">
              <span class="rk">{i + 1}</span>
              <div class="rn">
                <div class="vals">
                  <b title={stateName(r)}>
                    {canView
                      ? <a href={`/members${qs({ state: r.id })}`}>{stateName(r)}</a>
                      : stateName(r)}
                  </b>
                  <span class="rv">
                    {r.n}<span class="rp"> · {pct(r.n, data.total)}%</span>
                  </span>
                </div>
                <div class="rk-bar" role="presentation">
                  <span style={`width:${Math.round((r.n / maxState) * 1000) / 10}%`} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
      {byState.length > 1 && (
        <div class="dc-foot">
          <span><b>{data.total}</b> {pluralLabel(t, "dash.count", data.total)}</span>
          {byState.length > 0 && byState.length < data.byState.length ? (
            <span
              class="dc-cov"
              title={t("dash.coverageNote")}
              aria-label={`${t("dash.coverage")} ${byState.length} / ${data.byState.length}. ${t("dash.coverageNote")}`}
            >
              <span class="dc-cov-track" aria-hidden="true">
                <span style={`width:${coveragePct}%`} />
              </span>
              <span>{t("dash.coverage")} <b>{byState.length} / {data.byState.length}</b></span>
            </span>
          ) : (
            <span>{byState.length} {t(byState.length === 1 ? "dash.regionOne" : "dash.regionsWithMembers")}</span>
          )}
        </div>
      )}
    </section>
  );

  const genderCard = () => (
    <section class="card dash-card dash-gender">
      <div class="dc-head"><h2>{t("dash.gender")}</h2></div>
      <div class="donut-wrap">
        <div
          class="donut"
          role="img"
          aria-label={`${t("dash.maleShort")} ${data.male} · ${t("dash.femaleShort")} ${data.female}${unknown > 0 ? ` · ${t("dash.unknownShort")} ${unknown}` : ""}`}
          style={genderTotal > 0
            ? `background: conic-gradient(var(--male) 0 ${malePct}%, var(--female) ${malePct}% ${malePct + femalePct}%, var(--unknown) ${malePct + femalePct}% 100%)`
            : "background: var(--track)"}
        >
          <div class="d-center">
            <b>{genderTotal}</b>
            <span>{t("dash.totalShort")}</span>
          </div>
        </div>
        <div class="legend">
          <div class="lg">
            <span class="dot m" aria-hidden="true" />
            <span>{t("dash.maleShort")}</span>
            <b>{data.male}</b>
            <span class="lg-pct">{pct(data.male, genderTotal)}%</span>
          </div>
          <div class="lg">
            <span class="dot f" aria-hidden="true" />
            <span>{t("dash.femaleShort")}</span>
            <b>{data.female}</b>
            <span class="lg-pct">{femalePct}%</span>
          </div>
          {unknown > 0 && (
            <div class="lg">
              <span class="dot u" aria-hidden="true" />
              <span>{t("dash.unknownShort")}</span>
              <b>{unknown}</b>
              <span class="lg-pct">{unknownPct}%</span>
            </div>
          )}
        </div>
        {/* Family-group coverage shares the donut row instead of its own
            footer strip, so the spare height goes to the circle. The count
            drills down to those members, like the region and age rows. */}
        {canView ? (
          <a
            class="dash-note"
            href={`/members${qs({ family_group: "any", status: "active" })}`}
            title={t("dash.assignedOpen")}
          >
            <Ico name="users" tone="purple" />
            <div>
              <b>{data.familyGroup.members}</b> <span>{t("dash.assigned")}</span>
              <div class="small muted">{countLabel(t, "dash.groupUnit", data.familyGroup.groups)}</div>
            </div>
          </a>
        ) : (
          <div class="dash-note">
            <Ico name="users" tone="purple" />
            <div>
              <b>{data.familyGroup.members}</b> <span>{t("dash.assigned")}</span>
              <div class="small muted">{countLabel(t, "dash.groupUnit", data.familyGroup.groups)}</div>
            </div>
          </div>
        )}
      </div>
    </section>
  );

  const ageCard = () => (
    <section class="card dash-card dash-age">
      <div class="dc-head">
        <h2>{t("dash.ageGroups")}</h2>
        {perms.has("options.manage") && <a href="/admin/options?type=age_group">{t("members.edit")}</a>}
      </div>
      {data.ageGroups.length > 0 && <p class="muted small age-scale">{t("dash.ageScale")}</p>}
      {data.ageGroups.length === 0 ? (
        <p class="muted small">
          {perms.has("options.manage")
            ? <a href="/admin/options?type=age_group">{t("dash.ageEmpty")}</a>
            : t("dash.ageEmpty")}
        </p>
      ) : (
        <div class="age-list">
          {data.ageGroups.map((g) => {
            const tot = g.male + g.female;
            const range = `${g.min_age}–${g.max_age}`;
            // Each row opens the member list already narrowed to this age
            // range, matching the count shown here.
            const body = (
              <>
                <div class="a-top">
                  <span class="a-name">
                    {g.name} <span class="a-rng">({range})</span>
                  </span>
                  <span class="a-val">{tot}</span>
                </div>
                <div class="a-bar" role="presentation" style={`width:${Math.round((tot / maxAge) * 100)}%`}>
                  {tot > 0 && <span class="m" style={`width:${Math.round((g.male / tot) * 100)}%`} />}
                  {tot > 0 && <span class="f" style={`width:${Math.round((g.female / tot) * 100)}%`} />}
                </div>
                <div class="a-sub">
                  <span class="gm">{t("dash.maleShort")} {g.male}</span>
                  <span class="gf">{t("dash.femaleShort")} {g.female}</span>
                </div>
              </>
            );
            return canView ? (
              <a class="age-row age-row-link" href={`/members?age_group=${g.id}`}
                 title={`${t("dash.ageGroupOpen")}: ${g.name} (${range})`}>{body}</a>
            ) : (
              <div class="age-row">{body}</div>
            );
          })}
        </div>
      )}
    </section>
  );

  const recentCard = () => (
    <section class="card dash-card dash-recent">
      <div class="dc-head">
        <h2>{t("dash.recent")}</h2>
        {canView && <a href="/members">{t("dash.viewAll")} →</a>}
      </div>
      {data.recent.length === 0 ? (
        <p class="muted small">{t("dash.recentEmpty")}</p>
      ) : (
        <ul class="recent-list">
          {data.recent.map((m) => (
            <li>
              <span class="avatar" aria-hidden="true">
                {m.has_photo
                  ? <img src={`/members/${m.id}/photo?v=${m.updated_at ?? ""}`} alt="" width="32" height="32" loading="lazy" />
                  : Array.from(m.name.trim())[0] ?? "?"}
              </span>
              <div class="rn">
                {canView
                  ? <a href={`/members/${m.id}`}>{m.name}</a>
                  : <span>{m.name}</span>}
                <span class="small muted">{isEn && m.state_name_en ? m.state_name_en : m.state_name}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <Layout title={t("dash.title")} lang={lang} user={user} perms={perms} active="/" flash={flash ?? null}>
      <div class="page-head dash-head">
        <div class="dash-head-title">
          <h1>{t("dash.title")}</h1>
          <p class="page-sub">{t("dash.overview")}{data.scopeAll ? "" : ` · ${scopeLabel}`}</p>
        </div>

        <details class={chips.length > 0 ? "filter-box filter-toolbar-box has-filters" : "filter-box filter-toolbar-box"} open>
          <summary>
            <span>{t("members.filters")}{chips.length > 0 && <span class="filter-count">{chips.length}</span>}</span>
            {chips.length > 0 && (
              <span class="filter-peek" title={chips.map((c) => c.label).join(" · ")}>
                {chips.map((c) => c.label).join(" · ")}
              </span>
            )}
            <span class="chev" aria-hidden="true">▾</span>
          </summary>
          <form class="filter-toolbar" method="get" action="/" data-auto-submit="1">
            <select name="state" data-region-select="1" aria-label={t("members.state")}>
              <option value="">{t("dash.allStatesOpt")}</option>
              {data.filterRegions.map((r) => (
                <option value={String(r.id)} selected={data.filters.state === r.id}>{stateName(r)}</option>
              ))}
            </select>
            <select name="gender" aria-label={t("members.gender")}>
              <option value="">{t("dash.allGenders")}</option>
              {Object.entries(genderLabels).map(([k, v]) => (
                <option value={k} selected={data.filters.gender === k}>{v}</option>
              ))}
            </select>
            <select name="home_cell" data-region-filter="1" aria-label={t("members.thHomeCell")}>
              <option value="">{t("dash.allCells")}</option>
              {data.homeCells.map((o) => (
                <option value={String(o.id)} selected={data.filters.homeCell === o.id}
                  data-region={o.region_id === 0 ? "" : String(o.region_id)}>{o.label}</option>
              ))}
            </select>
            <select name="township" data-region-filter="1" aria-label={t("members.township")}>
              <option value="">{t("dash.allTownships")}</option>
              {data.townships.map((o) => (
                <option value={o.label} selected={data.filters.township === o.label}
                  data-region={o.region_id === 0 ? "" : String(o.region_id)}>{o.label}</option>
              ))}
            </select>
            {chips.length > 0 && <a class="filter-clear" href="/">{t("members.clear")}</a>}
          </form>
        </details>
      </div>

      {chips.length > 0 && (
        <div class="filter-chips" aria-label={t("dash.activeFilters")}>
          {chips.map((c) => (
            <a class="filter-chip" href={c.href} aria-label={`${t("dash.removeFilter")}: ${c.label}`}>
              {c.label}<span class="chip-x" aria-hidden="true">×</span>
            </a>
          ))}
          <a class="filter-clear-all" href="/">{t("dash.clearAll")}</a>
        </div>
      )}

      {hasAttention && (
        <section class="attention-strip" aria-labelledby="attention-title">
          <h2 id="attention-title" class="attention-title">{t("dash.attention")}</h2>
          <div class="attention-grid">
            {canView && (gapTotal > 0 && gapTop ? (
              <a class="attention-tile warn" href={`/members${qs({ missing: gapTop.key, status: "active" })}`}>
                <span class="at-ico"><Ico name="alert" /></span>
                <span class="at-body">
                  <span class="at-title">{t("dash.attentionGaps")}</span>
                  <span class="at-meta">{gapTop.label}</span>
                </span>
                <span class="at-n">{incompleteMembers}</span>
                <span class="at-arrow" aria-hidden="true">→</span>
              </a>
            ) : (
              <div class="attention-tile ok">
                <span class="at-ico"><Ico name="check" /></span>
                <span class="at-body">
                  <span class="at-title">{t("dash.attentionGaps")}</span>
                  <span class="at-meta">{t("dash.gapsDone")}</span>
                </span>
                <span class="at-n">0</span>
              </div>
            ))}
            {canReviewReports && (pendingReports > 0 ? (
              <a class="attention-tile info" href={`/reports${qs({ status: "submitted" })}`}>
                <span class="at-ico"><Ico name="report" /></span>
                <span class="at-body">
                  <span class="at-title">{t("dash.attentionReports")}</span>
                  <span class="at-meta">{t("dash.attentionReportsMeta")}</span>
                </span>
                <span class="at-n">{pendingReports}</span>
                <span class="at-arrow" aria-hidden="true">→</span>
              </a>
            ) : (
              <div class="attention-tile ok">
                <span class="at-ico"><Ico name="check" /></span>
                <span class="at-body">
                  <span class="at-title">{t("dash.attentionReports")}</span>
                  <span class="at-meta">{t("dash.attentionReportsDone")}</span>
                </span>
                <span class="at-n">0</span>
              </div>
            ))}
            {canCreate && (
              <a class="attention-tile add" href="/members/new">
                <span class="at-ico"><Ico name="plus" /></span>
                <span class="at-body">
                  <span class="at-title">{t("dash.attentionAdd")}</span>
                  <span class="at-meta">{t("dash.attentionAddMeta")}</span>
                </span>
                <span class="at-arrow" aria-hidden="true">→</span>
              </a>
            )}
          </div>
        </section>
      )}

      <div class="dash-kpis">
        <Kpi cls="hero" href={canView ? "/members" : undefined}>
          <div class="k-top">
            <Ico name="users" />
            <span class="k-pct" title={scopeLabel}>{scopeLabel}</span>
          </div>
          <div class="k-num">{data.total}</div>
          <div class="k-lbl">{t("dash.total")}</div>
        </Kpi>
        <Kpi cls="ok" href={canView ? `/members${qs({ status: "active" })}` : undefined}>
          <div class="k-top">
            <Ico name="check" />
            <span class="k-pct">{pct(active, data.total)}%</span>
          </div>
          <div class="k-num">{active}</div>
          <div class="k-lbl">{t("dash.active")}</div>
          <div class="k-bar"><span style={`width:${pct(active, data.total)}%`} /></div>
        </Kpi>
        <Kpi cls="warn" href={canView ? `/members${qs({ status: "moved" })}` : undefined}>
          <div class="k-top">
            <Ico name="out" />
            <span class="k-pct">{pct(moved, data.total)}%</span>
          </div>
          <div class="k-num">{moved}</div>
          <div class="k-lbl">{t("dash.moved")}</div>
          <div class="k-bar"><span style={`width:${pct(moved, data.total)}%`} /></div>
        </Kpi>
        <Kpi cls="err" href={canView ? `/members${qs({ status: "inactive" })}` : undefined}>
          <div class="k-top">
            <Ico name="pause" />
            <span class="k-pct">{pct(inactive, data.total)}%</span>
          </div>
          <div class="k-num">{inactive}</div>
          <div class="k-lbl">{t("dash.inactive")}</div>
          <div class="k-bar"><span style={`width:${pct(inactive, data.total)}%`} /></div>
        </Kpi>
      </div>

      <div class="dash-bento">
        {stateCard()}
        {genderCard()}
        {ageCard()}
        {recentCard()}
      </div>

      {/* Deploy/schema status lives in the footer of this page (moved out of
          the h1); still links to the public probe. */}
      {perms.has("reports.view") && (
        <section class="card dash-card rep-card">
          <div class="dc-head">
            <h2>{t("dash.reports")}</h2>
            <a href="/reports">{t("dash.viewAll")} →</a>
          </div>
          <div class="rep-sum">
            <div>
              <div class="n">{data.reports.totals.submitted}</div>
              <div class="t">{t("dash.repSubmitted")}</div>
            </div>
            <div class="ok">
              <div class="n">{data.reports.totals.reviewed}</div>
              <div class="t">{t("dash.repReviewed")}</div>
            </div>
            <div class="warn">
              <div class="n">{data.reports.totals.pending}</div>
              <div class="t">{t("dash.repPending")}</div>
            </div>
          </div>
          {data.reports.byState.length === 0 ? (
            <p class="muted small">{t("dash.repEmpty")}</p>
          ) : (
            <div class="tbl-wrap rep-tbl-wrap">
              <table class="list-tbl dash-rep-tbl">
                <thead>
                  <tr>
                    <th>{t("dash.repState")}</th>
                    <th class="num">{t("dash.repSubmitted")}</th>
                    <th class="num">{t("dash.repReviewed")}</th>
                    <th class="num">{t("dash.repPending")}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.reports.byState.map((r) => (
                    <tr>
                      <td class="dash-rep-state">{stateName(r)}</td>
                      <td class="num" data-label={t("dash.repSubmitted")}>{r.submitted}</td>
                      <td class="num" data-label={t("dash.repReviewed")}>{r.reviewed}</td>
                      <td class="num" data-label={t("dash.repPending")}>{r.pending}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <div class="dash-foot">
        <a
          class={`health-chip ${health.ok ? "ok" : "err"}`}
          href="/healthz"
          target="_blank"
          rel="noopener"
          title={`v${health.version} · ${health.migration ?? "no migration"} · ${health.latencyMs} ms · ${health.checkedAt}`}
        >
          <span class="hc-dot" aria-hidden="true" />
          <span class="hc-ver">v{health.version}</span>
          {health.ok ? t("dash.healthOk") : t("dash.healthErr")}
        </a>
      </div>
    </Layout>
  );
}
